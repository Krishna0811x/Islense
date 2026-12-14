import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_THRESHOLDS } from '../../src/intelligence/config';
import { detectQuestionCue } from '../../src/intelligence/nmm/cues/question';
import { detectNegationCue } from '../../src/intelligence/nmm/cues/negation';
import { detectEmphasisCue } from '../../src/intelligence/nmm/cues/emphasis';
import { computeNMMSignal } from '../../src/intelligence/nmm/nmmSignal';
import { frame, face, hand } from './fixtures';

const T = DEFAULT_THRESHOLDS;

describe('NMM: QUESTION cue', () => {
  test('scores 0 with no face data', () => {
    const window = [frame({ timestamp: 0 }), frame({ timestamp: 33 })];
    const cue = detectQuestionCue(window, T);
    assert.equal(cue.score, 0);
    assert.match(cue.reason, /No face data/);
  });

  test('partial eyebrow raise below saturation produces a proportional score', () => {
    // eyebrowRaise = 0.3, half of eyebrowRaiseQuestionThreshold (0.6) -> eyebrowComponent = 0.5
    // headTiltDeg = 0 -> tiltComponent = 0
    // score = 0.7 * 0.5 + 0.3 * 0 = 0.35
    const window = [0, 33, 66].map((ts) => frame({ timestamp: ts, face: face({ eyebrowRaise: 0.3 }) }));
    const cue = detectQuestionCue(window, T);
    assert.ok(Math.abs(cue.score - 0.35) < 1e-9, `expected ~0.35, got ${cue.score}`);
  });

  test('higher sustained eyebrow raise yields a strictly higher score', () => {
    const lowWindow = [0, 33].map((ts) => frame({ timestamp: ts, face: face({ eyebrowRaise: 0.1 }) }));
    const highWindow = [0, 33].map((ts) => frame({ timestamp: ts, face: face({ eyebrowRaise: 0.7 }) }));
    const low = detectQuestionCue(lowWindow, T);
    const high = detectQuestionCue(highWindow, T);
    assert.ok(high.score > low.score);
  });

  test('evidence and reason are always populated', () => {
    const window = [frame({ timestamp: 0, face: face({ eyebrowRaise: 0.8 }) })];
    const cue = detectQuestionCue(window, T);
    assert.ok(cue.evidence.length > 0);
    assert.ok(cue.reason.length > 0);
  });
});

describe('NMM: NEGATION cue (headshake)', () => {
  test('constant head rotation (no oscillation) scores 0', () => {
    const window = [0, 33, 66, 99].map((ts) => frame({ timestamp: ts, face: face({ headRotationDeg: 15 }) }));
    const cue = detectNegationCue(window, T);
    assert.equal(cue.score, 0);
  });

  test('alternating head rotation above amplitude threshold is detected as a headshake', () => {
    // Sequence 10,-10,10,-10,10 => 4 sign changes, all |value| (10) >= headshakeMinAmplitudeDeg (8)
    // headshakeMinOscillations = 3 -> score = clamp01(4/3) = 1
    const values = [10, -10, 10, -10, 10];
    const window = values.map((v, i) => frame({ timestamp: i * 33, face: face({ headRotationDeg: v }) }));
    const cue = detectNegationCue(window, T);
    assert.ok(Math.abs(cue.score - 1) < 1e-9, `expected 1, got ${cue.score}`);
    assert.match(cue.evidence.join(' '), /4 direction-change/);
  });

  test('oscillation below the amplitude threshold does not count', () => {
    // amplitude 5 < headshakeMinAmplitudeDeg (8), so even though it alternates sign, it should not count
    const values = [5, -5, 5, -5];
    const window = values.map((v, i) => frame({ timestamp: i * 33, face: face({ headRotationDeg: v }) }));
    const cue = detectNegationCue(window, T);
    assert.equal(cue.score, 0);
  });

  test('too few visible-face frames returns 0 with an explanatory reason', () => {
    const window = [frame({ timestamp: 0, face: face() }), frame({ timestamp: 33, face: face() })];
    const cue = detectNegationCue(window, T);
    assert.equal(cue.score, 0);
    assert.match(cue.reason, /Not enough temporal data/);
  });
});

describe('NMM: EMPHASIS cue', () => {
  test('a transient eyebrow spike above baseline produces a score', () => {
    // values [0, 0, 0.5, 0] -> mean 0.125, peak 0.5, spike 0.375
    // emphasisEyebrowSpikeThreshold = 0.4 -> eyebrowComponent = 0.375 / 0.4 = 0.9375
    // no head tilt -> tiltComponent = 0
    // score = 0.6 * 0.9375 = 0.5625
    const values = [0, 0, 0.5, 0];
    const window = values.map((v, i) => frame({ timestamp: i * 33, face: face({ eyebrowRaise: v }) }));
    const cue = detectEmphasisCue(window, T);
    assert.ok(Math.abs(cue.score - 0.5625) < 1e-9, `expected ~0.5625, got ${cue.score}`);
  });

  test('flat eyebrow signal with no spike scores 0', () => {
    const window = [0, 33, 66].map((ts) => frame({ timestamp: ts, face: face({ eyebrowRaise: 0.4 }) }));
    const cue = detectEmphasisCue(window, T);
    assert.equal(cue.score, 0);
  });

  test('no face data scores 0', () => {
    const cue = detectEmphasisCue([frame({ timestamp: 0 })], T);
    assert.equal(cue.score, 0);
  });
});

describe('NMM signal aggregator', () => {
  test('scales every cue score by the face-visibility ratio of the window', () => {
    // 1 of 2 frames has a visible face -> faceVisibilityRatio = 0.5
    const visibleFace = frame({ timestamp: 0, face: face({ eyebrowRaise: 0.6 }) });
    const noFace = frame({ timestamp: 33 }); // face undefined => not visible
    const signal = computeNMMSignal([visibleFace, noFace], T);
    assert.ok(Math.abs(signal.faceVisibilityRatio - 0.5) < 1e-9);

    const question = signal.cues.find((c) => c.name === 'QUESTION')!;
    // Raw question score with just the visible frame would be 0.7 * (0.6/0.6) = 0.7,
    // scaled by faceVisibilityRatio (0.5) => 0.35
    assert.ok(Math.abs(question.score - 0.35) < 1e-9, `expected ~0.35, got ${question.score}`);
  });

  test('returns all three cue names every call', () => {
    const signal = computeNMMSignal([frame({ timestamp: 0, face: face() })], T);
    const names = signal.cues.map((c) => c.name).sort();
    assert.deepEqual(names, ['EMPHASIS', 'NEGATION', 'QUESTION']);
  });

  test('every cue carries score, evidence, and reason (transparency requirement)', () => {
    const signal = computeNMMSignal(
      [frame({ timestamp: 0, face: face({ eyebrowRaise: 0.9 }) })],
      T
    );
    for (const cue of signal.cues) {
      assert.equal(typeof cue.score, 'number');
      assert.ok(Array.isArray(cue.evidence) && cue.evidence.length > 0);
      assert.ok(typeof cue.reason === 'string' && cue.reason.length > 0);
    }
  });
});
