// ============================================================================
// Deterministic test fixtures. No randomness anywhere — every value below is
// an explicit, hand-chosen number so tests are reproducible and their
// expected outcomes can be derived from the same formulas as the source.
// ============================================================================

import { VisionFrameState, HandFrameState, FaceFrameState } from '../../src/intelligence/types';

export function hand(overrides: Partial<HandFrameState> = {}): HandFrameState {
  return {
    visible: true,
    detectionConfidence: 0.9,
    position: { x: 0.5, y: 0.5, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    ...overrides,
  };
}

export function face(overrides: Partial<FaceFrameState> = {}): FaceFrameState {
  return {
    visible: true,
    detectionConfidence: 0.95,
    eyebrowRaise: 0,
    headTiltDeg: 0,
    headRotationDeg: 0,
    ...overrides,
  };
}

export function frame(overrides: Partial<VisionFrameState> = {}): VisionFrameState {
  return {
    timestamp: 0,
    hands: {},
    ...overrides,
  };
}

/** A calm, neutral frame: both hands visible and still, neutral face, no gesture. */
export function neutralFrame(timestamp: number): VisionFrameState {
  return frame({
    timestamp,
    hands: { left: hand(), right: hand() },
    face: face(),
  });
}

/** A frame with a confidently-classified gesture and a neutral face. */
export function gestureFrame(timestamp: number, label: string, confidence = 0.9): VisionFrameState {
  return frame({
    timestamp,
    hands: { left: hand(), right: hand() },
    face: face(),
    gesture: { label, confidence },
  });
}
