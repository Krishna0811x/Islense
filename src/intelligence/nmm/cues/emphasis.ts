// ============================================================================
// NMM Cue: EMPHASIS
// ============================================================================
// Marker: a brief, sharp eyebrow-raise spike above the window's own baseline
// (distinguishing it from the *sustained* plateau used for QUESTION), plus a
// pronounced peak head tilt (distinguishing it from the *oscillating* pattern
// used for NEGATION).
// Rule (transparent, no ML): weighted sum of two saturating components.
// ============================================================================

import { VisionFrameState } from '../../types';
import { EngineThresholds, average, clamp01 } from '../../config';
import { NMMCue } from '../types';

const EYEBROW_SPIKE_WEIGHT = 0.6;
const TILT_PEAK_WEIGHT = 0.4;

export function detectEmphasisCue(window: VisionFrameState[], thresholds: EngineThresholds): NMMCue {
  const faceFrames = window.filter((f) => f.face?.visible);

  if (faceFrames.length === 0) {
    return {
      name: 'EMPHASIS',
      score: 0,
      evidence: ['face not visible in any frame of the window'],
      reason: 'No face data available to evaluate an emphasis marker.',
    };
  }

  const eyebrowValues = faceFrames.map((f) => f.face!.eyebrowRaise);
  const peakEyebrow = Math.max(...eyebrowValues);
  const meanEyebrow = average(eyebrowValues);
  const spike = Math.max(0, peakEyebrow - meanEyebrow);

  const tiltValues = faceFrames.map((f) => Math.abs(f.face!.headTiltDeg));
  const peakTilt = Math.max(...tiltValues);

  const eyebrowComponent = clamp01(spike / thresholds.emphasisEyebrowSpikeThreshold);
  const tiltComponent = clamp01(peakTilt / thresholds.emphasisHeadTiltThreshold);
  const score = clamp01(EYEBROW_SPIKE_WEIGHT * eyebrowComponent + TILT_PEAK_WEIGHT * tiltComponent);

  const evidence = [
    `eyebrow spike (peak - mean) ${(spike * 100).toFixed(0)}% over ${faceFrames.length} frame(s) (threshold ${(thresholds.emphasisEyebrowSpikeThreshold * 100).toFixed(0)}%)`,
    `peak head tilt magnitude ${peakTilt.toFixed(1)}° (threshold ${thresholds.emphasisHeadTiltThreshold}°)`,
  ];

  const reason =
    score > 0
      ? 'Transient eyebrow spike and/or pronounced head-tilt peak consistent with emphatic articulation.'
      : 'No transient spike or pronounced tilt peak detected; no emphasis marker.';

  return { name: 'EMPHASIS', score, evidence, reason };
}
