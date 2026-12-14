import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker,
  type FaceLandmarkerResult,
  type HandLandmarkerResult,
  type PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";
import { CameraController, type StartCameraOptions } from "../camera/CameraController";
import type {
  CameraState,
  FaceState,
  HandState,
  HeadState,
  Landmark,
  PoseState,
  TemporalState,
  VisionFrameState,
} from "../types/vision";
import { extractFace, extractHand, extractHead, extractPose } from "./featureExtraction";

const DEFAULT_MODELS = {
  hand: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
  face: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
  pose: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task",
};
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm";

interface FrameRecord {
  timestamp: number;
  point: { x: number; y: number } | null;
  velocity: number | null;
}

export interface ISLenseVisionOptions {
  models?: Partial<typeof DEFAULT_MODELS>;
  wasmRoot?: string;
  maxHistoryFrames?: number;
  onFrame?: (state: VisionFrameState) => void;
  onCameraState?: (state: CameraState) => void;
}

export class ISLenseVisionEngine {
  private handLandmarker: HandLandmarker | null = null;
  private faceLandmarker: FaceLandmarker | null = null;
  private poseLandmarker: PoseLandmarker | null = null;
  private camera: CameraController;
  private running = false;
  private frameRequest: number | null = null;
  private lastTimestamp: number | null = null;
  private lastState: VisionFrameState | null = null;
  private history: FrameRecord[] = [];

  constructor(
    public readonly video: HTMLVideoElement,
    private readonly options: ISLenseVisionOptions = {}
  ) {
    this.camera = new CameraController(video, options.onCameraState);
  }

