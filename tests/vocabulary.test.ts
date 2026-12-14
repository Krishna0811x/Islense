import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  VocabularyClassifierAdapter,
  SUPPORTED_ISL_GLOSSES,
  isSupportedGloss,
} from '../src/vocabulary';
import { VisionFrameState, Point3D } from '../src/types/state';

function createMockFrame(overrides: Partial<VisionFrameState> = {}): VisionFrameState {
  return {
    timestampMs: Date.now(),
    hasSigner: true,
    cameraStatus: 'AI_TRACKING_ACTIVE',
    fps: 30,
    face: {
      detected: true,
      faceVisibility: 95,
      eyebrowRaiseDistance: 0.2,
      landmarks: Array.from({ length: 468 }, (_, i) => ({
        x: 0.5,
        y: i === 1 ? 0.35 : i === 152 ? 0.45 : i === 21 ? 0.28 : i === 251 ? 0.28 : i === 10 ? 0.25 : 0.35,
        z: 0,
      })),
    },
    rightHand: null,
    leftHand: null,
    pose: null,
    head: { roll: 0, pitch: 0, yaw: 0 },
    ...overrides,
  };
}

function generateHandLandmarks(
  wrist: { x: number; y: number; z: number },
  extensions: [number, number, number, number, number] // thumb, index, middle, ring, pinky
): Point3D[] {
  const points: Point3D[] = new Array(21);
  points[0] = { ...wrist };

  const mcpOffsets = [
    { x: -0.04, y: -0.03 }, // Thumb CMC
    { x: -0.02, y: -0.08 }, // Index MCP
    { x: 0.00, y: -0.08 },  // Middle MCP
    { x: 0.02, y: -0.07 },  // Ring MCP
    { x: 0.04, y: -0.06 },  // Pinky MCP
  ];

  const fingerIndices = [
    [1, 2, 3, 4],     // Thumb
    [5, 6, 7, 8],     // Index
    [9, 10, 11, 12],  // Middle
    [13, 14, 15, 16], // Ring
    [17, 18, 19, 20], // Pinky
  ];

  for (let f = 0; f < 5; f++) {
    const mcp = {
      x: wrist.x + mcpOffsets[f].x,
      y: wrist.y + mcpOffsets[f].y,
      z: wrist.z,
    };
    points[fingerIndices[f][0]] = mcp;

    const ext = extensions[f];
    if (ext > 0.5) {
      points[fingerIndices[f][1]] = { x: mcp.x, y: mcp.y - 0.04, z: mcp.z - 0.03 };
      points[fingerIndices[f][2]] = { x: mcp.x, y: mcp.y - 0.08, z: mcp.z - 0.06 };
      points[fingerIndices[f][3]] = { x: mcp.x, y: mcp.y - 0.12, z: mcp.z - 0.09 };
    } else {
      points[fingerIndices[f][1]] = { x: mcp.x, y: mcp.y - 0.02, z: mcp.z + 0.02 };
      points[fingerIndices[f][2]] = { x: mcp.x, y: mcp.y + 0.01, z: mcp.z + 0.03 };
      points[fingerIndices[f][3]] = { x: mcp.x, y: mcp.y + 0.04, z: mcp.z + 0.02 };
    }
  }

  return points;
}

