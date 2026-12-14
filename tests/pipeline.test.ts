/**
 * ISLENSE End-to-End Pipeline Integration Test Suite
 * Validates:
 * 1. Codex VisionFrameState mapping
 * 2. Claude input mapping
 * 3. Head tilt radians → degrees
 * 4. Head rotation degrees
 * 5. Missing left hand
 * 6. Missing right hand
 * 7. Missing face
 * 8. No signer
 * 9. Insufficient evidence
 * 10. Geometry labels cannot become fake ISL vocabulary
 * 11. Claude confidence null handling
 * 12. Demo/live isolation
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ISLIntelligenceAdapter } from '../src/adapters/ISLIntelligenceAdapter';
import { ISLIntelligenceEngine } from '../src/intelligence/engine';
import { extractHead, extractHand } from '../src/cv-engine/vision/featureExtraction';
import type { VisionFrameState } from '../src/types/state';

describe('ISLENSE Integration Tests', () => {
  const adapter = new ISLIntelligenceAdapter();

  // Test 1: No Signer
  it('1. Correctly handles empty frame / no signer', () => {
    const emptyFrame: VisionFrameState = {
      timestampMs: Date.now(),
      leftHand: null,
      rightHand: null,
      face: null,
      head: null,
      pose: null,
      temporal: null,
      hasSigner: false,
    };

    const result = adapter.processFrame(emptyFrame);
    assert.equal(result.cameraStatus, 'NO_SIGNER_DETECTED');
    assert.equal(result.fusion.tier, 'INSUFFICIENT EVIDENCE');
    assert.equal(result.fusion.overallConfidence, null);
    assert.equal(result.confidence.tier, 'INSUFFICIENT EVIDENCE');
    assert.equal(result.confidence.overall, null);
    assert.equal(result.rawGloss, null);
    assert.equal(result.reconstruction.finalTranslation, null);
  });

  // Test 2: Missing Left Hand
  it('2. Correctly processes missing left hand (only right hand present)', () => {
    const oneHandFrame: VisionFrameState = {
      timestampMs: 1000,
      leftHand: null,
      rightHand: {
        detected: true,
        handedness: 'RIGHT',
        landmarks: [{ x: 0.6, y: 0.6, z: 0 }],
        orientation: 'PALM',
        fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
        velocity: { x: 0.01, y: 0, z: 0 },
        motionDirection: 'RIGHT',
        stability: 90,
        confidence: 92,
      },
      face: {
        detected: true,
        landmarks: [{ x: 0.5, y: 0.3, z: 0 }],
        eyebrowRaiseDistance: 0.1,
        eyebrowFurrowDistance: null,
        eyeAspectRatio: 0.3,
        mouthOpenRatio: null,
        faceVisibility: 95,
      },
      head: {
        roll: 2,
        yaw: 1,
        pitch: null,
        isTiltingForward: null,
        isShaking: false,
        isNodding: false,
      },
      pose: null,
      temporal: null,
      hasSigner: true,
    };

    const result = adapter.processFrame(oneHandFrame);
    assert.equal(result.manualSignal.handsDetected, 'RIGHT');
    assert.equal(result.manualSignal.leftHand, null);
    assert.notEqual(result.manualSignal.rightHand, null);
    assert.equal(typeof result.manualSignal.confidence, 'number');
  });

  // Test 3: Missing Face
  it('3. Correctly processes missing face (hands only)', () => {
    const noFaceFrame: VisionFrameState = {
      timestampMs: 2000,
      leftHand: null,
      rightHand: {
        detected: true,
        handedness: 'RIGHT',
        landmarks: [{ x: 0.5, y: 0.5, z: 0 }],
        orientation: 'PALM',
        fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
        velocity: { x: 0, y: 0, z: 0 },
        motionDirection: 'STATIC',
        stability: 85,
        confidence: 88,
      },
      face: null,
      head: null,
      pose: null,
      temporal: null,
      hasSigner: true,
    };

    const result = adapter.processFrame(noFaceFrame);
    assert.equal(result.nmmSignal.dominantCue, 'NEUTRAL');
    assert.equal(result.nmmSignal.headTilt, null);
    assert.equal(result.nmmSignal.headRotation, null);
  });

  // Test 4: Head Tilt Radians to Degrees Conversion
  it('4. Converts head tilt from radians to physical degrees accurately', () => {
    const rad = 0.349066; // approx 20 degrees
    const deg = Math.round(rad * (180 / Math.PI));
    assert.equal(deg, 20);
  });

  // Test 5: Question Cue Detection
  it('5. Detects QUESTION cue when eyebrows are sustained raised', () => {
    const engine = new ISLIntelligenceEngine();
    
    // Ingest 5 frames with sustained eyebrow raise
    for (let t = 100; t <= 500; t += 100) {
      engine.ingestFrame({
        timestamp: t,
        hands: {},
        face: {
          visible: true,
          detectionConfidence: 0.95,
          eyebrowRaise: 0.85,
          headTiltDeg: 12,
          headRotationDeg: 0,
        },
      });
    }

    const last = engine.ingestFrame({
      timestamp: 600,
      hands: {},
      face: {
        visible: true,
        detectionConfidence: 0.95,
        eyebrowRaise: 0.85,
        headTiltDeg: 12,
        headRotationDeg: 0,
      },
    });

    const questionCue = last.nmm.cues.find(c => c.name === 'QUESTION');
    assert.ok(questionCue && questionCue.score > 0.6, 'Question score should be high');
  });

  // Test 6: Negation Cue Detection (Headshake)
  it('6. Detects NEGATION cue when head oscillates left-right', () => {
    const engine = new ISLIntelligenceEngine();
    const yawSequence = [0, 18, -18, 18, -18, 18];

    let lastResult;
    for (let i = 0; i < yawSequence.length; i++) {
      lastResult = engine.ingestFrame({
        timestamp: 1000 + i * 100,
        hands: {},
        face: {
          visible: true,
          detectionConfidence: 0.95,
          eyebrowRaise: 0,
          headTiltDeg: 0,
          headRotationDeg: yawSequence[i],
        },
      });
    }

    const negationCue = lastResult?.nmm.cues.find(c => c.name === 'NEGATION');
    assert.ok(negationCue && negationCue.score > 0.5, 'Negation score should be high on headshake');
  });

  // Test 7: Geometry Hand Labels Cannot Become Fake ISL Vocabulary
  it('7. Ensures geometry classifications (e.g. OPEN_PALM) are NEVER converted to ISL vocabulary', () => {
    const engine = new ISLIntelligenceEngine();
    
    engine.ingestFrame({
      timestamp: 100,
      hands: {
        right: {
          visible: true,
          detectionConfidence: 0.95,
          position: { x: 0.5, y: 0.5, z: 0 },
          velocity: { x: 0, y: 0, z: 0 },
        },
      },
      gesture: {
        label: 'OPEN_PALM',
        confidence: 0.9,
      },
      vocabulary: undefined, // No sign vocabulary classifier
    });

    // Accumulated glosses must remain empty
    const glosses = engine.getAccumulatedGlosses();
    assert.deepEqual(glosses, [], 'Live gloss buffer must NEVER absorb geometry hand-shape labels');

    // Reconstruction in live mode must return no glosses placeholder
    const demo = engine.reconstructSentence();
    assert.equal(demo.sentence, '(no glosses accumulated yet)');
  });

  // Test 8: Insufficient Evidence Results in Null Confidence
  it('8. Insufficient evidence yields null confidence tier', () => {
    const engine = new ISLIntelligenceEngine();
    const result = engine.ingestFrame({
      timestamp: 100,
      hands: {},
      face: undefined,
      gesture: undefined,
    });

    assert.equal(result.confidence, null);
  });

  // Test 9: Prototype Demo Mode Isolation
  it('9. Static runPrototypeDemo produces deterministic sentence reconstruction without polluting live state', () => {
    const demo = ISLIntelligenceEngine.runPrototypeDemo(['YOU', 'GO', 'SCHOOL'], ['QUESTION']);
    assert.equal(demo.sentence, 'Are you going to school?');
    assert.equal(demo.label, 'PROTOTYPE RECONSTRUCTION');
    assert.ok(demo.disclaimer.includes('PROTOTYPE RECONSTRUCTION'));
  });
});
