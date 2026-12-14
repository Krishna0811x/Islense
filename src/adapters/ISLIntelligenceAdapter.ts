/**
 * ISLIntelligenceAdapter
 * Clean boundary connecting Claude's corrected intelligence engine.
 * Input: VisionFrameState + VocabularyPrediction → Output: RecognitionState
 * Translates frames, computes Manual, NMM, Temporal, Context, Fusion, and Confidence.
 */

import {
  VisionFrameState,
  RecognitionState,
  ManualSignalState,
  NMMState,
  FusionState,
  ConfidenceState,
  ReconstructedSentence,
  FusionWeights,
  ConfidenceTier,
  NmmCueType,
} from '../types/state';
import { ISLIntelligenceEngine, type FrameAnalysisResult } from '../intelligence/engine';
import type { VisionFrameState as ClaudeVisionFrame } from '../intelligence/types';
import type { NMMCue, NMMCueName } from '../intelligence/nmm/types';
import { reconstructPrototypeSentence } from '../intelligence/reconstruction/reconstruction';
import { VocabularyPrediction } from '../vocabulary/types';

export const DEFAULT_FUSION_WEIGHTS: FusionWeights = {
  manual: 0.50,
  nmm: 0.30,
  temporal: 0.10,
  context: 0.10,
};

export interface IISLIntelligenceAdapter {
  processFrame(
    frame: VisionFrameState | null,
    vocabularyPrediction?: VocabularyPrediction | null,
    glossBuffer?: string[]
  ): RecognitionState;
  setWeights(weights: Partial<FusionWeights>): void;
  getWeights(): FusionWeights;
  reset(): void;
}

/**
 * Connected Claude ISL Intelligence Adapter
 * Feeds live or playback VisionFrameState directly into Claude's rule-based spatio-temporal engine.
 */
export class ISLIntelligenceAdapter implements IISLIntelligenceAdapter {
  private engine: ISLIntelligenceEngine;
  private currentWeights: FusionWeights = { ...DEFAULT_FUSION_WEIGHTS };

  constructor() {
    this.engine = new ISLIntelligenceEngine({
      fusionWeights: { ...DEFAULT_FUSION_WEIGHTS },
    });
  }

  public setWeights(weights: Partial<FusionWeights>): void {
    this.currentWeights = { ...this.currentWeights, ...weights };
    // Re-instantiate engine with updated weights
    this.engine = new ISLIntelligenceEngine({
      fusionWeights: { ...this.currentWeights },
    });
  }

  public getWeights(): FusionWeights {
    return { ...this.currentWeights };
  }

  public reset(): void {
    this.engine.reset();
  }

  /**
   * Evaluates a single video frame through Claude's intelligence pipeline.
   */
  public processFrame(
    frame: VisionFrameState | null,
    vocabularyPrediction?: VocabularyPrediction | null,
    glossBuffer?: string[]
  ): RecognitionState {
    if (!frame || !frame.hasSigner) {
      return this.buildNoSignerState(frame);
    }

    // 1. Map frontend VisionFrameState into Claude's input contract
    const claudeFrame = this.mapToClaudeVisionFrame(frame, vocabularyPrediction);

    // 2. Ingest frame into Claude Intelligence Engine
    const analysis: FrameAnalysisResult = this.engine.ingestFrame(claudeFrame);

    // 3. Map Claude analysis result to frontend RecognitionState (0..1 floats to 0..100% integers)
    return this.mapAnalysisToRecognitionState(frame, analysis, vocabularyPrediction, glossBuffer);
  }

  /**
   * Maps incoming VisionFrameState into Claude's VisionFrameState.
   */
  private mapToClaudeVisionFrame(
    frame: VisionFrameState,
    vocabularyPrediction?: VocabularyPrediction | null
  ): ClaudeVisionFrame {
    const leftHand = frame.leftHand?.detected ? {
      visible: true,
      detectionConfidence: (frame.leftHand.confidence ?? 80) / 100,
      position: {
        x: frame.leftHand.landmarks?.[0]?.x ?? 0.5,
        y: frame.leftHand.landmarks?.[0]?.y ?? 0.5,
        z: frame.leftHand.landmarks?.[0]?.z ?? 0,
      },
      velocity: {
        x: frame.leftHand.velocity?.x ?? 0,
        y: frame.leftHand.velocity?.y ?? 0,
        z: frame.leftHand.velocity?.z ?? 0,
      },
    } : undefined;

    const rightHand = frame.rightHand?.detected ? {
      visible: true,
      detectionConfidence: (frame.rightHand.confidence ?? 80) / 100,
      position: {
        x: frame.rightHand.landmarks?.[0]?.x ?? 0.5,
        y: frame.rightHand.landmarks?.[0]?.y ?? 0.5,
        z: frame.rightHand.landmarks?.[0]?.z ?? 0,
      },
      velocity: {
        x: frame.rightHand.velocity?.x ?? 0,
        y: frame.rightHand.velocity?.y ?? 0,
        z: frame.rightHand.velocity?.z ?? 0,
      },
    } : undefined;

    const face = frame.face?.detected ? {
      visible: true,
      detectionConfidence: (frame.face.faceVisibility ?? 90) / 100,
      eyebrowRaise: Math.min(1, Math.max(0, frame.face.eyebrowRaiseDistance ?? 0)),
      headTiltDeg: frame.head?.roll ?? 0,
      headRotationDeg: frame.head?.yaw ?? 0,
    } : undefined;

    // Geometry classification (OPEN_PALM, POINT) for manual kinematics
    const gesture = frame.leftHand || frame.rightHand ? {
      label: frame.leftHand?.fingers?.index && !frame.leftHand?.fingers?.middle ? 'POINT' : 'OPEN_PALM',
      confidence: 0.85,
    } : undefined;

    // Genuine ISL vocabulary prediction only when stable
    const vocabulary = vocabularyPrediction?.stable && vocabularyPrediction?.label ? {
      gloss: vocabularyPrediction.label,
      confidence: vocabularyPrediction.confidence ?? 0.85,
    } : undefined;

    return {
      timestamp: frame.timestampMs,
      hands: {
        left: leftHand,
        right: rightHand,
      },
      face,
      gesture,
      vocabulary,
      context: {
        mode: 'live-recognition',
        contextPriorScore: 0.5,
      },
    };
  }

