import { Point3D, VisionFrameState } from '../types/state';

export interface HandFeatureVector {
  detected: boolean;
  wristPos: { x: number; y: number; z: number };
  fingerExtensions: [number, number, number, number, number]; // thumb, index, middle, ring, pinky (0..1)
  fingerAngles: [number, number, number, number, number]; // Joint angles in degrees at PIP/IP
  thumbUpScore: number; // 0..1 (thumb pointing upward with others curled)
  thumbFoldedScore: number; // 0..1 (thumb resting over curled fingers in fist)
  pointingVector: { x: number; y: number; z: number }; // Vector along index finger
  pointingForward: number; // 0..1 (how directly index points toward camera)
  palmNormal: { x: number; y: number; z: number };
  palmFacing: 'CAMERA' | 'AWAY' | 'UP' | 'DOWN' | 'SIDE';
  handToNoseDistance: number | null;
  handToChinDistance: number | null;
  handToTempleDistance: number | null;
  handToMouthDistance: number | null;
  velocity: { x: number; y: number; z: number };
  speed: number;
}

export interface WindowKinematics {
  displacement: { x: number; y: number; z: number };
  avgVelocity: { x: number; y: number; z: number };
  avgSpeed: number;
  maxSpeed: number;
  verticalOscillations: number; // zero-crossings in vy (nodding/tapping)
  horizontalOscillations: number; // zero-crossings in vx (shaking/waving)
  isMovingForwardOutward: boolean;
  isMovingDownward: boolean;
  isMovingUpward: boolean;
  isStatic: boolean;
}

export interface FrameFeatureSnapshot {
  timestamp: number;
  hasSigner: boolean;
  rightHand: HandFeatureVector | null;
  leftHand: HandFeatureVector | null;
  interHandDistance: number | null;
  handsDetectedCount: number;
  headTiltDeg: number | null;
  headRotationDeg: number | null;
  eyebrowRaise: number | null;
  dominantHandKinematics: WindowKinematics;
}

const distance3D = (a: { x: number; y: number; z?: number }, b: { x: number; y: number; z?: number }): number => {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
};

const angleBetween3Points = (a: Point3D, b: Point3D, c: Point3D): number => {
  const v1 = { x: a.x - b.x, y: a.y - b.y, z: (a.z ?? 0) - (b.z ?? 0) };
  const v2 = { x: c.x - b.x, y: c.y - b.y, z: (c.z ?? 0) - (b.z ?? 0) };
  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const l1 = Math.hypot(v1.x, v1.y, v1.z) || 1;
  const l2 = Math.hypot(v2.x, v2.y, v2.z) || 1;
  const cos = Math.max(-1, Math.min(1, dot / (l1 * l2)));
  return Math.acos(cos) * (180 / Math.PI);
};

