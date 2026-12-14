import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { ISLIntelligenceEngine } from '../../src/intelligence/engine';
import { frame, face, hand, gestureFrame, neutralFrame } from './fixtures';

describe('Low-confidence scenarios (full engine)', () => {
  test('an empty frame (no hands, no face, no gesture) yields null confidence', () => {
    const engine = new ISLIntelligenceEngine();
    const result = engine.ingestFrame(frame({ timestamp: 0 }));
    assert.equal(result.confidence, null);
  });

  test('a barely-visible, low-confidence hand with no gesture still yields null confidence', () => {
    const engine = new ISLIntelligenceEngine();
    const result = engine.ingestFrame(
      frame({
        timestamp: 0,
        hands: { left: hand({ detectionConfidence: 0.1 }) },
      })
    );
    assert.equal(result.confidence, null);
  });

  test('a weak, ambiguous gesture with no supporting NMM cues yields LOW rather than HIGH', () => {
    const engine = new ISLIntelligenceEngine();
    // Low classifier confidence, hands barely visible, no face at all.
    const result = engine.ingestFrame(
      frame({
        timestamp: 0,
        hands: { left: hand({ detectionConfidence: 0.3 }), right: hand({ detectionConfidence: 0.3 }) },
        gesture: { label: 'MAYBE', confidence: 0.2 },
      })
    );
    assert.notEqual(result.confidence, null);
    assert.notEqual(result.confidence?.level, 'HIGH');
  });

  test('confidence improves once strong manual and NMM evidence accumulate over several frames', () => {
    const engine = new ISLIntelligenceEngine();
    let lastConfidenceScore = 0;
    for (let i = 0; i < 6; i++) {
      const result = engine.ingestFrame(
        gestureFrame(i * 33, 'YOU', 0.95)
      );
      if (result.confidence) lastConfidenceScore = result.confidence.score;
    }
    // A weak single ambiguous frame, for comparison.
    const weakEngine = new ISLIntelligenceEngine();
    const weakResult = weakEngine.ingestFrame(
      frame({ timestamp: 0, hands: { left: hand({ detectionConfidence: 0.2 }) }, gesture: { label: 'X', confidence: 0.2 } })
    );
    const weakScore = weakResult.confidence?.score ?? 0;

    assert.ok(lastConfidenceScore > weakScore);
  });
});