  /**
   * Maps Claude's FrameAnalysisResult into frontend RecognitionState.
   */
  private mapAnalysisToRecognitionState(
    frame: VisionFrameState,
    analysis: FrameAnalysisResult,
    vocabularyPrediction?: VocabularyPrediction | null,
    glossBuffer?: string[]
  ): RecognitionState {
    const { manual, nmm, temporal, context, fusion, confidence } = analysis;

    // Manual State
    const handsDetected = frame.leftHand && frame.rightHand
      ? 'BOTH'
      : frame.leftHand
      ? 'LEFT'
      : frame.rightHand
      ? 'RIGHT'
      : 'NONE';

    const manualSignal: ManualSignalState = {
      handsDetected,
      leftHand: frame.leftHand,
      rightHand: frame.rightHand,
      gestureState: vocabularyPrediction?.stable && vocabularyPrediction?.label
        ? vocabularyPrediction.label
        : vocabularyPrediction?.status === 'STABILIZING'
        ? 'STABILIZING...'
        : manual.gestureState.label || (frame.leftHand || frame.rightHand ? 'DETECTED' : null),
      orientation: frame.leftHand?.orientation || frame.rightHand?.orientation || null,
      motionDirection: frame.leftHand?.motionDirection || frame.rightHand?.motionDirection || null,
      motionTimeline: [],
      stability: Math.round(manual.stability * 100),
      confidence: Math.round(manual.score * 100),
    };

    // NMM Cues
    const questionCue = nmm.cues.find(c => c.name === 'QUESTION');
    const negationCue = nmm.cues.find(c => c.name === 'NEGATION');
    const emphasisCue = nmm.cues.find(c => c.name === 'EMPHASIS');

    const questionScore = questionCue ? Math.round(questionCue.score * 100) : 0;
    const negationScore = negationCue ? Math.round(negationCue.score * 100) : 0;
    const emphasisScore = emphasisCue ? Math.round(emphasisCue.score * 100) : 0;

    const dominantCueObj = nmm.cues.reduce((best, cue) => (cue.score > (best?.score ?? 0) ? cue : best), null as NMMCue | null);
    let dominantCue: NmmCueType = 'NEUTRAL';
    let cueConfidence: number | null = null;
    if (dominantCueObj && dominantCueObj.score > 0.45) {
      dominantCue = dominantCueObj.name as NmmCueType;
      cueConfidence = Math.round(dominantCueObj.score * 100);
    }

    const nmmSignal: NMMState = {
      headTilt: frame.head?.roll != null ? Math.round(frame.head.roll * 10) / 10 : null,
      headRotation: frame.head?.yaw != null ? Math.round(frame.head.yaw * 10) / 10 : null,
      eyebrowRaise: frame.face?.eyebrowRaiseDistance != null ? Math.round(frame.face.eyebrowRaiseDistance * 100) / 100 : null,
      faceVisibility: frame.face?.faceVisibility ?? null,
      dominantCue,
      cueConfidence,
      cues: {
        question: {
          detected: (questionCue?.score ?? 0) > 0.45,
          score: questionScore,
          reason: questionCue?.reason,
        },
        negation: {
          detected: (negationCue?.score ?? 0) > 0.45,
          score: negationScore,
          reason: negationCue?.reason,
        },
        emphasis: {
          detected: (emphasisCue?.score ?? 0) > 0.45,
          score: emphasisScore,
          reason: emphasisCue?.reason,
        },
      },
      evidenceReason: dominantCueObj?.reason || 'No strong NMM cue detected',
    };

    // Confidence & Tier
    let tier: ConfidenceTier = 'INSUFFICIENT EVIDENCE';
    let overallConfidence: number | null = null;

    if (confidence !== null) {
      tier = confidence.level as ConfidenceTier;
      overallConfidence = Math.round(confidence.score * 100);
    }

    const fusionState: FusionState = {
      manualEvidence: Math.round(manual.score * 100),
      nmmEvidence: Math.round(Math.max(questionScore, negationScore, emphasisScore)),
      temporalConsistency: Math.round(temporal.score * 100),
      contextEvidence: Math.round(context.score * 100),
      overallConfidence,
      tier,
      weights: { ...this.currentWeights },
    };

    const confidenceState: ConfidenceState = {
      overall: overallConfidence,
      tier,
      manualEvidence: fusionState.manualEvidence,
      nmmEvidence: fusionState.nmmEvidence,
      temporalEvidence: fusionState.temporalConsistency,
      contextEvidence: fusionState.contextEvidence,
      isLowConfidence: tier === 'LOW',
      recommendation: tier === 'HIGH' ? 'PROCEED' : tier === 'MEDIUM' ? 'REPEAT' : 'IMPROVE_POSITION',
    };

    // Sentence Reconstruction
    let reconstruction: ReconstructedSentence;
    const activeGlosses = glossBuffer && glossBuffer.length > 0 ? glossBuffer : (vocabularyPrediction?.stable && vocabularyPrediction?.label ? [vocabularyPrediction.label] : []);

    if (activeGlosses.length > 0) {
      const activeCues: NMMCueName[] = dominantCue && dominantCue !== 'NEUTRAL' ? [dominantCue as NMMCueName] : [];
      const recon = reconstructPrototypeSentence(activeGlosses, activeCues);

      reconstruction = {
        rawGloss: activeGlosses.join(' '),
        dominantNmm: dominantCue,
        withoutNmm: reconstructPrototypeSentence(activeGlosses, []).sentence,
        withQuestion: reconstructPrototypeSentence(activeGlosses, ['QUESTION']).sentence,
        withNegation: reconstructPrototypeSentence(activeGlosses, ['NEGATION']).sentence,
        withEmphasis: reconstructPrototypeSentence(activeGlosses, ['EMPHASIS']).sentence,
        finalTranslation: recon.sentence,
        confidence: overallConfidence,
        explanation: `10-Sign Prototype Model: Reconstructed from recognized glosses [${activeGlosses.join(' ')}] with ${dominantCue !== 'NEUTRAL' ? dominantCue + ' facial grammar' : 'declarative syntax'}.`,
      };
    } else {
      reconstruction = {
        rawGloss: null,
        dominantNmm: dominantCue,
        withoutNmm: null,
        withQuestion: null,
        withNegation: null,
        withEmphasis: null,
        finalTranslation: null,
        confidence: overallConfidence,
        explanation: 'Prototype reconstruction requires a recognized gloss sequence. Perform one of the 10 supported signs.',
      };
    }

    return {
      rawGloss: reconstruction.rawGloss,
      manualSignal,
      nmmSignal,
      fusion: fusionState,
      confidence: confidenceState,
      reconstruction,
      isTracking: true,
      isPaused: false,
      isDemoMode: false,
      cameraStatus: 'AI_TRACKING_ACTIVE',
      errorMessage: null,
      lastUpdatedMs: frame.timestampMs,
    };
  }

