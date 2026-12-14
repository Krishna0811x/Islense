import { ISLenseVisionEngine, type ISLenseVisionOptions } from "../vision/ISLenseVisionEngine";

/** Framework-neutral lifecycle helper. Call cleanup when the owning view is removed. */
export function createISLenseVision(video: HTMLVideoElement, options?: ISLenseVisionOptions): ISLenseVisionEngine {
  return new ISLenseVisionEngine(video, options);
}