describe('ISL Multi-Feature Vocabulary Classifier', () => {
  test('1. Supported vocabulary contains exact 8 target glosses (THANK YOU present, WATER removed)', () => {
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('HELLO'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('YES'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('NO'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('HELP'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('YOU'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('SCHOOL'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('GO'));
    assert.ok(SUPPORTED_ISL_GLOSSES.includes('THANK YOU'));
    assert.equal((SUPPORTED_ISL_GLOSSES as readonly string[]).includes('WATER'), false);
    assert.equal(SUPPORTED_ISL_GLOSSES.length, 8);
    assert.equal(isSupportedGloss('HELLO'), true);
    assert.equal(isSupportedGloss('THANK YOU'), true);
    assert.equal(isSupportedGloss('WATER'), false);
  });

  test('2. Empty frame / no signer produces IDLE without hallucination', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const emptyFrame = createMockFrame({ hasSigner: false, rightHand: null, leftHand: null });
    const pred = adapter.predict(emptyFrame);

    assert.equal(pred.label, null);
    assert.equal(pred.stable, false);
    assert.equal(pred.status, 'IDLE');
  });

  test('3. Unrelated resting gesture is REJECTED and not falsely classified as YES or THANK YOU', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const randomHand = {
      detected: true,
      confidence: 85,
      landmarks: generateHandLandmarks({ x: 0.5, y: 0.65, z: 0 }, [0.4, 0.4, 0.4, 0.4, 0.4]),
      fingers: { thumb: false, index: false, middle: false, ring: false, pinky: false },
      orientation: 'SIDE' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const frame = createMockFrame({ rightHand: randomHand });
    const pred = adapter.predict(frame);

    assert.equal(pred.label, null);
    assert.equal(pred.stable, false);
    assert.notEqual(pred.label, 'YES');
    assert.notEqual(pred.label, 'THANK YOU');
  });

  test('4. Correctly classifies YOU sign with index pointing forward', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const youHand = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.5, y: 0.55, z: 0 }, [0.1, 1.0, 0.1, 0.1, 0.1]),
      fingers: { thumb: false, index: true, middle: false, ring: false, pinky: false },
      orientation: 'FACING_FORWARD' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const frame = createMockFrame({ rightHand: youHand });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'YOU');
    assert.equal(pred?.stable, true);
    assert.ok((pred?.confidence ?? 0) >= 0.65);
  });

  test('5. Correctly classifies HELLO sign near temple with 5 extended fingers', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const helloHand = {
      detected: true,
      confidence: 95,
      landmarks: generateHandLandmarks({ x: 0.56, y: 0.30, z: 0 }, [1.0, 1.0, 1.0, 1.0, 1.0]),
      fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      orientation: 'FACING_CAMERA' as const,
      motionDirection: null,
      velocity: { x: 0.01, y: 0, z: 0 },
    };

    const frame = createMockFrame({ rightHand: helloHand });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'HELLO');
    assert.equal(pred?.stable, true);
  });

  test('6. Correctly classifies YES sign when closed fist moves vertically', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const yesHand = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.5, y: 0.6, z: 0 }, [0.1, 0.1, 0.1, 0.1, 0.1]),
      fingers: { thumb: false, index: false, middle: false, ring: false, pinky: false },
      orientation: 'FACING_CAMERA' as const,
      motionDirection: 'DOWN' as const,
      velocity: { x: 0, y: 0.02, z: 0 },
    };

    const frame = createMockFrame({ rightHand: yesHand });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'YES');
    assert.equal(pred?.stable, true);
  });

  test('7. Correctly classifies HELP two-handed sign (Right thumbs-up fist on Left palm base)', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const leftHandFlat = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.45, y: 0.60, z: 0 }, [0.8, 1.0, 1.0, 1.0, 1.0]),
      fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      orientation: 'PALM_UP' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const rightHandFistThumbUp = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.48, y: 0.55, z: 0 }, [1.0, 0.1, 0.1, 0.1, 0.1]),
      fingers: { thumb: true, index: false, middle: false, ring: false, pinky: false },
      orientation: 'THUMB_UP' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const frame = createMockFrame({
      leftHand: leftHandFlat,
      rightHand: rightHandFistThumbUp,
    });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'HELP');
    assert.equal(pred?.stable, true);
    assert.notEqual(pred?.label, 'SCHOOL');
  });

  test('8. Correctly classifies SCHOOL two-handed flat palm clapping and rejects HELP', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const leftHandFlat = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.46, y: 0.60, z: 0 }, [0.8, 1.0, 1.0, 1.0, 1.0]),
      fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      orientation: 'FACING_CAMERA' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const rightHandFlat = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.52, y: 0.60, z: 0 }, [0.8, 1.0, 1.0, 1.0, 1.0]),
      fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      orientation: 'FACING_CAMERA' as const,
      motionDirection: null,
      velocity: { x: 0, y: 0, z: 0 },
    };

    const frame = createMockFrame({
      leftHand: leftHandFlat,
      rightHand: rightHandFlat,
    });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'SCHOOL');
    assert.equal(pred?.stable, true);
    assert.notEqual(pred?.label, 'HELP');
  });

  test('9. Correctly classifies THANK YOU sign (flat hand at chin moving outward)', async () => {
    const adapter = new VocabularyClassifierAdapter();
    await adapter.initialize();

    const thankYouHand = {
      detected: true,
      confidence: 90,
      landmarks: generateHandLandmarks({ x: 0.50, y: 0.44, z: 0 }, [0.8, 1.0, 1.0, 1.0, 1.0]),
      fingers: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      orientation: 'FACING_CAMERA' as const,
      motionDirection: 'FORWARD' as const,
      velocity: { x: 0, y: 0.015, z: 0.02 },
    };

    const frame = createMockFrame({ rightHand: thankYouHand });

    let pred;
    for (let i = 0; i < 5; i++) {
      pred = adapter.predict(frame);
    }

    assert.equal(pred?.status, 'RECOGNIZED');
    assert.equal(pred?.label, 'THANK YOU');
    assert.equal(pred?.stable, true);
  });
});