  async initialize(): Promise<void> {
    if (this.handLandmarker) return;
    const models = { ...DEFAULT_MODELS, ...this.options.models };
    const fileset = await FilesetResolver.forVisionTasks(this.options.wasmRoot ?? WASM);
    [this.handLandmarker, this.faceLandmarker, this.poseLandmarker] = await Promise.all([
      HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: models.hand },
        runningMode: "VIDEO",
        numHands: 2,
      }),
      FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: models.face },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      }),
      PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: models.pose },
        runningMode: "VIDEO",
        numPoses: 1,
      }),
    ]);
  }

  async startCamera(cameraOptions?: StartCameraOptions): Promise<void> {
    await this.initialize();
    await this.camera.startCamera(cameraOptions);
    this.startFrameLoop();
  }

  stopCamera(): void {
    this.stopFrameLoop();
    this.camera.stopCamera();
    this.resetTracking();
  }

  pauseCamera(): void {
    this.stopFrameLoop();
    this.camera.pauseCamera();
  }

  async resumeCamera(): Promise<void> {
    await this.camera.resumeCamera();
    this.startFrameLoop();
  }

  async switchCamera(deviceId: string): Promise<void> {
    this.stopFrameLoop();
    await this.camera.switchCamera(deviceId);
    this.startFrameLoop();
  }

  dispose(): void {
    this.stopCamera();
    this.handLandmarker?.close();
    this.faceLandmarker?.close();
    this.poseLandmarker?.close();
    this.handLandmarker = null;
    this.faceLandmarker = null;
    this.poseLandmarker = null;
  }

  get cameraState(): CameraState {
    return this.camera.currentState;
  }

  private startFrameLoop(): void {
    if (this.running) return;
    this.running = true;
    this.scheduleNextFrame();
  }

  private stopFrameLoop(): void {
    this.running = false;
    if (this.frameRequest !== null) {
      if ("cancelVideoFrameCallback" in this.video) {
        (
          this.video as HTMLVideoElement & {
            cancelVideoFrameCallback(id: number): void;
          }
        ).cancelVideoFrameCallback(this.frameRequest);
      } else {
        cancelAnimationFrame(this.frameRequest);
      }
      this.frameRequest = null;
    }
  }

  private scheduleNextFrame(): void {
    if (!this.running) return;
    if ("requestVideoFrameCallback" in this.video) {
      this.frameRequest = (
        this.video as HTMLVideoElement & {
          requestVideoFrameCallback(
            callback: (now: number, metadata: VideoFrameCallbackMetadata) => void
          ): number;
        }
      ).requestVideoFrameCallback((now, metadata) => {
        this.processFrame(metadata.mediaTime * 1000 || now);
        this.scheduleNextFrame();
      });
    } else {
      this.frameRequest = requestAnimationFrame((now) => {
        if (this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          this.processFrame(this.video.currentTime * 1000 || now);
        }
        this.scheduleNextFrame();
      });
    }
  }

  private processFrame(timestamp: number): void {
    if (
      !this.handLandmarker ||
      !this.faceLandmarker ||
      !this.poseLandmarker ||
      timestamp <= (this.lastTimestamp ?? -1)
    ) {
      return;
    }
    const began = performance.now();
    const hands = this.handLandmarker.detectForVideo(this.video, timestamp);
    const faces = this.faceLandmarker.detectForVideo(this.video, timestamp);
    const poses = this.poseLandmarker.detectForVideo(this.video, timestamp);
    const state = this.buildState(
      timestamp,
      hands,
      faces,
      poses,
      performance.now() - began
    );
    this.lastState = state;
    this.lastTimestamp = timestamp;
    this.options.onFrame?.(state);
  }

  private buildState(
    timestamp: number,
    hands: HandLandmarkerResult,
    faces: FaceLandmarkerResult,
    poses: PoseLandmarkerResult,
    inferenceMs: number
  ): VisionFrameState {
    const prior = this.lastState;
    let leftHand: HandState | null = null;
    let rightHand: HandState | null = null;

    for (let index = 0; index < hands.landmarks.length; index += 1) {
      const points = hands.landmarks[index];
      const category = hands.handedness[index]?.[0];
      if (!category) continue;
      const side = category.categoryName.toLowerCase() as "left" | "right";
      const hand = extractHand(
        side,
        points as Landmark[],
        category.score,
        side === "left" ? prior?.leftHand ?? null : prior?.rightHand ?? null,
        timestamp,
        this.lastTimestamp
      );
      if (side === "left") leftHand = hand;
      else rightHand = hand;
    }

    const face: FaceState | null = faces.faceLandmarks[0]
      ? extractFace(faces.faceLandmarks[0] as Landmark[], prior?.face ?? null)
      : null;

    const head: HeadState | null = face
      ? extractHead(
          face,
          prior?.head ?? null,
          prior?.face?.center ?? null,
          timestamp,
          this.lastTimestamp
        )
      : null;

    const pose: PoseState | null = poses.landmarks[0]
      ? extractPose(
          poses.landmarks[0] as Landmark[],
          (poses.worldLandmarks[0] as Landmark[] | undefined) ?? null
        )
      : null;

    const point =
      (leftHand ?? rightHand)?.center ?? face?.center ?? pose?.center ?? null;
    const velocity =
      (leftHand ?? rightHand)?.velocity ?? head?.velocity ?? null;
    this.history.push({ timestamp, point, velocity });
    if (this.history.length > (this.options.maxHistoryFrames ?? 30)) {
      this.history.shift();
    }

    const temporal = this.temporal();
    const previousTime =
      this.history.length > 1
        ? this.history[this.history.length - 2].timestamp
        : null;

    return {
      timestamp,
      leftHand,
      rightHand,
      face,
      head,
      pose,
      temporal,
      metrics: {
        frameRate:
          previousTime === null
            ? null
            : 1000 / Math.max(timestamp - previousTime, 0.0001),
        inferenceMs,
        handCount: hands.landmarks.length,
        faceCount: faces.faceLandmarks.length,
        poseCount: poses.landmarks.length,
      },
    };
  }

  private temporal(): TemporalState {
    const usable = this.history.filter((frame) => frame.velocity !== null);
    if (usable.length < 2) {
      return {
        frameCount: this.history.length,
        movementConsistency: null,
        stability: null,
        temporalPersistence: this.history.length
          ? usable.length / this.history.length
          : 0,
      };
    }
    const speeds = usable.map((frame) => frame.velocity as number);
    const average = speeds.reduce((a, v) => a + v, 0) / speeds.length;
    const deviation = Math.sqrt(
      speeds.reduce((a, v) => a + (v - average) ** 2, 0) / speeds.length
    );
    return {
      frameCount: this.history.length,
      movementConsistency: 1 / (1 + deviation),
      stability: 1 / (1 + average),
      temporalPersistence: usable.length / this.history.length,
    };
  }

  private resetTracking(): void {
    this.lastTimestamp = null;
    this.lastState = null;
    this.history = [];
  }
}
