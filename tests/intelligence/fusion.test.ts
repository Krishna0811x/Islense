import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_FUSION_WEIGHTS, FusionWeights } from '../../src/intelligence/config';
import { fuseEvidence } from '../../src/intelligence/fusion/fusion';
import { ManualEvidence } from '../../src/intelligence/manual/manualSignal';
import { NMMSignal } from '../../src/intelligence/nmm/types';
import { TemporalEvidence } from '../../src/intelligence/temporal/temporalEvidence';
import { ContextEvidence } from '../../src/intelligence/context/contextEvidence';

function manual(score: number): ManualEvidence {
  return {
    handEvidence: score,
    gestureState: { label: 'YOU', confidence: score },
    movementEvidence: score,
    visibility: 1,
    stability: score,
    score,
    reason: 'test fixture',
  };
}

function nmm(questionScore: number, negationScore = 0, emphasisScore = 0): NMMSignal {
  return {
    faceVisibilityRatio: 1,
    cues: [
      { name: 'QUESTION', score: questionScore, evidence: ['fixture'], reason: 'fixture' },
      { name: 'NEGATION', score: negationScore, evidence: ['fixture'], reason: 'fixture' },
      { name: 'EMPHASIS', score: emphasisScore, evidence: ['fixture'], reason: 'fixture' },
    ],
  };
}

function temporal(score: number): TemporalEvidence {
  return {
    score,
    manualConsistency: score,
    cueConsistency: { QUESTION: score, NEGATION: score, EMPHASIS: score },
    framesConsidered: 5,
    reason: 'test fixture',
  };
}

function context(score: number): ContextEvidence {
  return { score, reason: 'test fixture' };
}

describe('Fusion', () => {
  test('with default weights, overallScore is the documented 50/30/10/10 weighted sum', () => {
    // manual=0.8, nmm(strongest cue)=0.6, temporal=0.4, context=0.2
    // overall = 0.5*0.8 + 0.3*0.6 + 0.1*0.4 + 0.1*0.2 = 0.4 + 0.18 + 0.04 + 0.02 = 0.64
    const result = fuseEvidence(manual(0.8), nmm(0.6), temporal(0.4), context(0.2), DEFAULT_FUSION_WEIGHTS);
    assert.ok(Math.abs(result.overallScore - 0.64) < 1e-9, `expected 0.64, got ${result.overallScore}`);
  });

  test('breakdown contributions sum to overallScore (no clamping in this range)', () => {
    const result = fuseEvidence(manual(0.5), nmm(0.5), temporal(0.5), context(0.5), DEFAULT_FUSION_WEIGHTS);
    const sum = result.breakdown.manual + result.breakdown.nmm + result.breakdown.temporal + result.breakdown.context;
    assert.ok(Math.abs(sum - result.overallScore) < 1e-9);
  });

  test('uses the strongest active NMM cue, not an average, for the NMM contribution', () => {
    // QUESTION 0.9, NEGATION 0.1, EMPHASIS 0.1 -> strongest is 0.9
    const result = fuseEvidence(manual(0), nmm(0.9, 0.1, 0.1), temporal(0), context(0), DEFAULT_FUSION_WEIGHTS);
    assert.ok(Math.abs(result.breakdown.nmm - DEFAULT_FUSION_WEIGHTS.nmm * 0.9) < 1e-9);
  });

  test('weights are configurable and change the result', () => {
    const manualHeavy: FusionWeights = { manual: 0.9, nmm: 0.05, temporal: 0.025, context: 0.025 };
    const nmmHeavy: FusionWeights = { manual: 0.05, nmm: 0.9, temporal: 0.025, context: 0.025 };

    const withManualHeavy = fuseEvidence(manual(1), nmm(0), temporal(0), context(0), manualHeavy);
    const withNmmHeavy = fuseEvidence(manual(1), nmm(0), temporal(0), context(0), nmmHeavy);

    assert.ok(withManualHeavy.overallScore > withNmmHeavy.overallScore);
  });

  test('rejects weights that do not sum to 1', () => {
    const badWeights: FusionWeights = { manual: 0.5, nmm: 0.5, temporal: 0.5, context: 0.5 };
    assert.throws(() => fuseEvidence(manual(0.5), nmm(0.5), temporal(0.5), context(0.5), badWeights), /must sum to 1/);
  });

  test('cueScores are produced for all three cue names', () => {
    const result = fuseEvidence(manual(0.5), nmm(0.5), temporal(0.5), context(0.5), DEFAULT_FUSION_WEIGHTS);
    assert.deepEqual(Object.keys(result.cueScores).sort(), ['EMPHASIS', 'NEGATION', 'QUESTION']);
  });
});
