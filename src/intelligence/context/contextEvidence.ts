// ============================================================================
// Context Evidence
// ============================================================================
// Context is supplied by the surrounding application (discourse mode, prior
// glosses, an explicit prior score) — it is never derived from vision. If
// nothing is supplied, we assume a neutral prior rather than guessing.
// ============================================================================

import { FrameContext } from '../types';
import { clamp01 } from '../config';

export interface ContextEvidence {
  score: number;
  reason: string;
}

const NEUTRAL_SCORE = 0.5;
const PRIOR_GLOSS_CONTINUITY_SCORE = 0.6;

export function computeContextEvidence(context?: FrameContext): ContextEvidence {
  if (!context) {
    return { score: NEUTRAL_SCORE, reason: 'No context supplied; using a neutral prior.' };
  }

  if (typeof context.contextPriorScore === 'number') {
    return {
      score: clamp01(context.contextPriorScore),
      reason: `Using externally supplied context prior (mode: ${context.mode ?? 'unspecified'}).`,
    };
  }

  if (context.priorGlosses && context.priorGlosses.length > 0) {
    return {
      score: PRIOR_GLOSS_CONTINUITY_SCORE,
      reason: `Mild boost from ${context.priorGlosses.length} prior gloss(es) indicating an ongoing discourse.`,
    };
  }

  return { score: NEUTRAL_SCORE, reason: 'Context supplied but no prior score or gloss history; using a neutral prior.' };
}
