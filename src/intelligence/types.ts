// ============================================================================
// ISLense Intelligence Engine — Core Types
// ============================================================================
// This module defines the input contract for the whole engine.
//
// The engine NEVER touches:
//   - the frontend
//   - the camera
//   - MediaPipe
//
// It only consumes VisionFrameState objects that some upstream layer (out of
// scope here) has already extracted from a video frame. Everything below is
// pure data — no side effects, no I/O.
// ============================================================================

/** A normalized 3D velocity estimate, in "frame-widths per second". */
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

/** A normalized 3D position, 0..1 in frame space (z is a relative depth cue). */
export interface Position3 {
  x: number;
  y: number;
  z: number;
}

/** Per-hand state for a single frame, as produced by the upstream vision layer. */
export interface HandFrameState {
  visible: boolean;
  /** Detection confidence from the upstream hand tracker, 0..1. */
  detectionConfidence: number;
  /** Normalized wrist/palm position for this frame. */
  position: Position3;
  /** Instantaneous velocity estimate for this frame. */
  velocity: Vector3;
}

/** Face-derived signal for a single frame, as produced by the upstream vision layer. */
export interface FaceFrameState {
  visible: boolean;
  /** Confidence of the underlying face-landmark solution, 0..1. */
  detectionConfidence: number;
  /** Normalized eyebrow raise: 0 = neutral/resting, 1 = fully raised. */
  eyebrowRaise: number;
  /** Head tilt (roll), in signed degrees. */
  headTiltDeg: number;
  /** Head rotation (yaw), in signed degrees. */
  headRotationDeg: number;
}

/**
 * One GEOMETRY-LEVEL hand-shape classification for this frame, as produced by
 * the upstream computer-vision layer (e.g. MediaPipe-based classifiers).
 *
 * IMPORTANT: `label` here is a raw geometric bucket such as "OPEN_PALM",
 * "CLOSED_FIST", "POINT", "PARTIAL", or "UNKNOWN". It is NOT an ISL gloss and
 * NOT a vocabulary token — it carries no linguistic meaning by itself and
 * must never be mapped directly to a word (e.g. OPEN_PALM -> "YOU" is
 * invalid). The engine only ever uses this as an evidence/confidence signal
 * for the manual channel. See `VocabularyFrameState` for genuine ISL
 * vocabulary, which is a separate, currently-unavailable, upstream concern.
 */
export interface GestureFrameState {
  /** Geometry-level hand-shape bucket, e.g. "OPEN_PALM", "CLOSED_FIST", "POINT", "PARTIAL", "UNKNOWN". */
  label: string;
  /** Classifier confidence, 0..1. */
  confidence: number;
}

/**
 * One genuine ISL vocabulary/gloss classification for this frame, as
 * produced by a real trained sign-vocabulary classifier — a component that
 * does NOT currently exist upstream of this engine. This is intentionally a
 * distinct type from `GestureFrameState`: geometry labels must never be
 * promoted into this shape by the engine itself. Only an upstream layer that
 * has genuinely recognized a sign (and is prepared to stand behind it as a
 * word, not a hand shape) should ever populate this field.
 */
export interface VocabularyFrameState {
  /** ISL gloss token, e.g. "YOU", "GO", "SCHOOL". */
  gloss: string;
  /** Classifier confidence, 0..1. */
  confidence: number;
}

/**
 * Discourse / application context. This is supplied by the surrounding app —
 * it is NOT derived from vision, and the engine never invents it.
 */
export interface FrameContext {
  /** Free-form mode label, e.g. "conversation", "lesson", "isolated-sign". */
  mode?: string;
  /** Previously reconstructed gloss sequence, for continuity scoring. */
  priorGlosses?: string[];
  /** Externally supplied context prior, 0..1. Neutral (0.5) is assumed if absent. */
  contextPriorScore?: number;
}

/**
 * The single unit of input to the engine: one video frame's worth of
 * already-extracted vision signal.
 */
export interface VisionFrameState {
  /** Milliseconds, monotonically increasing across frames. */
  timestamp: number;
  hands: {
    left?: HandFrameState;
    right?: HandFrameState;
  };
  face?: FaceFrameState;
  /** Geometry-level hand-shape classification only. NOT ISL vocabulary — see `GestureFrameState`. */
  gesture?: GestureFrameState;
  /**
   * Genuine ISL vocabulary/gloss classification, if (and only if) a real
   * upstream vocabulary classifier produced one this frame. Absent today,
   * since no such classifier exists yet — the engine must treat its absence
   * as "no vocabulary available" rather than falling back to `gesture`.
   */
  vocabulary?: VocabularyFrameState;
  context?: FrameContext;
}
