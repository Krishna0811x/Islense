import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_THRESHOLDS } from '../../src/intelligence/config';
import { computeTemporalEvidence, FrameScoreSnapshot } from '../../src/intelligence/temporal/temporalEvidence';

const T = DEFAULT_THRESHOLDS;

function snapshot(manualScore: number, cueScore: number): FrameScoreSnapshot {
  return { manualScore, cueScores: { QUESTION: cueScore, NEGATION: cueScore, EMPHASIS: cueScore } };
}

describe('Temporal evidence (smoothing)', () => {
  test('returns 0 and an explanatory reason with fewer than minFramesForTemporal', () => {
    const log = [snapshot(0.8, 0.8)]; // 1 < minFramesForTemporal (3)
    const evidence = computeTemporalEvidence(log, T);
    assert.equal(evidence.score, 0);
    assert.match(evidence.reason, /Only 1 frame/);
  });

  test('a perfectly steady score sequence has maximum consistency (variance = 0)', () => {
    const log = [snapshot(0.7, 0.7), snapshot(0.7, 0.7), snapshot(0.7, 0.7), snapshot(0.7, 0.7)];
    const evidence = computeTemporalEvidence(log, T);
    assert.ok(Math.abs(evidence.manualConsistency - 1) < 1e-9);
    assert.ok(Math.abs(evidence.score - 1) < 1e-9);
  });

  test('a flickering score sequence has strictly lower consistency than a steady one', () => {
    const steady = [snapshot(0.5, 0.5), snapshot(0.5, 0.5), snapshot(0.5, 0.5), snapshot(0.5, 0.5)];
    const flickering = [snapshot(0.9, 0.9), snapshot(0.1, 0.1), snapshot(0.9, 0.9), snapshot(0.1, 0.1)];

    const steadyEvidence = computeTemporalEvidence(steady, T);
    const flickeringEvidence = computeTemporalEvidence(flickering, T);

    assert.ok(steadyEvidence.score > flickeringEvidence.score);
  });

  test('only the most recent frames passed in are considered (caller controls the window)', () => {
    const log = [snapshot(0.5, 0.5), snapshot(0.5, 0.5), snapshot(0.5, 0.5)];
    const evidence = computeTemporalEvidence(log, T);
    assert.equal(evidence.framesConsidered, 3);
  });

  test('per-cue consistency is reported independently for all three cues', () => {
    const log = [snapshot(0.5, 0.9), snapshot(0.5, 0.9), snapshot(0.5, 0.9)];
    const evidence = computeTemporalEvidence(log, T);
    assert.ok(Math.abs(evidence.cueConsistency.QUESTION - 1) < 1e-9);
    assert.ok(Math.abs(evidence.cueConsistency.NEGATION - 1) < 1e-9);
    assert.ok(Math.abs(evidence.cueConsistency.EMPHASIS - 1) < 1e-9);
  });
});
