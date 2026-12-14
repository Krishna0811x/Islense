// ============================================================================
// Confidence
// ============================================================================
// Two-stage rule:
//   1. Sufficiency gate — if we plainly don't have enough evidence (no face
//      AND no hands visible enough, or no gesture AND no active NMM cue at
//      all), we return null rather than pretending to have a confidence
//      level.
//   2. Otherwise, map the fused overall score to HIGH / MEDIUM / LOW using
//      configurable thresholds.
// ============================================================================

import { EngineThresholds } from '../config';
import { ManualEvidence } from '../manual/manualSignal';
import { NMMSignal } from '../nmm/types';
import { FusionResult } from '../fusion/fusion';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface ConfidenceResult {
  level: ConfidenceLevel;
  score: number;
  reason: string;
}

function hasSufficientEvidence(manual: ManualEvidence, nmm: NMMSignal, thresholds: EngineThresholds): boolean {
  const visibilityInsufficient =
    manual.visibility < thresholds.minVisibilityForConfidence &&
    nmm.faceVisibilityRatio < thresholds.minVisibilityForConfidence;
  if (visibilityInsufficient) return false;

  const noManualSignal = manual.gestureState.label === null;
  const noNMMSignal = nmm.cues.every((c) => c.score === 0);
  if (noManualSignal && noNMMSignal) return false;

  return true;
}

export function computeConfidence(
  fusion: FusionResult,
  manual: ManualEvidence,
  nmm: NMMSignal,
  thresholds: EngineThresholds
): ConfidenceResult | null {
  if (!hasSufficientEvidence(manual, nmm, thresholds)) {
    return null;
  }

  const score = fusion.overallScore;

  if (score >= thresholds.confidenceHighThreshold) {
    return {
      level: 'HIGH',
      score,
      reason: `Fused score ${(score * 100).toFixed(0)}% meets the HIGH threshold (${(thresholds.confidenceHighThreshold * 100).toFixed(0)}%).`,
    };
  }

  if (score >= thresholds.confidenceMediumThreshold) {
    return {
      level: 'MEDIUM',
      score,
      reason: `Fused score ${(score * 100).toFixed(0)}% meets the MEDIUM threshold (${(thresholds.confidenceMediumThreshold * 100).toFixed(0)}%) but not HIGH (${(thresholds.confidenceHighThreshold * 100).toFixed(0)}%).`,
    };
  }

  return {
    level: 'LOW',
    score,
    reason: `Fused score ${(score * 100).toFixed(0)}% is below the MEDIUM threshold (${(thresholds.confidenceMediumThreshold * 100).toFixed(0)}%).`,
  };
}
