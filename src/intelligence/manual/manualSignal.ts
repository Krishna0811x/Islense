// ============================================================================
// Manual Signal
// ============================================================================
// Computes evidence about the manual (hand) channel:
//   - hand evidence   : how confidently we can see the hand(s) at all
//   - gesture state   : the upstream classifier's current gloss + confidence
//   - movement evidence: how much the hands are moving (saturating 0..1)
//   - visibility      : fraction of the two hands currently visible
//   - stability       : inverse of recent positional variance (a "held" sign)
// ============================================================================

import { HandFrameState, Position3, Vector3, VisionFrameState } from '../types';
import { EngineThresholds, average, clamp01 } from '../config';

/**
 * The upstream GEOMETRY-LEVEL classification for this frame (e.g.
 * "OPEN_PALM", "POINT"), used only as a confidence/evidence signal for the
 * manual channel. `label` is never ISL vocabulary — see `types.ts`.
 */
export interface ManualGestureState {
  label: string | null;
  confidence: number;
}

export interface ManualEvidence {
  handEvidence: number;
  gestureState: ManualGestureState;
  movementEvidence: number;
  visibility: number;
  stability: number;
  /** Aggregate 0..1 manual-signal score, combining all of the above. */
  score: number;
  reason: string;
}

function speed(v: Vector3): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}

function handConfidenceIfVisible(hand?: HandFrameState): number {
  if (!hand || !hand.visible) return 0;
  return clamp01(hand.detectionConfidence);
}

/**
 * Computes manual evidence for `current`, using `history` (oldest first,
 * NOT including `current`) as the recent-frames window for movement and
 * stability analysis.
 */
export function computeManualEvidence(
  current: VisionFrameState,
  history: VisionFrameState[],
  thresholds: EngineThresholds
): ManualEvidence {
  const left = current.hands.left;
  const right = current.hands.right;

  const visibleCount = [left, right].filter((h) => h?.visible).length;
  const visibility = visibleCount / 2;

  const handEvidence = average([handConfidenceIfVisible(left), handConfidenceIfVisible(right)]);

  const gestureState: ManualGestureState = {
    label: current.gesture?.label ?? null,
    confidence: current.gesture ? clamp01(current.gesture.confidence) : 0,
  };

  const window = [...history, current].slice(-thresholds.temporalWindowSize);
  const movementEvidence = computeMovementEvidence(window, thresholds);
  const stability = computeStability(window, thresholds);

  const score = clamp01(
    0.3 * handEvidence + 0.3 * gestureState.confidence + 0.2 * movementEvidence + 0.2 * stability
  );

  const reason = [
    `${visibleCount}/2 hands visible`,
    gestureState.label
      ? `gesture "${gestureState.label}" @ ${(gestureState.confidence * 100).toFixed(0)}%`
      : 'no gesture classification this frame',
    `movement ${(movementEvidence * 100).toFixed(0)}%`,
    `stability ${(stability * 100).toFixed(0)}%`,
  ].join(', ');

  return { handEvidence, gestureState, movementEvidence, visibility, stability, score, reason };
}

function computeMovementEvidence(window: VisionFrameState[], thresholds: EngineThresholds): number {
  const speeds: number[] = [];
  for (const frame of window) {
    for (const hand of [frame.hands.left, frame.hands.right]) {
      if (hand?.visible) speeds.push(speed(hand.velocity));
    }
  }
  const avgSpeed = average(speeds);
  return clamp01(avgSpeed / thresholds.movementSaturation);
}

function positionVariance(positions: Position3[]): number {
  if (positions.length < 2) return 0;
  const meanX = average(positions.map((p) => p.x));
  const meanY = average(positions.map((p) => p.y));
  const meanZ = average(positions.map((p) => p.z));
  return average(positions.map((p) => (p.x - meanX) ** 2 + (p.y - meanY) ** 2 + (p.z - meanZ) ** 2));
}

function computeStability(window: VisionFrameState[], thresholds: EngineThresholds): number {
  const variances: number[] = [];
  for (const side of ['left', 'right'] as const) {
    const positions = window
      .map((f) => f.hands[side])
      .filter((h): h is HandFrameState => !!h && h.visible)
      .map((h) => h.position);
    if (positions.length < 2) continue;
    variances.push(positionVariance(positions));
  }
  if (variances.length === 0) return 0;
  const meanVariance = average(variances);
  return clamp01(1 - meanVariance / thresholds.stabilitySaturationVariance);
}