export function extractHandFeatures(
  landmarks: Point3D[] | null,
  faceLandmarks: Point3D[] | null,
  velocity: { x: number; y: number; z: number } | null
): HandFeatureVector | null {
  if (!landmarks || landmarks.length < 21) return null;

  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const thumbMcp = landmarks[2];
  const thumbIp = landmarks[3];
  const thumbTip = landmarks[4];

  const indexMcp = landmarks[5];
  const indexPip = landmarks[6];
  const indexDip = landmarks[7];
  const indexTip = landmarks[8];

  const middleMcp = landmarks[9];
  const middlePip = landmarks[10];
  const middleTip = landmarks[12];

  const ringMcp = landmarks[13];
  const ringPip = landmarks[14];
  const ringTip = landmarks[16];

  const pinkyMcp = landmarks[17];
  const pinkyPip = landmarks[18];
  const pinkyTip = landmarks[20];

  const palmScale = Math.max(0.001, distance3D(wrist, middleMcp));

  // 1. Joint angles at PIP/IP (180 = straight, < 90 = curled)
  const thumbAngle = angleBetween3Points(thumbCmc, thumbMcp, thumbTip);
  const indexAngle = angleBetween3Points(indexMcp, indexPip, indexTip);
  const middleAngle = angleBetween3Points(middleMcp, middlePip, middleTip);
  const ringAngle = angleBetween3Points(ringMcp, ringPip, ringTip);
  const pinkyAngle = angleBetween3Points(pinkyMcp, pinkyPip, pinkyTip);

  const fingerAngles: [number, number, number, number, number] = [
    thumbAngle,
    indexAngle,
    middleAngle,
    ringAngle,
    pinkyAngle,
  ];

  // 2. Continuous 0..1 extension ratios combining distance and angle
  const fingerTipIndices = [4, 8, 12, 16, 20];
  const fingerMcpIndices = [1, 5, 9, 13, 17];
  const fingerExtensions: [number, number, number, number, number] = [0, 0, 0, 0, 0];

  for (let f = 0; f < 5; f++) {
    const tip = landmarks[fingerTipIndices[f]];
    const mcp = landmarks[fingerMcpIndices[f]];
    const tipToWrist = distance3D(tip, wrist);
    const mcpToWrist = distance3D(mcp, wrist);
    const angle = fingerAngles[f];

    // Angle component: 180° = 1.0, 70° = 0.0
    const angleScore = Math.max(0, Math.min(1, (angle - 70) / 90));
    // Distance ratio component: Tip beyond MCP = extended
    const distRatio = (tipToWrist - mcpToWrist) / Math.max(0.001, mcpToWrist);
    const distScore = Math.max(0, Math.min(1, (distRatio + 0.2) / 1.0));

    fingerExtensions[f] = Math.max(0, Math.min(1, 0.6 * angleScore + 0.4 * distScore));
  }

  // 3. Thumb specific configurations
  // Thumb UP: Thumb tip is far above thumb MCP in -y direction, and thumb is extended
  const thumbVectorY = thumbTip.y - thumbMcp.y;
  const thumbUpScore = fingerExtensions[0] > 0.55 && thumbVectorY < -0.03 ? Math.min(1, -thumbVectorY / 0.07) : 0;

  // Thumb FOLDED: Thumb tip is close to index/middle MCP
  const thumbToIndexDist = distance3D(thumbTip, indexMcp) / palmScale;
  const thumbFoldedScore = Math.max(0, Math.min(1, 1 - (thumbToIndexDist - 0.2) / 0.7));

  // 4. Pointing forward vector (Index MCP to Index Tip)
  const pVec = {
    x: indexTip.x - indexMcp.x,
    y: indexTip.y - indexMcp.y,
    z: (indexTip.z ?? 0) - (indexMcp.z ?? 0),
  };
  const pLen = Math.hypot(pVec.x, pVec.y, pVec.z) || 1;
  const pointingVector = { x: pVec.x / pLen, y: pVec.y / pLen, z: pVec.z / pLen };
  // Pointing forward means z component is negative (towards camera) and index is extended
  const pointingForward = fingerExtensions[1] > 0.65 ? Math.max(0, Math.min(1, (-pointingVector.z + 0.3) / 1.0)) : 0;

  // 5. Palm Normal & Facing
  const v1 = { x: indexMcp.x - wrist.x, y: indexMcp.y - wrist.y, z: (indexMcp.z ?? 0) - (wrist.z ?? 0) };
  const v2 = { x: pinkyMcp.x - wrist.x, y: pinkyMcp.y - wrist.y, z: (pinkyMcp.z ?? 0) - (wrist.z ?? 0) };
  const nx = v1.y * v2.z - v1.z * v2.y;
  const ny = v1.z * v2.x - v1.x * v2.z;
  const nz = v1.x * v2.y - v1.y * v2.x;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  const palmNormal = { x: nx / nLen, y: ny / nLen, z: nz / nLen };

  let palmFacing: 'CAMERA' | 'AWAY' | 'UP' | 'DOWN' | 'SIDE' = 'SIDE';
  if (palmNormal.z < -0.35) palmFacing = 'CAMERA';
  else if (palmNormal.z > 0.35) palmFacing = 'AWAY';
  else if (palmNormal.y < -0.4) palmFacing = 'UP';
  else if (palmNormal.y > 0.4) palmFacing = 'DOWN';

  // 6. Scale-invariant spatial anchors relative to Face
  let handToNoseDistance: number | null = null;
  let handToChinDistance: number | null = null;
  let handToTempleDistance: number | null = null;
  let handToMouthDistance: number | null = null;

  if (faceLandmarks && faceLandmarks.length > 0) {
    const nose = faceLandmarks[1] || faceLandmarks[0];
    const chin = faceLandmarks[152] || faceLandmarks[0];
    const leftTemple = faceLandmarks[21] || faceLandmarks[0];
    const rightTemple = faceLandmarks[251] || faceLandmarks[0];
    const mouth = faceLandmarks[13] || faceLandmarks[14] || chin;

    const faceHeight = Math.max(0.05, distance3D(chin, faceLandmarks[10] || nose));

    // Distance normalized by signer's face height
    handToNoseDistance = distance3D(middleMcp, nose) / faceHeight;
    handToChinDistance = distance3D(middleMcp, chin) / faceHeight;
    handToMouthDistance = distance3D(middleMcp, mouth) / faceHeight;

    const dTempleL = distance3D(middleMcp, leftTemple);
    const dTempleR = distance3D(middleMcp, rightTemple);
    handToTempleDistance = Math.min(dTempleL, dTempleR) / faceHeight;
  }

  const vx = velocity?.x ?? 0;
  const vy = velocity?.y ?? 0;
  const vz = velocity?.z ?? 0;
  const speed = Math.hypot(vx, vy, vz);

  return {
    detected: true,
    wristPos: { x: wrist.x, y: wrist.y, z: wrist.z ?? 0 },
    fingerExtensions,
    fingerAngles,
    thumbUpScore,
    thumbFoldedScore,
    pointingVector,
    pointingForward,
    palmNormal,
    palmFacing,
    handToNoseDistance,
    handToChinDistance,
    handToTempleDistance,
    handToMouthDistance,
    velocity: { x: vx, y: vy, z: vz },
    speed,
  };
}

