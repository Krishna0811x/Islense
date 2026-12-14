// ============================================================================
// Geometry labels vs. ISL vocabulary — correction tests
// ============================================================================
// The upstream computer-vision layer only ever produces GEOMETRY-LEVEL hand
// shape classifications (OPEN_PALM, CLOSED_FIST, POINT, PARTIAL, UNKNOWN).
// These tests prove the engine never promotes those geometry labels into
// ISL vocabulary, glosses, or an invented sentence — and that everything
// else (NMM cues, confidence, prototype demo) keeps working without any
// vocabulary being available at all.
// ============================================================================

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { ISLIntelligenceEngine } from '../../src/intelligence/engine';
import { frame, face, hand } from './fixtures';

/** A frame carrying only a GEOMETRY-level classification, e.g. from real CV output. */
function geometryFrame(timestamp: number, label: string, confidence = 0.95) {
  return frame({
    timestamp,
    hands: { left: hand(), right: hand() },
    face: face(),
    gesture: { label, confidence }, // geometry only — no `vocabulary` field
  });
}

const GEOMETRY_LABELS = ['OPEN_PALM', 'CLOSED_FIST', 'POINT', 'PARTIAL', 'UNKNOWN'];

describe('1. Geometry labels never become ISL vocabulary', () => {
  test('feeding every known geometry label never populates the accumulated gloss buffer', () => {
    const engine = new ISLIntelligenceEngine();
    GEOMETRY_LABELS.forEach((label, i) => {
      engine.ingestFrame(geometryFrame(i * 33, label));
    });
    assert.deepEqual(engine.getAccumulatedGlosses(), []);
  });

  test('a single high-confidence, well-visible geometry frame does not produce a vocabulary gloss', () => {
    const engine = new ISLIntelligenceEngine();
    const result = engine.ingestFrame(geometryFrame(0, 'OPEN_PALM', 0.99));
    assert.equal(result.vocabulary.gloss, null);
    // The geometry label is still visible for transparency/debugging, but only
    // inside the manual-evidence channel, never surfaced as vocabulary.
    assert.equal(result.manual.gestureState.label, 'OPEN_PALM');
  });

  test('OPEN_PALM specifically never resolves to "YOU", nor POINT to "GO"', () => {
    const engine = new ISLIntelligenceEngine();
    const r1 = engine.ingestFrame(geometryFrame(0, 'OPEN_PALM'));
    const r2 = engine.ingestFrame(geometryFrame(33, 'POINT'));
    assert.notEqual(r1.vocabulary.gloss, 'YOU');
    assert.equal(r1.vocabulary.gloss, null);
    assert.notEqual(r2.vocabulary.gloss, 'GO');
    assert.equal(r2.vocabulary.gloss, null);
  });
});

describe('2. Missing vocabulary produces null gloss/translation', () => {
  test('ingestFrame result always carries vocabulary.gloss === null and translation === null without a vocabulary classifier', () => {
    const engine = new ISLIntelligenceEngine();
    for (let i = 0; i < 5; i++) {
      const result = engine.ingestFrame(geometryFrame(i * 33, 'CLOSED_FIST', 0.9));
      assert.equal(result.vocabulary.gloss, null);
      assert.equal(result.vocabulary.confidence, 0);
      assert.equal(result.translation, null);
    }
  });

  test('a genuine vocabulary field IS honored when actually supplied (proves the gate is real, not a stub)', () => {
    const engine = new ISLIntelligenceEngine();
    const withVocab = frame({
      timestamp: 0,
      hands: { left: hand(), right: hand() },
      face: face(),
      vocabulary: { gloss: 'YOU', confidence: 0.88 },
    });
    const result = engine.ingestFrame(withVocab);
    assert.equal(result.vocabulary.gloss, 'YOU');
    assert.ok(Math.abs(result.vocabulary.confidence - 0.88) < 1e-9);
    // Live mode still never auto-generates a sentence, even with vocabulary present.
    assert.equal(result.translation, null);
    assert.deepEqual(engine.getAccumulatedGlosses(), ['YOU']);
  });
});

