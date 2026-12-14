import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_THRESHOLDS } from '../../src/intelligence/config';
import { computeConfidence } from '../../src/intelligence/confidence/confidence';
import { ManualEvidence } from '../../src/intelligence/manual/manualSignal';
import { NMMSignal } from '../../src/intelligence/nmm/types';
import { FusionResult } from '../../src/intelligence/fusion/fusion';

const T = DEFAULT_THRESHOLDS;

function manual(overrides: Partial<ManualEvidence> = {}): ManualEvidence {
  return {
    handEvidence: 0.9,
    gestureState: { label: 'YOU', confidence: 0.9 },
    movementEvidence: 0.5,
    visibility: 1,
    stability: 0.8,
    score: 0.8,
    reason: 'fixture',
    ...overrides,
  };
}

function nmm(overrides: Partial<NMMSignal> = {}): NMMSignal {
  return {
    faceVisibilityRatio: 1,
    cues: [
      { name: 'QUESTION', score: 0, evidence: ['fixture'], reason: 'fixture' },
      { name: 'NEGATION', score: 0, evidence: ['fixture'], reason: 'fixture' },
      { name: 'EMPHASIS', score: 0, evidence: ['fixture'], reason: 'fixture' },
    ],
    ...overrides,
  };
}

function fusionWithScore(overallScore: number): FusionResult {
  return {
    overallScore,
    cueScores: { QUESTION: overallScore, NEGATION: overallScore, EMPHASIS: overallScore },
    weights: { manual: 0.5, nmm: 0.3, temporal: 0.1, context: 0.1 },
    breakdown: { manual: 0, nmm: 0, temporal: 0, context: 0 },
  };
}

describe('Confidence', () => {
  test('returns null when neither hands nor face are sufficiently visible', () => {
    const result = computeConfidence(
      fusionWithScore(0.9),
      manual({ visibility: 0, gestureState: { label: null, confidence: 0 } }),
      nmm({ faceVisibilityRatio: 0 }),
      T
    );
    assert.equal(result, null);
  });

  test('returns null when visibility is fine but there is no gesture and no active NMM cue', () => {
    const result = computeConfidence(
      fusionWithScore(0.9),
      manual({ gestureState: { label: null, confidence: 0 } }),
      nmm(), // all cue scores 0
      T
    );
    assert.equal(result, null);
  });

  test('is not null once at least a gesture label is present, even with a low score', () => {
    const result = computeConfidence(fusionWithScore(0.1), manual(), nmm(), T);
    assert.notEqual(result, null);
  });

  test('classifies HIGH at/above the configured high threshold', () => {
    const result = computeConfidence(fusionWithScore(T.confidenceHighThreshold), manual(), nmm(), T);
    assert.equal(result?.level, 'HIGH');
  });

  test('classifies MEDIUM between the medium and high thresholds', () => {
    const midpoint = (T.confidenceMediumThreshold + T.confidenceHighThreshold) / 2;
    const result = computeConfidence(fusionWithScore(midpoint), manual(), nmm(), T);
    assert.equal(result?.level, 'MEDIUM');
  });

  test('classifies LOW below the medium threshold', () => {
    const result = computeConfidence(fusionWithScore(T.confidenceMediumThreshold - 0.01), manual(), nmm(), T);
    assert.equal(result?.level, 'LOW');
  });

  test('a non-null result always carries a human-readable reason', () => {
    const result = computeConfidence(fusionWithScore(0.9), manual(), nmm(), T);
    assert.ok(result && result.reason.length > 0);
  });
});
