// ============================================================================
// NMM (Non-Manual Marker) Shared Types
// ============================================================================

export type NMMCueName = 'QUESTION' | 'NEGATION' | 'EMPHASIS';

/**
 * A single transparent, rule-based cue reading.
 * Every cue MUST carry its score, the raw evidence that produced it, and a
 * human-readable reason — nothing here is a black box.
 */
export interface NMMCue {
  name: NMMCueName;
  /** 0..1 */
  score: number;
  evidence: string[];
  reason: string;
}

export interface NMMSignal {
  cues: NMMCue[];
  /** Fraction of the analysis window in which the face was visible, 0..1. */
  faceVisibilityRatio: number;
}

export const NMM_CUE_NAMES: NMMCueName[] = ['QUESTION', 'NEGATION', 'EMPHASIS'];
