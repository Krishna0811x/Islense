// ============================================================================
// Temporal Evidence
// ============================================================================
// This is distinct from the "temporal behavior" used *inside* NMM cue
// detection (e.g. headshake oscillation counting, which needs several raw
// frames to even define a cue). Temporal Evidence is a separate top-level
// input to Fusion: it measures how *consistent* the already-computed manual
// and NMM scores have been across recent frames. A reading that stays steady
// frame-to-frame is more trustworthy than one that is flickering, even if
// both average to the same score.
//
// Rule (transparent, no ML): consistency = 1 - normalized variance.
// ============================================================================

import { EngineThresholds, average, clamp01 } from '../config';
import { NMMCueName, NMM_CUE_NAMES } from '../nmm/types';

/** A snapshot of one frame's computed scores, logged by the engine over time. */
export interface FrameScoreSnapshot {
  manualScore: number;
  cueScores: Record<NMMCueName, number>;
}

export interface TemporalEvidence {
  /** Overall temporal-evidence score fed into Fusion, 0..1. */
  score: number;
  manualConsistency: number;
  cueConsistency: Record<NMMCueName, number>;
  framesConsidered: number;
  reason: string;
}

function consistency(values: number[], varianceSaturation: number): number {
  if (values.length < 2) return 0;
  const mean = average(values);
  const variance = average(values.map((v) => (v - mean) ** 2));
  return clamp01(1 - variance / varianceSaturation);
}

function emptyCueConsistency(): Record<NMMCueName, number> {
  return { QUESTION: 0, NEGATION: 0, EMPHASIS: 0 };
}

/**
 * Computes temporal evidence from a log of recent per-frame score snapshots.
 * `log` should already be limited to the desired window (oldest first) and
 * include the current frame.
 */
export function computeTemporalEvidence(
  log: FrameScoreSnapshot[],
  thresholds: EngineThresholds
): TemporalEvidence {
  if (log.length < thresholds.minFramesForTemporal) {
    return {
      score: 0,
      manualConsistency: 0,
      cueConsistency: emptyCueConsistency(),
      framesConsidered: log.length,
      reason: `Only ${log.length} frame(s) logged; need at least ${thresholds.minFramesForTemporal} for temporal evidence.`,
    };
  }

  const manualConsistency = consistency(
    log.map((s) => s.manualScore),
    thresholds.temporalConsistencyVarianceSaturation
  );

  const cueConsistency = emptyCueConsistency();
  for (const name of NMM_CUE_NAMES) {
    cueConsistency[name] = consistency(
      log.map((s) => s.cueScores[name]),
      thresholds.temporalConsistencyVarianceSaturation
    );
  }

  const score = clamp01(0.5 * manualConsistency + 0.5 * average(Object.values(cueConsistency)));

  return {
    score,
    manualConsistency,
    cueConsistency,
    framesConsidered: log.length,
    reason: `Consistency computed from variance across ${log.length} recent frame(s).`,
  };
}
