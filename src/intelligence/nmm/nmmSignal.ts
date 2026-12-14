// ============================================================================
// NMM Signal (aggregator)
// ============================================================================
// Runs every rule-based cue detector against the current analysis window,
// then scales each cue's score by how much of the window actually had a
// visible face — a cue detected from a mostly-invisible face is presented
// with appropriately reduced confidence, not full confidence.
// ============================================================================

import { VisionFrameState } from '../types';
import { EngineThresholds, clamp01 } from '../config';
import { NMMSignal } from './types';
import { detectQuestionCue } from './cues/question';
import { detectNegationCue } from './cues/negation';
import { detectEmphasisCue } from './cues/emphasis';

export function computeNMMSignal(window: VisionFrameState[], thresholds: EngineThresholds): NMMSignal {
  const faceVisibleCount = window.filter((f) => f.face?.visible).length;
  const faceVisibilityRatio = window.length ? faceVisibleCount / window.length : 0;

  const rawCues = [
    detectQuestionCue(window, thresholds),
    detectNegationCue(window, thresholds),
    detectEmphasisCue(window, thresholds),
  ];

  const cues = rawCues.map((cue) => ({
    ...cue,
    score: clamp01(cue.score * faceVisibilityRatio),
    evidence: [...cue.evidence, `face visible in ${(faceVisibilityRatio * 100).toFixed(0)}% of the analysis window`],
  }));

  return { cues, faceVisibilityRatio };
}

export * from './types';
