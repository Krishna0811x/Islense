import React from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { useApp } from '../../context/AppContext';
import {
  Camera,
  VideoOff,
  Sparkles,
  RefreshCw,
  Eye,
  Hand,
  Compass,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

export const CameraView: React.FC = () => {
  const {
    state,
    videoRef,
    canvasRef,
    startCamera,
    stopCamera,
    toggleFlipCamera,
  } = useRecognition();

  const { showFramingGuide } = useApp();

  const isTracking = state.isTracking;
  const isCameraActive =
    state.cameraStatus === 'AI_TRACKING_ACTIVE' ||
    state.cameraStatus === 'NO_SIGNER_DETECTED';
  const isLoading =
    state.cameraStatus === 'REQUESTING_PERMISSION' ||
    state.cameraStatus === 'LOADING_VISION_ENGINE';
  const isError = state.cameraStatus === 'CAMERA_ERROR';

  return (
    <div className="relative rounded-2xl bg-[#0F172A] border border-[#1E293B] overflow-hidden shadow-xl">
      {/* Top HUD Status Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0B1120] border-b border-[#1E293B] font-mono text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              state.isDemoMode
                ? 'bg-[#22D3EE] animate-pulse'
                : isCameraActive
                ? 'bg-[#10B981] animate-ping'
                : isLoading
                ? 'bg-[#F59E0B] animate-pulse'
                : isError
                ? 'bg-[#EF4444]'
                : 'bg-[#94A3B8]'
            }`}
          />
          <span className="text-[#F8FAFC] font-bold">
            {state.isDemoMode
              ? 'DEMO MODE (SYNTHETIC BENCHMARK)'
              : state.cameraStatus === 'REQUESTING_PERMISSION'
              ? 'REQUESTING CAMERA PERMISSION...'
              : state.cameraStatus === 'LOADING_VISION_ENGINE'
              ? 'LOADING VISION ENGINE & MEDIAPIPE...'
              : state.cameraStatus === 'AI_TRACKING_ACTIVE'
              ? 'VISION ENGINE ACTIVE (TRACKING)'
              : state.cameraStatus === 'NO_SIGNER_DETECTED'
              ? 'NO SIGNER DETECTED'
              : state.cameraStatus === 'CAMERA_ERROR'
              ? 'CAMERA ERROR'
              : 'CAMERA STANDBY'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Camera Flip */}
          {isCameraActive && !state.isDemoMode && (
            <button
              onClick={toggleFlipCamera}
              className="p-1 rounded-md bg-[#111827] hover:bg-[#1E293B] text-[#94A3B8] hover:text-white transition-colors"
              title="Flip Camera"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Start/Stop Camera Toggle */}
          {!state.isDemoMode && (
            <button
              onClick={isCameraActive || isLoading ? stopCamera : startCamera}
              disabled={isLoading}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-all text-xs ${
                isCameraActive
                  ? 'bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-[#EF4444] border border-[#EF4444]/40'
                  : isLoading
                  ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40 cursor-wait'
                  : 'bg-[#3B82F6] hover:bg-blue-600 text-white'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Starting...</span>
                </>
              ) : isCameraActive ? (
                <>
                  <VideoOff className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  <span>Start Camera</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Viewport Container */}
      <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-[#070B14] flex items-center justify-center overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

        {/* 1. HTML5 Video Element for real camera stream */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 ${
            state.isDemoMode || (!isCameraActive && !isLoading) ? 'hidden' : 'block'
          }`}
        />

        {/* 2. HTML5 Canvas HUD for landmarks & vectors */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
        />

        {/* 3. Framing Guide Overlay */}
        {showFramingGuide && (
          <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-between p-6">
            <div className="w-36 h-44 rounded-full border-2 border-dashed border-[#22D3EE]/50 flex items-center justify-center">
              <span className="text-[10px] font-mono text-[#22D3EE]/80 uppercase tracking-widest">
                Face & Eyes
              </span>
            </div>
            <div className="w-72 h-36 rounded-2xl border-2 border-dashed border-[#3B82F6]/50 flex items-center justify-center">
              <span className="text-[10px] font-mono text-[#3B82F6]/80 uppercase tracking-widest">
                Signing Space (Hands)
              </span>
            </div>
          </div>
        )}

        {/* 4. Demo Mode Watermark */}
        {state.isDemoMode && (
          <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A]/90 border border-[#22D3EE]/50 text-[#22D3EE] font-mono text-xs shadow-lg">
            <Sparkles className="w-4 h-4 text-[#22D3EE]" />
            <span className="font-bold">DEMO MODE ACTIVE</span>
          </div>
        )}

        {/* 5. Loading State View (MediaPipe / WASM / Camera Ingestion) */}
        {!state.isDemoMode && isLoading && (
          <div className="relative z-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#0F172A] border border-[#3B82F6]/40 flex items-center justify-center text-[#22D3EE] shadow-lg">
              <Loader2 className="w-7 h-7 animate-spin text-[#22D3EE]" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">
                {state.cameraStatus === 'REQUESTING_PERMISSION'
                  ? 'Requesting Camera Access'
                  : 'Initializing MediaPipe Tasks'}
              </h4>
              <p className="text-xs text-[#94A3B8] max-w-sm">
                {state.cameraStatus === 'REQUESTING_PERMISSION'
                  ? 'Please grant camera access in your browser prompt.'
                  : 'Downloading official MediaPipe Hand, Face & Pose WebAssembly models.'}
              </p>
            </div>
          </div>
        )}

        {/* 6. Camera Error State */}
        {!state.isDemoMode && isError && (
          <div className="relative z-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center text-[#EF4444] shadow-lg">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md">
              <h4 className="text-base font-bold text-white">Camera Initialization Failed</h4>
              <p className="text-xs text-[#EF4444] font-mono">
                {state.errorMessage || 'Camera access was denied or device is unavailable.'}
              </p>
            </div>
            <button
              onClick={startCamera}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Camera</span>
            </button>
          </div>
        )}

        {/* 7. Camera Off / Standby State View */}
        {!state.isDemoMode && !isCameraActive && !isLoading && !isError && (
          <div className="relative z-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#0F172A] border border-[#1E293B] flex items-center justify-center text-[#94A3B8] shadow-lg">
              <VideoOff className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">Camera Standby</h4>
              <p className="text-xs text-[#94A3B8] max-w-sm">
                Click "Start Camera" to initialize real-time camera tracking, or select a Demo Scenario above for deterministic benchmarks.
              </p>
            </div>

            <button
              onClick={startCamera}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Enable Camera Stream</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Live Evidence HUD Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#0B1120] border-t border-[#1E293B] font-mono text-xs">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <Hand className="w-4 h-4 text-[#3B82F6]" />
          <div>
            <span className="text-[10px] text-[#94A3B8] block">Manual Signal</span>
            <span className="font-bold text-white">
              {state.manualSignal.gestureState || (state.manualSignal.handsDetected !== 'NONE' ? state.manualSignal.handsDetected : '—')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <Eye className="w-4 h-4 text-[#22D3EE]" />
          <div>
            <span className="text-[10px] text-[#94A3B8] block">NMM Cue</span>
            <span className="font-bold text-[#22D3EE]">
              {state.nmmSignal.dominantCue || '—'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <Compass className="w-4 h-4 text-[#10B981]" />
          <div>
            <span className="text-[10px] text-[#94A3B8] block">Head Roll Tilt</span>
            <span className="font-bold text-white">
              {state.nmmSignal.headTilt !== null
                ? `${state.nmmSignal.headTilt > 0 ? '+' : ''}${state.nmmSignal.headTilt}°`
                : '—'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0F172A] border border-[#1E293B]">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <div>
            <span className="text-[10px] text-[#94A3B8] block">Fusion Confidence</span>
            <span className="font-bold text-[#10B981]">
              {state.fusion.overallConfidence !== null
                ? `${state.fusion.overallConfidence}%`
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
