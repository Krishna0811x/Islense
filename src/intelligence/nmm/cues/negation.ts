// ============================================================================
// NMM Cue: NEGATION
// ============================================================================
// Marker in ISL: a headshake — repeated left-right head rotation.
// Rule (transparent, no ML): count sign-changes in headRotationDeg between
// consecutive visible-face frames, where both readings exceed a minimum
// amplitude (to ignore jitter), then saturate against a configured count.
// ============================================================================

import { VisionFrameState } from '../../types';
import { EngineThresholds, clamp01 } from '../../config';
import { NMMCue } from '../types';

export function detectNegationCue(window: VisionFrameState[], thresholds: EngineThresholds): NMMCue {
  const faceFrames = window.filter((f) => f.face?.visible);

  if (faceFrames.length < 3) {
    return {
      name: 'NEGATION',
      score: 0,
      evidence: [`only ${faceFrames.length} visible-face frame(s); need at least 3 to detect a headshake`],
      reason: 'Not enough temporal data to evaluate a headshake.',
    };
  }

  let oscillations = 0;
  for (let i = 1; i < faceFrames.length; i++) {
    const prev = faceFrames[i - 1].face!.headRotationDeg;
    const curr = faceFrames[i].face!.headRotationDeg;
    const bothSignificant =
      Math.abs(prev) >= thresholds.headshakeMinAmplitudeDeg && Math.abs(curr) >= thresholds.headshakeMinAmplitudeDeg;
    const crossedZero = Math.sign(prev) !== Math.sign(curr);
    if (bothSignificant && crossedZero) oscillations++;
  }

  const score = clamp01(oscillations / thresholds.headshakeMinOscillations);

  const span = faceFrames[faceFrames.length - 1].timestamp - faceFrames[0].timestamp;
  const evidence = [
    `${oscillations} direction-change(s) in head rotation across ${faceFrames.length} visible-face frame(s)`,
    `window span ${span}ms (reference span ${thresholds.headshakeWindowMs}ms)`,
    `amplitude threshold ${thresholds.headshakeMinAmplitudeDeg}°, oscillation target ${thresholds.headshakeMinOscillations}`,
  ];

  const reason =
    oscillations >= thresholds.headshakeMinOscillations
      ? 'Repeated left-right head rotation consistent with a negation headshake.'
      : 'Head rotation does not oscillate enough to be classified as a negation headshake.';

  return { name: 'NEGATION', score, evidence, reason };
}
