// ============================================================================
// NMM Cue: QUESTION
// ============================================================================
// Primary marker in ISL: a sustained eyebrow raise across the window.
// Supportive marker: forward/sideways head tilt.
// Rule (transparent, no ML): weighted sum of two saturating components.
// ============================================================================

import { VisionFrameState } from '../../types';
import { EngineThresholds, average, clamp01 } from '../../config';
import { NMMCue } from '../types';

const EYEBROW_WEIGHT = 0.7;
const TILT_WEIGHT = 0.3;

export function detectQuestionCue(window: VisionFrameState[], thresholds: EngineThresholds): NMMCue {
  const faceFrames = window.filter((f) => f.face?.visible);

  if (faceFrames.length === 0) {
    return {
      name: 'QUESTION',
      score: 0,
      evidence: ['face not visible in any frame of the window'],
      reason: 'No face data available to evaluate a question marker.',
    };
  }

  const avgEyebrowRaise = average(faceFrames.map((f) => f.face!.eyebrowRaise));
  const avgHeadTilt = average(faceFrames.map((f) => Math.abs(f.face!.headTiltDeg)));

  const eyebrowComponent = clamp01(avgEyebrowRaise / thresholds.eyebrowRaiseQuestionThreshold);
  const tiltComponent = clamp01(avgHeadTilt / thresholds.headTiltQuestionThreshold);
  const score = clamp01(EYEBROW_WEIGHT * eyebrowComponent + TILT_WEIGHT * tiltComponent);

  const evidence = [
    `avg eyebrow raise ${(avgEyebrowRaise * 100).toFixed(0)}% over ${faceFrames.length} frame(s) (threshold ${(thresholds.eyebrowRaiseQuestionThreshold * 100).toFixed(0)}%)`,
    `avg head tilt magnitude ${avgHeadTilt.toFixed(1)}° (threshold ${thresholds.headTiltQuestionThreshold}°)`,
  ];

  const reason =
    avgEyebrowRaise >= thresholds.eyebrowRaiseQuestionThreshold
      ? 'Sustained eyebrow raise consistent with a question marker.'
      : 'Eyebrow raise below the question threshold; weak or no question marker detected.';

  return { name: 'QUESTION', score, evidence, reason };
}
