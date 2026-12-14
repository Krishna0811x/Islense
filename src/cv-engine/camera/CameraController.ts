import { CameraError, type CameraState } from "../types/vision";

export interface StartCameraOptions { deviceId?: string; facingMode?: "user" | "environment"; width?: number; height?: number; frameRate?: number; }
export class CameraController {
  private stream: MediaStream | null = null;
  private state: CameraState = { status: "idle", deviceId: null, stream: null, error: null };
  constructor(private readonly video: HTMLVideoElement, private readonly onState?: (state: CameraState) => void) {}
  get currentState(): CameraState { return this.state; }
  async startCamera(options: StartCameraOptions = {}): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) throw this.fail(new CameraError("UNSUPPORTED", "This browser does not support camera access."));
    this.stopCamera(); this.setState({ status: "starting", deviceId: options.deviceId ?? null, stream: null, error: null });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: options.deviceId ? { exact: options.deviceId } : undefined, facingMode: options.facingMode, width: options.width, height: options.height, frameRate: options.frameRate }, audio: false });
      this.stream = stream; this.video.srcObject = stream; this.video.playsInline = true; this.video.muted = true; await this.video.play();
      const deviceId = stream.getVideoTracks()[0]?.getSettings().deviceId ?? options.deviceId ?? null;
      this.setState({ status: "running", deviceId, stream, error: null }); return stream;
    } catch (error) { throw this.fail(this.toCameraError(error)); }
  }
  stopCamera(): void { this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null; this.video.pause(); this.video.srcObject = null; this.setState({ status: "stopped", deviceId: null, stream: null, error: null }); }
  pauseCamera(): void { if (!this.stream) return; this.stream.getVideoTracks().forEach((track) => { track.enabled = false; }); this.video.pause(); this.setState({ ...this.state, status: "paused" }); }
  async resumeCamera(): Promise<void> { if (!this.stream) throw this.fail(new CameraError("CAMERA_UNAVAILABLE", "No active camera stream to resume.")); this.stream.getVideoTracks().forEach((track) => { track.enabled = true; }); await this.video.play(); this.setState({ ...this.state, status: "running" }); }
  async switchCamera(deviceId: string): Promise<MediaStream> { return this.startCamera({ deviceId }); }
  private setState(state: CameraState): void { this.state = state; this.onState?.(state); }
  private fail(error: CameraError): CameraError { this.setState({ status: "error", deviceId: null, stream: null, error }); return error; }
  private toCameraError(error: unknown): CameraError { const name = error instanceof DOMException ? error.name : ""; if (name === "NotAllowedError" || name === "SecurityError") return new CameraError("PERMISSION_DENIED", "Camera permission was denied.", error); if (name === "NotFoundError" || name === "OverconstrainedError") return new CameraError("NO_CAMERA", "No requested camera is available.", error); return new CameraError("CAMERA_UNAVAILABLE", "The camera could not be started.", error); }
}
