// ============================================================================
// ISLense Intelligence Engine — Orchestrator
// ============================================================================
// Wires the full pipeline together:
//
//   VisionFrameState
//     -> Manual Signal + NMM Signal + Temporal Evidence + Context
//     -> Fusion
//     -> Confidence
//     -> (on demand) Prototype Reconstruction
//
// This class is the only stateful piece in the package: it keeps a small
// rolling window of recent frames and computed scores so that movement,
// stability, NMM temporal behavior, and cross-frame consistency can all be
// evaluated. Everything it calls into is a pure function.
// ============================================================================

import { VisionFrameState } from './types';
import { EngineConfig, DEFAULT_ENGINE_CONFIG, mergeConfig, clamp01 } from './config';
import { computeManualEvidence, ManualEvidence } from './manual/manualSignal';
import { computeNMMSignal } from './nmm/nmmSignal';
import { NMMSignal, NMMCueName, NMM_CUE_NAMES } from './nmm/types';
import { computeTemporalEvidence, FrameScoreSnapshot, TemporalEvidence } from './temporal/temporalEvidence';
import { computeContextEvidence, ContextEvidence } from './context/contextEvidence';
import { fuseEvidence, FusionResult } from './fusion/fusion';
import { computeConfidence, ConfidenceResult } from './confidence/confidence';
import {
  reconstructPrototypeSentence,
  PrototypeReconstructionResult,
} from './reconstruction/reconstruction';

/**
 * Live-mode vocabulary/translation state for a single frame.
 *
 * `gloss` and the engine-level `translation` are populated ONLY from a
 * genuine upstream ISL vocabulary classifier (`VisionFrameState.vocabulary`)
 * — never from the geometry-level `gesture` field. No such classifier exists
 * upstream today, so in current live operation `gloss` is always `null`.
 * This is intentional: the engine must not invent vocabulary from hand-shape
 * geometry, and callers can rely on `null` meaning "no genuine vocabulary
 * recognized," rather than the engine silently guessing.
 */
export interface LiveVocabularyState {
  gloss: string | null;
  confidence: number;
}

export interface FrameAnalysisResult {
  timestamp: number;
  manual: ManualEvidence;
  nmm: NMMSignal;
  temporal: TemporalEvidence;
  context: ContextEvidence;
  fusion: FusionResult;
  confidence: ConfidenceResult | null;
  /** Genuine ISL vocabulary evidence for this frame, if any. See `LiveVocabularyState`. */
  vocabulary: LiveVocabularyState;
  /**
   * Final sentence-level translation for this frame, in LIVE mode only.
   * Always `null` unless/until a real vocabulary classifier + sentence
   * model is wired in upstream. The engine never fabricates a sentence from
   * geometry labels. For a deterministic, clearly-labeled demonstration
   * sentence instead, use `runPrototypeDemo()`.
   */
  translation: string | null;
}

type ConfigOverrides = Parameters<typeof mergeConfig>[1];

export class ISLIntelligenceEngine {
  private config: EngineConfig;
  private frameHistory: VisionFrameState[] = [];
  private scoreLog: FrameScoreSnapshot[] = [];
  /**
   * Accumulated GENUINE ISL vocabulary glosses only, sourced exclusively
   * from `VisionFrameState.vocabulary`. Geometry-level `gesture` labels are
   * never written here — see `updateVocabularyBuffer`.
   */
  private vocabularyBuffer: string[] = [];
  private lastResult: FrameAnalysisResult | null = null;

  constructor(overrides: ConfigOverrides = {}) {
    this.config = mergeConfig(DEFAULT_ENGINE_CONFIG, overrides);
  }