describe('3. NMM still works without any vocabulary', () => {
  test('a headshake (NEGATION) is detected purely from face geometry, with only geometry-level gesture data present', () => {
    const engine = new ISLIntelligenceEngine();
    const rotations = [10, -10, 10, -10, 10];
    let last;
    for (let i = 0; i < rotations.length; i++) {
      last = engine.ingestFrame(
        frame({
          timestamp: i * 33,
          hands: { left: hand(), right: hand() },
          face: face({ headRotationDeg: rotations[i] }),
          gesture: { label: 'UNKNOWN', confidence: 0.4 },
        })
      );
    }
    const negation = last!.nmm.cues.find((c) => c.name === 'NEGATION')!;
    assert.ok(negation.score > 0, `expected NEGATION score > 0, got ${negation.score}`);
    assert.equal(last!.vocabulary.gloss, null);
  });

  test('a sustained eyebrow raise (QUESTION) is detected with no gesture/vocabulary field at all', () => {
    const engine = new ISLIntelligenceEngine();
    let last;
    for (let i = 0; i < 4; i++) {
      last = engine.ingestFrame(
        frame({ timestamp: i * 33, face: face({ eyebrowRaise: 0.8 }) })
      );
    }
    const question = last!.nmm.cues.find((c) => c.name === 'QUESTION')!;
    assert.ok(question.score > 0, `expected QUESTION score > 0, got ${question.score}`);
    assert.equal(last!.vocabulary.gloss, null);
  });
});

describe('4. Confidence still works without any vocabulary', () => {
  test('strong NMM evidence alone (no gesture, no vocabulary) yields a non-null confidence', () => {
    const engine = new ISLIntelligenceEngine();
    let last;
    for (let i = 0; i < 4; i++) {
      last = engine.ingestFrame(
        frame({
          timestamp: i * 33,
          hands: { left: hand(), right: hand() },
          face: face({ eyebrowRaise: 0.9, headTiltDeg: 20 }),
        })
      );
    }
    assert.notEqual(last!.confidence, null);
    assert.equal(last!.vocabulary.gloss, null);
  });

  test('no hands, no face, no gesture, no vocabulary yields null confidence (insufficient evidence, not a crash)', () => {
    const engine = new ISLIntelligenceEngine();
    const result = engine.ingestFrame(frame({ timestamp: 0 }));
    assert.equal(result.confidence, null);
    assert.equal(result.vocabulary.gloss, null);
    assert.equal(result.translation, null);
  });
});

describe('5. Demo reconstruction is deterministic and isolated from live mode', () => {
  test('live geometry frames never leak into the deterministic prototype demo', () => {
    const engine = new ISLIntelligenceEngine();
    // Feed a long run of confident geometry-only frames.
    for (let i = 0; i < 10; i++) {
      engine.ingestFrame(geometryFrame(i * 33, 'POINT', 0.97));
    }
    assert.deepEqual(engine.getAccumulatedGlosses(), []);

    // The demo path is explicit, separate, and deterministic.
    const demo = ISLIntelligenceEngine.runPrototypeDemo(['YOU', 'GO', 'SCHOOL'], ['QUESTION']);
    assert.equal(demo.label, 'PROTOTYPE RECONSTRUCTION');
    assert.equal(demo.sentence, 'Are you going to school?');

    // And it did not touch any live engine state.
    assert.deepEqual(engine.getAccumulatedGlosses(), []);
    const liveReconstruction = engine.reconstructSentence();
    assert.equal(liveReconstruction.sentence, '(no glosses accumulated yet)');
  });

  test('demo output is deterministic across repeated calls with the same input', () => {
    const first = ISLIntelligenceEngine.runPrototypeDemo(['YOU', 'GO', 'SCHOOL'], ['QUESTION']);
    const second = ISLIntelligenceEngine.runPrototypeDemo(['YOU', 'GO', 'SCHOOL'], ['QUESTION']);
    assert.deepEqual(first, second);
  });

  test('demo glosses never contaminate a live engine instance, even when run "alongside" it', () => {
    const engine = new ISLIntelligenceEngine();
    engine.ingestFrame(geometryFrame(0, 'CLOSED_FIST'));
    ISLIntelligenceEngine.runPrototypeDemo(['I', 'EAT', 'HOME'], ['NEGATION']);
    // Live buffer is untouched by the unrelated static demo call.
    assert.deepEqual(engine.getAccumulatedGlosses(), []);
  });
});