  private buildNoSignerState(frame: VisionFrameState | null): RecognitionState {
    const tier: ConfidenceTier = 'INSUFFICIENT EVIDENCE';

    return {
      rawGloss: null,
      manualSignal: {
        handsDetected: 'NONE',
        leftHand: null,
        rightHand: null,
        gestureState: null,
        orientation: null,
        motionDirection: null,
        motionTimeline: [],
        stability: null,
        confidence: null,
      },
      nmmSignal: {
        headTilt: null,
        headRotation: null,
        eyebrowRaise: null,
        faceVisibility: null,
        dominantCue: 'NEUTRAL',
        cueConfidence: null,
        cues: {
          question: { detected: false, score: null, reason: 'No face detected in camera viewport' },
          negation: { detected: false, score: null, reason: 'No face detected in camera viewport' },
          emphasis: { detected: false, score: null, reason: 'No face detected in camera viewport' },
        },
        evidenceReason: null,
      },
      fusion: {
        manualEvidence: null,
        nmmEvidence: null,
        temporalConsistency: null,
        contextEvidence: null,
        overallConfidence: null,
        tier,
        weights: { ...this.currentWeights },
      },
      confidence: {
        overall: null,
        tier,
        manualEvidence: null,
        nmmEvidence: null,
        temporalEvidence: null,
        contextEvidence: null,
        isLowConfidence: false,
        recommendation: 'WAIT_FOR_EVIDENCE',
      },
      reconstruction: {
        rawGloss: null,
        dominantNmm: 'NEUTRAL',
        withoutNmm: null,
        withQuestion: null,
        withNegation: null,
        withEmphasis: null,
        finalTranslation: null,
        confidence: null,
        explanation: 'No signer detected in camera frame.',
      },
      isTracking: true,
      isPaused: false,
      isDemoMode: false,
      cameraStatus: 'NO_SIGNER_DETECTED',
      errorMessage: null,
      lastUpdatedMs: frame?.timestampMs ?? null,
    };
  }
}
