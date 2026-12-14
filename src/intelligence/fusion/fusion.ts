// ============================================================================
// Fusion
// ============================================================================
// Combines the four evidence streams into:
//   - an overall frame-level score (used for the frame's confidence)
//   - a per-cue fused score for QUESTION / NEGATION / EMPHASIS (used to
//     decide which NMM cues are "active" for sentence reconstruction)
//
// Weights default to Manual 50% / NMM 30% / Temporal 10% / Context 10%,
// and are fully configurable (see src/config.ts).
// ============================================================================

import { FusionWeights, clamp01 } from '../config';
import { ManualEvidence } from '../manual/manualSignal';
import { NMMSignal, NMMCueName, NMM_CUE_NAMES } from '../nmm/types';
import { TemporalEvidence } from '../temporal/temporalEvidence';
import { ContextEvidence } from '../context/contextEvidence';

export interface FusionBreakdown {
  manual: number;
  nmm: number;
  temporal: number;
  context: number;
}

export interface FusionResult {
  /** Weighted overall score for this frame, 0..1. */
  overallScore: number;
  /** Per-cue fused score, 0..1, on the same scale as overallScore. */
  cueScores: Record<NMMCueName, number>;
  weights: FusionWeights;
  /** Each stream's weighted contribution to overallScore (sums to overallScore, pre-clamp). */
  breakdown: FusionBreakdown;
}

const WEIGHT_SUM_TOLERANCE = 1e-6;

function assertWeightsValid(weights: FusionWeights): void {
  const sum = weights.manual + weights.nmm + weights.temporal + weights.context;
  if (Math.abs(sum - 1) > WEIGHT_SUM_TOLERANCE) {
    throw new Error(`Fusion weights must sum to 1 (got ${sum}). Received: ${JSON.stringify(weights)}`);
  }
}

function strongestCueScore(nmm: NMMSignal): number {
  if (nmm.cues.length === 0) return 0;
  return Math.max(...nmm.cues.map((c) => c.score));
}

export function fuseEvidence(
  manual: ManualEvidence,
  nmm: NMMSignal,
  temporal: TemporalEvidence,
  context: ContextEvidence,
  weights: FusionWeights
): FusionResult {
  assertWeightsValid(weights);

  const manualContribution = weights.manual * manual.score;
  const nmmContribution = weights.nmm * strongestCueScore(nmm);
  const temporalContribution = weights.temporal * temporal.score;
  const contextContribution = weights.context * context.score;

  const overallScore = clamp01(manualContribution + nmmContribution + temporalContribution + contextContribution);

  const cueScores = {} as Record<NMMCueName, number>;
  for (const name of NMM_CUE_NAMES) {
    const cue = nmm.cues.find((c) => c.name === name);
    const cueOwnScore = cue?.score ?? 0;
    const cueTemporalSupport = temporal.cueConsistency[name] ?? temporal.score;
    // Each cue's fused score uses the SAME configured weights as the frame-level
    // score, so cue-level and frame-level numbers stay on one consistent scale.
    cueScores[name] = clamp01(
      weights.manual * manual.score +
        weights.nmm * cueOwnScore +
        weights.temporal * cueTemporalSupport +
        weights.context * context.score
    );
  }

  return {
    overallScore,
    cueScores,
    weights,
    breakdown: {
      manual: manualContribution,
      nmm: nmmContribution,
      temporal: temporalContribution,
      context: contextContribution,
    },
  };
}
