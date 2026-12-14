export type Landmark = Readonly<{ x: number; y: number; z: number; visibility?: number }>;
export type Vec2 = Readonly<{ x: number; y: number }>;
export type Vec3 = Readonly<{ x: number; y: number; z: number }>;
export type HandClassification = "OPEN_PALM" | "CLOSED_FIST" | "POINT" | "PARTIAL" | "UNKNOWN";
export type PalmDirection = "TOWARD_CAMERA" | "AWAY_FROM_CAMERA" | "SIDEWAYS";

export interface FingerState { extended: boolean; extension: number; }
export interface HandState {
  side: "left" | "right";
  visibility: number;
  landmarks: readonly Landmark[];
  center: Vec3;
  fingers: { thumb: FingerState; index: FingerState; middle: FingerState; ring: FingerState; pinky: FingerState };
  orientation: Vec3;
  palmDirection: PalmDirection;
  classification: HandClassification;
  movement: Vec2 | null;
  velocity: number | null;
  movementDirection: Vec2 | null;
}

export interface FaceState {
  visibility: number;
  landmarks: readonly Landmark[];
  center: Vec3;
  eyebrowPosition: { left: number; right: number };
  eyebrowRaise: { left: number | null; right: number | null };
  eyeOpenness: { left: number; right: number };
}

export interface HeadState {
  tilt: number;           // In radians
  tiltDeg: number;        // In degrees (-45° to +45°)
  rotation: number;       // Normalized horizontal ratio (-1 to +1)
  rotationDeg: number;    // In degrees (-45° to +45°)
  movement: Vec2 | null;
  velocity: number | null;
}

export interface PoseState { visibility: number; landmarks: readonly Landmark[]; worldLandmarks: readonly Landmark[] | null; center: Vec3; }
export interface TemporalState { frameCount: number; movementConsistency: number | null; stability: number | null; temporalPersistence: number; }
export interface VisionMetrics { frameRate: number | null; inferenceMs: number; handCount: number; faceCount: number; poseCount: number; }

export interface VisionFrameState {
  timestamp: number;
  leftHand: HandState | null;
  rightHand: HandState | null;
  face: FaceState | null;
  head: HeadState | null;
  pose: PoseState | null;
  temporal: TemporalState;
  metrics: VisionMetrics;
}

export type CameraStatus = "idle" | "starting" | "running" | "paused" | "stopped" | "error";
export interface CameraState { status: CameraStatus; deviceId: string | null; stream: MediaStream | null; error: CameraError | null; }
export class CameraError extends Error {
  constructor(public readonly code: "PERMISSION_DENIED" | "NO_CAMERA" | "CAMERA_UNAVAILABLE" | "UNSUPPORTED", message: string, public readonly cause?: unknown) { super(message); this.name = "CameraError"; }
}