  /** Processes one VisionFrameState and returns the full analysis for that frame. */
  ingestFrame(frame: VisionFrameState): FrameAnalysisResult {
    const { thresholds, fusionWeights } = this.config;

    // `history` excludes the current frame; manual/NMM computations append it themselves.
    const history = this.frameHistory;
    const window = [...history, frame].slice(-thresholds.temporalWindowSize);

    const manual = computeManualEvidence(frame, history, thresholds);
    const nmm = computeNMMSignal(window, thresholds);
    const context = computeContextEvidence(frame.context);

    const snapshot: FrameScoreSnapshot = {
      manualScore: manual.score,
      cueScores: Object.fromEntries(NMM_CUE_NAMES.map((name) => {
        const cue = nmm.cues.find((c) => c.name === name);
        return [name, cue?.score ?? 0];
      })) as Record<NMMCueName, number>,
    };
    this.scoreLog = [...this.scoreLog, snapshot].slice(-thresholds.temporalWindowSize);

    const temporal = computeTemporalEvidence(this.scoreLog, thresholds);
    const fusion = fuseEvidence(manual, nmm, temporal, context, fusionWeights);
    const confidence = computeConfidence(fusion, manual, nmm, thresholds);

    this.frameHistory = [...this.frameHistory, frame].slice(-thresholds.temporalWindowSize);
    this.updateVocabularyBuffer(frame, thresholds.minVisibilityForConfidence);

    const vocabulary: LiveVocabularyState = {
      gloss: frame.vocabulary?.gloss ?? null,
      confidence: frame.vocabulary ? clamp01(frame.vocabulary.confidence) : 0,
    };

    // LIVE mode never fabricates a sentence. Without a genuine upstream
    // vocabulary classifier, `vocabulary.gloss` is always null, so
    // `translation` stays null too — see LiveVocabularyState / FrameAnalysisResult.
    const translation: string | null = null;

    const result: FrameAnalysisResult = {
      timestamp: frame.timestamp,
      manual,
      nmm,
      temporal,
      context,
      fusion,
      confidence,
      vocabulary,
      translation,
    };
    this.lastResult = result;
    return result;
  }

  /**
   * Appends to the live vocabulary buffer, sourced STRICTLY from
   * `frame.vocabulary` (a genuine ISL gloss classification), never from
   * `frame.gesture` (a geometry-level hand-shape label). This is the one
   * place that must never be "fixed" by reading `manual.gestureState.label`
   * instead — doing so would silently treat geometry as vocabulary.
   *
   * Gated on the vocabulary classification's OWN confidence (not the manual
   * channel's geometry/visibility score, which measures a different thing).
   */
  private updateVocabularyBuffer(frame: VisionFrameState, minConfidence: number): void {
    const vocab = frame.vocabulary;
    if (!vocab || !vocab.gloss) return;
    if (clamp01(vocab.confidence) < minConfidence) return;
    const last = this.vocabularyBuffer[this.vocabularyBuffer.length - 1];
    if (last !== vocab.gloss) {
      this.vocabularyBuffer.push(vocab.gloss);
    }
  }

  /**
   * The genuine ISL gloss sequence accumulated so far via `ingestFrame`
   * calls, sourced only from `VisionFrameState.vocabulary`. Will be empty
   * for as long as no upstream vocabulary classifier is wired in — this is
   * the correct, honest behavior, not a bug.
   */
  getAccumulatedGlosses(): string[] {
    return [...this.vocabularyBuffer];
  }

  /**
   * Builds a PROTOTYPE RECONSTRUCTION sentence from the LIVE accumulated
   * vocabulary buffer and the NMM cues whose fused score (from the most
   * recent frame) is at or above `activeCueThreshold`.
   *
   * Because the live buffer only ever contains genuine vocabulary (see
   * `getAccumulatedGlosses`), this will currently return the "no glosses
   * accumulated yet" placeholder in real usage. For a deterministic demo
   * over hand-picked glosses that is fully isolated from live state, use
   * `runPrototypeDemo` instead.
   */
  reconstructSentence(activeCueThreshold = 0.5): PrototypeReconstructionResult {
    const activeCues: NMMCueName[] = this.lastResult
      ? NMM_CUE_NAMES.filter((name) => this.lastResult!.fusion.cueScores[name] >= activeCueThreshold)
      : [];
    return reconstructPrototypeSentence(this.vocabularyBuffer, activeCues);
  }

  /**
   * PROTOTYPE / DEMO MODE ONLY.
   *
   * Runs the deterministic template reconstruction over an explicitly
   * provided gloss sequence and cue list. This is a pure static call: it
   * never reads or writes any live engine state (frame history, score log,
   * or the live vocabulary buffer), so demo glosses can never leak into
   * live-mode output and live frames can never leak into a demo. Always
   * labeled `PROTOTYPE RECONSTRUCTION` in the result.
   */
  static runPrototypeDemo(glosses: string[], activeCues: NMMCueName[] = []): PrototypeReconstructionResult {
    return reconstructPrototypeSentence(glosses, activeCues);
  }

  /** Clears all internal state (frame history, score log, accumulated vocabulary). */
  reset(): void {
    this.frameHistory = [];
    this.scoreLog = [];
    this.vocabularyBuffer = [];
    this.lastResult = null;
  }
}