export function computeWindowKinematics(history: FrameFeatureSnapshot[]): WindowKinematics {
  if (history.length < 2) {
    return {
      displacement: { x: 0, y: 0, z: 0 },
      avgVelocity: { x: 0, y: 0, z: 0 },
      avgSpeed: 0,
      maxSpeed: 0,
      verticalOscillations: 0,
      horizontalOscillations: 0,
      isMovingForwardOutward: false,
      isMovingDownward: false,
      isMovingUpward: false,
      isStatic: true,
    };
  }

  const first = history[0];
  const last = history[history.length - 1];

  const firstHand = first.rightHand || first.leftHand;
  const lastHand = last.rightHand || last.leftHand;

  if (!firstHand || !lastHand) {
    return {
      displacement: { x: 0, y: 0, z: 0 },
      avgVelocity: { x: 0, y: 0, z: 0 },
      avgSpeed: 0,
      maxSpeed: 0,
      verticalOscillations: 0,
      horizontalOscillations: 0,
      isMovingForwardOutward: false,
      isMovingDownward: false,
      isMovingUpward: false,
      isStatic: true,
    };
  }

  const dx = lastHand.wristPos.x - firstHand.wristPos.x;
  const dy = lastHand.wristPos.y - firstHand.wristPos.y;
  const dz = lastHand.wristPos.z - firstHand.wristPos.z;

  let totalSpeed = 0;
  let maxSpeed = 0;
  let vertZeroCrossings = 0;
  let horizZeroCrossings = 0;

  for (let i = 1; i < history.length; i++) {
    const hPrev = history[i - 1].rightHand || history[i - 1].leftHand;
    const hCurr = history[i].rightHand || history[i].leftHand;
    if (hPrev && hCurr) {
      const spd = hCurr.speed;
      totalSpeed += spd;
      if (spd > maxSpeed) maxSpeed = spd;

      // Zero-crossings detection (directional reversals in velocity)
      if (Math.sign(hCurr.velocity.y) !== Math.sign(hPrev.velocity.y) && Math.abs(hCurr.velocity.y) > 0.008) {
        vertZeroCrossings++;
      }
      if (Math.sign(hCurr.velocity.x) !== Math.sign(hPrev.velocity.x) && Math.abs(hCurr.velocity.x) > 0.008) {
        horizZeroCrossings++;
      }
    }
  }

  const avgSpeed = totalSpeed / (history.length - 1);
  const isStatic = avgSpeed < 0.008 && Math.hypot(dx, dy, dz) < 0.025;
  const isMovingForwardOutward = dz < -0.03 || Math.abs(dx) > 0.04;
  const isMovingDownward = dy > 0.03;
  const isMovingUpward = dy < -0.03;

  return {
    displacement: { x: dx, y: dy, z: dz },
    avgVelocity: { x: dx / history.length, y: dy / history.length, z: dz / history.length },
    avgSpeed,
    maxSpeed,
    verticalOscillations: vertZeroCrossings,
    horizontalOscillations: horizZeroCrossings,
    isMovingForwardOutward,
    isMovingDownward,
    isMovingUpward,
    isStatic,
  };
}

export function extractFrameFeatureSnapshot(
  frame: VisionFrameState,
  historySnapshots: FrameFeatureSnapshot[] = []
): FrameFeatureSnapshot {
  const faceLandmarks = frame.face?.landmarks || null;
  const rightHand = extractHandFeatures(
    frame.rightHand?.landmarks || null,
    faceLandmarks,
    frame.rightHand?.velocity || null
  );
  const leftHand = extractHandFeatures(
    frame.leftHand?.landmarks || null,
    faceLandmarks,
    frame.leftHand?.velocity || null
  );

  let interHandDistance: number | null = null;
  if (rightHand && leftHand) {
    interHandDistance = distance3D(rightHand.wristPos, leftHand.wristPos);
  }

  let handsDetectedCount = 0;
  if (rightHand) handsDetectedCount++;
  if (leftHand) handsDetectedCount++;

  const partialSnapshot: FrameFeatureSnapshot = {
    timestamp: frame.timestampMs,
    hasSigner: frame.hasSigner,
    rightHand,
    leftHand,
    interHandDistance,
    handsDetectedCount,
    headTiltDeg: frame.head?.roll ?? null,
    headRotationDeg: frame.head?.yaw ?? null,
    eyebrowRaise: frame.face?.eyebrowRaiseDistance ?? null,
    dominantHandKinematics: {
      displacement: { x: 0, y: 0, z: 0 },
      avgVelocity: { x: 0, y: 0, z: 0 },
      avgSpeed: 0,
      maxSpeed: 0,
      verticalOscillations: 0,
      horizontalOscillations: 0,
      isMovingForwardOutward: false,
      isMovingDownward: false,
      isMovingUpward: false,
      isStatic: true,
    },
  };

  const rollingHistory = [...historySnapshots, partialSnapshot].slice(-15);
  partialSnapshot.dominantHandKinematics = computeWindowKinematics(rollingHistory);

  return partialSnapshot;
}
