/**
 * VisionEngineAdapter
 * Clean boundary connecting Codex's real computer-vision engine (Webcam → MediaPipe → Landmarks → VisionFrameState).
 * Uses Codex's ISLenseVisionEngine and CameraController directly.
 */

import {
  VisionFrameState,
  CameraEngineStatus,
  HandState,
  FaceState,
  HeadState,
  PoseState,
  TemporalState,
  Point3D,
  HandOrientation,
  MotionDirection,
} from '../types/state';
import { ISLenseVisionEngine } from '../cv-engine/vision/ISLenseVisionEngine';
import type {
  VisionFrameState as CodexVisionFrame,
  CameraState as CodexCameraState,
  HandState as CodexHandState,
  FaceState as CodexFaceState,
  HeadState as CodexHeadState,
  PoseState as CodexPoseState,
} from '../cv-engine/types/vision';

export type VisionFrameListener = (frame: VisionFrameState) => void;
export type CameraStatusListener = (status: CameraEngineStatus, error?: string) => void;

export interface IVisionEngineAdapter {
  status: CameraEngineStatus;
  initialize(
    videoElement: HTMLVideoElement,
    onFrame: VisionFrameListener,
    onStatusChange: CameraStatusListener
  ): Promise<boolean>;
  start(): Promise<boolean>;
  pause(): void;
  resume(): void;
  stop(): Promise<void>;
  flipCamera(): void;
  isFlipped: boolean;
  subscribe(listener: VisionFrameListener): () => void;
  getCurrentFrame(): VisionFrameState | null;
  dispose(): void;
}

export class BrowserVisionEngineAdapter implements IVisionEngineAdapter {
  private engine: ISLenseVisionEngine | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private frameListeners: Set<VisionFrameListener> = new Set();
  private statusListeners: Set<CameraStatusListener> = new Set();
  private currentStatus: CameraEngineStatus = 'CAMERA_OFF';
  private currentFrameState: VisionFrameState | null = null;
  private isCameraFlipped: boolean = true;

  public get status(): CameraEngineStatus {
    return this.currentStatus;
  }

  public get isFlipped(): boolean {
    return this.isCameraFlipped;
  }

  private setStatus(newStatus: CameraEngineStatus, error?: string): void {
    this.currentStatus = newStatus;
    this.statusListeners.forEach(listener => listener(newStatus, error));
  }

