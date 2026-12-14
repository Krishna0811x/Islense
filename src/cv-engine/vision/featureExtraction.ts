import type { FaceState, FingerState, HandClassification, HandState, HeadState, Landmark, PalmDirection, PoseState, Vec3 } from "../types/vision";
import { clamp01, cross, direction2, distance2, distance3, midpoint, normalize, subtract } from "./geometry";

const FINGER_INDICES = { thumb: [1, 2, 3, 4], index: [5, 6, 7, 8], middle: [9, 10, 11, 12], ring: [13, 14, 15, 16], pinky: [17, 18, 19, 20] } as const;
const mean = (values: readonly number[]): number => values.reduce((a, v) => a + v, 0) / values.length;

function finger(landmarks: readonly Landmark[], indices: readonly number[]): FingerState {
  const [base, joint, , tip] = indices.map((index) => landmarks[index]);
  const extension = clamp01((distance3(landmarks[0], tip) - distance3(landmarks[0], joint)) / Math.max(distance3(base, tip), 0.0001) + 0.5);
  return { extended: extension > 0.58, extension };
}

function classify(fingers: HandState["fingers"]): HandClassification {
  const values = Object.values(fingers);
  const extended = values.filter((value) => value.extended).length;
  if (extended === 5) return "OPEN_PALM";
  if (extended === 0) return "CLOSED_FIST";
  if (fingers.index.extended && !fingers.middle.extended && !fingers.ring.extended && !fingers.pinky.extended) return "POINT";
  return extended > 0 ? "PARTIAL" : "UNKNOWN";
}

export function extractHand(side: "left" | "right", landmarks: readonly Landmark[], visibility: number, previous: HandState | null, timestamp: number, previousTimestamp: number | null): HandState {
  const fingers = Object.fromEntries(Object.entries(FINGER_INDICES).map(([name, indices]) => [name, finger(landmarks, indices)])) as HandState["fingers"];
  const center = midpoint([landmarks[0], landmarks[5], landmarks[9], landmarks[13], landmarks[17]]);
  const normal = normalize(cross(subtract(landmarks[5], landmarks[0]), subtract(landmarks[17], landmarks[0])));
  const palmDirection: PalmDirection = Math.abs(normal.z) < 0.35 ? "SIDEWAYS" : normal.z < 0 ? "TOWARD_CAMERA" : "AWAY_FROM_CAMERA";
  const elapsed = previousTimestamp === null ? null : Math.max((timestamp - previousTimestamp) / 1000, 0.0001);
  const movement = previous ? { x: center.x - previous.center.x, y: center.y - previous.center.y } : null;
  const velocity = movement && elapsed ? Math.hypot(movement.x, movement.y) / elapsed : null;
  return { side, visibility, landmarks, center, fingers, orientation: normal, palmDirection, classification: classify(fingers), movement, velocity, movementDirection: previous ? direction2(previous.center, center) : null };
}

const LEFT_BROW = [70, 63, 105, 66, 107], RIGHT_BROW = [336, 296, 334, 293, 300];
const LEFT_EYE_TOP = 159, LEFT_EYE_BOTTOM = 145, LEFT_EYE_OUTER = 33, LEFT_EYE_INNER = 133;
const RIGHT_EYE_TOP = 386, RIGHT_EYE_BOTTOM = 374, RIGHT_EYE_OUTER = 263, RIGHT_EYE_INNER = 362;

export function extractFace(landmarks: readonly Landmark[], previous: FaceState | null): FaceState {
  const center = midpoint(landmarks);
  const leftWidth = distance2(landmarks[LEFT_EYE_OUTER], landmarks[LEFT_EYE_INNER]);
  const rightWidth = distance2(landmarks[RIGHT_EYE_OUTER], landmarks[RIGHT_EYE_INNER]);
  const leftBrow = mean(LEFT_BROW.map((i) => landmarks[i].y));
  const rightBrow = mean(RIGHT_BROW.map((i) => landmarks[i].y));
  const brow = { left: leftBrow, right: rightBrow };
  return {
    visibility: 1,
    landmarks,
    center,
    eyebrowPosition: brow,
    eyebrowRaise: {
      left: previous ? previous.eyebrowPosition.left - leftBrow : null,
      right: previous ? previous.eyebrowPosition.right - rightBrow : null
    },
    eyeOpenness: {
      left: distance2(landmarks[LEFT_EYE_TOP], landmarks[LEFT_EYE_BOTTOM]) / Math.max(leftWidth, 0.0001),
      right: distance2(landmarks[RIGHT_EYE_TOP], landmarks[RIGHT_EYE_BOTTOM]) / Math.max(rightWidth, 0.0001)
    }
  };
}

export function extractHead(face: FaceState, previous: HeadState | null, previousCenter: Vec3 | null, timestamp: number, previousTimestamp: number | null): HeadState {
  const leftEye = midpoint([face.landmarks[33], face.landmarks[133]]);
  const rightEye = midpoint([face.landmarks[263], face.landmarks[362]]);
  const nose = face.landmarks[1];
  
  // Tilt (Roll) in radians and converted to degrees
  const tilt = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
  const tiltDeg = tilt * (180 / Math.PI);
  
  // Rotation (Yaw): Calculate physical geometric yaw angle in degrees
  const eyeMid = midpoint([leftEye, rightEye]);
  const eyeDistance = distance2(leftEye, rightEye);
  const rotationRatio = (nose.x - eyeMid.x) / Math.max(eyeDistance / 2, 0.0001);
  const clampedRatio = Math.max(-1, Math.min(1, rotationRatio));
  const rotationDeg = Math.asin(clampedRatio) * (180 / Math.PI);

  const movement = previousCenter ? { x: face.center.x - previousCenter.x, y: face.center.y - previousCenter.y } : null;
  const elapsed = previousTimestamp === null ? null : Math.max((timestamp - previousTimestamp) / 1000, 0.0001);
  
  return {
    tilt,
    tiltDeg,
    rotation: rotationRatio,
    rotationDeg,
    movement,
    velocity: movement && elapsed ? Math.hypot(movement.x, movement.y) / elapsed : null
  };
}

export function extractPose(landmarks: readonly Landmark[], worldLandmarks: readonly Landmark[] | null): PoseState {
  const center = midpoint(landmarks);
  const visibility = mean(landmarks.map((landmark) => landmark.visibility ?? 1));
  return { visibility, landmarks, worldLandmarks, center };
}