  public async initialize(
    videoElement: HTMLVideoElement,
    onFrame: VisionFrameListener,
    onStatusChange: CameraStatusListener
  ): Promise<boolean> {
    this.videoElement = videoElement;
    this.frameListeners.add(onFrame);
    this.statusListeners.add(onStatusChange);

    try {
      this.setStatus('REQUESTING_PERMISSION');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera device API not supported in this browser.');
      }

      this.setStatus('LOADING_VISION_ENGINE');

      this.engine = new ISLenseVisionEngine(videoElement, {
        onFrame: (rawFrame: CodexVisionFrame) => {
          const mappedFrame = this.mapCodexFrameToState(rawFrame);
          this.currentFrameState = mappedFrame;
          this.frameListeners.forEach(listener => listener(mappedFrame));
        },
        onCameraState: (cameraState: CodexCameraState) => {
          this.handleCodexCameraState(cameraState);
        },
      });

      // Start camera stream & initialize MediaPipe tasks
      await this.engine.startCamera({ facingMode: 'user' });
      this.setStatus('AI_TRACKING_ACTIVE');
      return true;
    } catch (err: unknown) {
      const errorObj = err as Error;
      const isPermissionDenied =
        errorObj.name === 'NotAllowedError' ||
        errorObj.name === 'SecurityError' ||
        errorObj.message?.includes('Permission') ||
        errorObj.message?.includes('denied');
      
      const errorMessage = isPermissionDenied
        ? 'Camera permission was denied. Please allow camera access in browser settings.'
        : errorObj.message || 'Camera or MediaPipe vision engine could not be started.';

      this.setStatus('CAMERA_ERROR', errorMessage);
      return false;
    }
  }

  public async start(): Promise<boolean> {
    if (this.engine) {
      await this.engine.startCamera({ facingMode: 'user' });
      this.setStatus('AI_TRACKING_ACTIVE');
      return true;
    }
    return false;
  }

  public pause(): void {
    if (this.engine) {
      this.engine.pauseCamera();
      this.setStatus('READY');
    }
  }

  public resume(): void {
    if (this.engine) {
      this.engine.resumeCamera().then(() => {
        this.setStatus('AI_TRACKING_ACTIVE');
      }).catch((err) => {
        this.setStatus('CAMERA_ERROR', err.message);
      });
    }
  }

  public async stop(): Promise<void> {
    if (this.engine) {
      this.engine.stopCamera();
      this.engine.dispose();
      this.engine = null;
    }
    this.currentFrameState = null;
    this.setStatus('CAMERA_OFF');
  }

  public dispose(): void {
    this.stop();
    this.frameListeners.clear();
    this.statusListeners.clear();
  }

  public flipCamera(): void {
    this.isCameraFlipped = !this.isCameraFlipped;
  }

  public subscribe(listener: VisionFrameListener): () => void {
    this.frameListeners.add(listener);
    return () => {
      this.frameListeners.delete(listener);
    };
  }

  public getCurrentFrame(): VisionFrameState | null {
    return this.currentFrameState;
  }

  /**
   * Translates Codex camera state into frontend CameraEngineStatus.
   */
  private handleCodexCameraState(state: CodexCameraState): void {
    switch (state.status) {
      case 'idle':
        this.setStatus('CAMERA_OFF');
        break;
      case 'starting':
        this.setStatus('LOADING_VISION_ENGINE');
        break;
      case 'running':
        this.setStatus('AI_TRACKING_ACTIVE');
        break;
      case 'paused':
        this.setStatus('READY');
        break;
      case 'stopped':
        this.setStatus('CAMERA_OFF');
        break;
      case 'error':
        this.setStatus('CAMERA_ERROR', state.error?.message || 'Camera error');
        break;
    }
  }

  /**
   * Maps Codex's VisionFrameState into frontend VisionFrameState.
   * Preserves exact landmark arrays for canvas drawing, converts angles to degrees,
   * and preserves null for uncaptured metrics.
   */
  private mapCodexFrameToState(raw: CodexVisionFrame): VisionFrameState {
    const leftHand = this.mapHand(raw.leftHand, 'LEFT');
    const rightHand = this.mapHand(raw.rightHand, 'RIGHT');
    const face = this.mapFace(raw.face);
    const head = this.mapHead(raw.head);
    const pose = this.mapPose(raw.pose);

    const hasSigner = Boolean(leftHand || rightHand || face || pose);

    const temporal: TemporalState = {
      frameRateFps: raw.metrics.frameRate ? Math.round(raw.metrics.frameRate) : null,
      timestampMs: raw.timestamp,
      frameIndex: raw.temporal.frameCount,
      movementStability: raw.temporal.stability !== null ? Math.round(raw.temporal.stability * 100) : null,
      motionHistory: [],
    };

    return {
      timestampMs: raw.timestamp,
      leftHand,
      rightHand,
      face,
      head,
      pose,
      temporal,
      hasSigner,
      rawImageWidth: 640,
      rawImageHeight: 480,
    };
  }

  private mapHand(hand: CodexHandState | null, handedness: 'LEFT' | 'RIGHT'): HandState | null {
    if (!hand) return null;

    const landmarks: Point3D[] = hand.landmarks.map(l => ({
      x: l.x,
      y: l.y,
      z: l.z,
      visibility: l.visibility,
    }));

    let orientation: HandOrientation = 'PALM';
    if (hand.palmDirection === 'AWAY_FROM_CAMERA') orientation = 'BACK';
    else if (hand.palmDirection === 'SIDEWAYS') orientation = 'SIDE';

    let motionDirection: MotionDirection = 'STATIC';
    if (hand.movementDirection) {
      const { x, y } = hand.movementDirection;
      if (Math.abs(x) > Math.abs(y)) {
        motionDirection = x > 0 ? 'RIGHT' : 'LEFT';
      } else {
        motionDirection = y > 0 ? 'DOWN' : 'UP';
      }
    }

    return {
      detected: true,
      handedness,
      landmarks,
      orientation,
      fingers: {
        thumb: hand.fingers.thumb.extended,
        index: hand.fingers.index.extended,
        middle: hand.fingers.middle.extended,
        ring: hand.fingers.ring.extended,
        pinky: hand.fingers.pinky.extended,
      },
      velocity: hand.velocity !== null ? { x: hand.movement?.x ?? 0, y: hand.movement?.y ?? 0, z: hand.center.z } : null,
      motionDirection,
      stability: hand.visibility ? Math.round(hand.visibility * 100) : null,
      confidence: hand.visibility ? Math.round(hand.visibility * 100) : null,
    };
  }

  private mapFace(face: CodexFaceState | null): FaceState | null {
    if (!face) return null;

    const landmarks: Point3D[] = face.landmarks.map(l => ({
      x: l.x,
      y: l.y,
      z: l.z,
      visibility: l.visibility,
    }));

    const leftRaise = face.eyebrowRaise.left ?? 0;
    const rightRaise = face.eyebrowRaise.right ?? 0;
    const eyebrowRaiseDistance = Math.max(0, Math.max(leftRaise, rightRaise));

    const leftOpen = face.eyeOpenness.left ?? 0;
    const rightOpen = face.eyeOpenness.right ?? 0;
    const eyeAspectRatio = (leftOpen + rightOpen) / 2;

    return {
      detected: true,
      landmarks,
      eyebrowRaiseDistance,
      eyebrowFurrowDistance: null,
      eyeAspectRatio,
      mouthOpenRatio: null,
      faceVisibility: Math.round(face.visibility * 100),
    };
  }

  private mapHead(head: CodexHeadState | null): HeadState | null {
    if (!head) return null;

    // Convert tilt (radians) to degrees (-45° to +45°)
    const roll = head.tiltDeg !== undefined ? Math.round(head.tiltDeg) : Math.round(head.tilt * (180 / Math.PI));
    
    // Head yaw rotation in degrees (-45° to +45°)
    const yaw = head.rotationDeg !== undefined ? Math.round(head.rotationDeg) : Math.round(head.rotation * 45);

    return {
      roll,
      yaw,
      pitch: null,
      isTiltingForward: null,
      isShaking: Math.abs(yaw) > 12,
      isNodding: Math.abs(roll) > 12,
    };
  }

  private mapPose(pose: CodexPoseState | null): PoseState | null {
    if (!pose) return null;

    const landmarks: Point3D[] = pose.landmarks.map(l => ({
      x: l.x,
      y: l.y,
      z: l.z,
      visibility: l.visibility,
    }));

    return {
      detected: true,
      landmarks,
      shoulderAlignment: null,
      upperBodyPosture: 'ALIGNED',
    };
  }
}
