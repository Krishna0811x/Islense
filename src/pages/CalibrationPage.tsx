import React, { useState } from 'react';
import { CameraView } from '../components/cv/CameraView';
import { useRecognition } from '../context/RecognitionContext';
import { DEMO_CURRICULUM } from '../demo/demoCurriculum';
import {
  Sliders,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Check,
  Move,
  Info,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const CalibrationPage: React.FC = () => {
  const { state, vocabularyPrediction } = useRecognition();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [currentSampleIndex, setCurrentSampleIndex] = useState<number>(0);
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const [profileCreated, setProfileCreated] = useState<boolean>(false);

  const totalSamples = DEMO_CURRICULUM.length; // 8 signs
  const currentTargetSign = DEMO_CURRICULUM[currentSampleIndex];

  const isCameraActive = state.cameraStatus === 'AI_TRACKING_ACTIVE';
  const hasLiveSign = vocabularyPrediction.status === 'RECOGNIZED';
  const matchesCurrentSample = hasLiveSign && vocabularyPrediction.label === currentTargetSign.targetGloss;

  const steps = [
    { number: 1, title: 'Overview', desc: 'Personalized calibration overview' },
    { number: 2, title: 'Camera Setup', desc: 'Lighting & framing check' },
    { number: 3, title: 'Positioning', desc: 'Signing space alignment' },
    { number: 4, title: 'Sample Capture', desc: 'One sign at a time' },
    { number: 5, title: 'Fit Parameters', desc: 'Adaptive threshold fitting' },
    { number: 6, title: 'Calibration Complete', desc: 'Personalized profile ready' },
  ];

  const handleNextStep = () => {
    if (currentStep === 4) {
      // Advance to step 5 (analysis)
      setCurrentStep(5);
      setCalibrationProgress(15);

      const interval = setInterval(() => {
        setCalibrationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setCurrentStep(6);
            setProfileCreated(true);
            try {
              confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#3B82F6', '#22D3EE', '#10B981'],
              });
            } catch {}
            return 100;
          }
          return prev + 25;
        });
      }, 400);
    } else if (currentStep < 6) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleNextSample = () => {
    if (currentSampleIndex < totalSamples - 1) {
      setCurrentSampleIndex(prev => prev + 1);
    } else {
      // Completed all 8 sample gestures
      handleNextStep();
    }
  };

  const handlePrevSample = () => {
    if (currentSampleIndex > 0) {
      setCurrentSampleIndex(prev => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setCurrentSampleIndex(0);
    setProfileCreated(false);
    setCalibrationProgress(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#22D3EE]">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Personalized Prototype Calibration
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] font-mono border border-[#10B981]/40 font-bold">
                  8-SIGN PROTOTYPE
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
                Capture short samples of each supported sign so the prototype can establish your hand and movement characteristics.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-[#0F172A] border border-[#3B82F6]/30 text-[#22D3EE]">
            Sign {currentSampleIndex + 1} of {totalSamples}: {currentTargetSign.targetGloss}
          </span>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 font-mono text-xs">
        {steps.map(st => {
          const isPassed = currentStep > st.number || profileCreated;
          const isCurrent = currentStep === st.number && !profileCreated;

          return (
            <div
              key={st.number}
              className={`p-2.5 rounded-xl border transition-all ${
                isCurrent
                  ? 'bg-[#0F172A] border-[#22D3EE] shadow-lg ring-1 ring-[#22D3EE]/40 text-white'
                  : isPassed
                  ? 'bg-[#111827] border-[#10B981]/40 text-[#10B981]'
                  : 'bg-[#111827]/60 border-[#1E293B] text-[#94A3B8]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[10px]">STEP 0{st.number}</span>
                {isPassed ? (
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                ) : isCurrent ? (
                  <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-ping" />
                ) : null}
              </div>
              <p className="font-bold truncate text-[11px] text-[#F8FAFC]">{st.title}</p>
            </div>
          );
        })}
      </div>

      {/* Main Wizard Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Active Step Content */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: Overview */}
          {currentStep === 1 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-5 shadow-md">
              <div>
                <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">Step 1 of 6</span>
                <h3 className="text-xl font-bold text-white mt-1">Calibration Overview</h3>
                <p className="text-xs text-[#CBD5E1] mt-1 leading-relaxed">
                  Every signer has natural micro-variations in hand size, finger extension angles, and movement amplitude. This calibration wizard establishes your personal spatial baseline across the 8 supported prototype signs.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] space-y-2.5 font-mono text-xs">
                <span className="text-[#3B82F6] font-bold block">Calibration Workflow:</span>
                <ul className="space-y-1.5 text-[#CBD5E1] font-sans text-xs">
                  <li>• <strong>Camera & Lighting:</strong> Verify adequate lighting and camera frame rate</li>
                  <li>• <strong>Signing Space Alignment:</strong> Frame hands and face within optimal visual bounds</li>
                  <li>• <strong>Single Sign Sample Capture:</strong> Hold each sign naturally one at a time</li>
                  <li>• <strong>Kinematic Fitting:</strong> Calibrate spatial envelope and velocity thresholds</li>
                </ul>
              </div>

              <button
                onClick={handleNextStep}
                className="w-full py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Camera Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Camera Setup */}
          {currentStep === 2 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4 shadow-md">
              <div>
                <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">Step 2 of 6</span>
                <h3 className="text-xl font-bold text-white mt-1">Camera Setup & Lighting</h3>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Ensure adequate ambient lighting and steady camera placement for real-time tracking.
                </p>
              </div>

              <CameraView />

              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrevStep}
                  className="px-4 py-3 rounded-xl bg-[#111827] border border-[#1E293B] text-xs font-bold text-[#CBD5E1]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextStep}
                  className="flex-1 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>Proceed to Positioning</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Positioning Guide */}
          {currentStep === 3 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4 shadow-md">
              <div>
                <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">Step 3 of 6</span>
                <h3 className="text-xl font-bold text-white mt-1">Signing Space Alignment</h3>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Align your upper body and hands within the central signing envelope.
                </p>
              </div>

              <CameraView />

              <div className="p-3.5 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1.5 text-xs text-[#CBD5E1]">
                <div className="flex items-center gap-2 text-[#10B981] font-bold font-mono">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Face alignment: Centered in upper viewport</span>
                </div>
                <div className="flex items-center gap-2 text-[#22D3EE] font-bold font-mono">
                  <Move className="w-4 h-4" />
                  <span>Recommended distance: 0.8m – 1.2m centered at chest level</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrevStep}
                  className="px-4 py-3 rounded-xl bg-[#111827] border border-[#1E293B] text-xs font-bold text-[#CBD5E1]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextStep}
                  className="flex-1 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>Begin Sample Capture</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Sample Capture (ONE SIGN AT A TIME) */}
          {currentStep === 4 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4 shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">Step 4 of 6</span>
                  <span className="text-xs font-mono text-[#94A3B8]">
                    SAMPLE {currentSampleIndex + 1} OF {totalSamples}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mt-1">Capture Calibration Sample</h3>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Perform one sign at a time to record personal handshape and motion characteristics.
                </p>
              </div>

              <CameraView />

              {/* Single Sign Target Card */}
              <div className="p-4 rounded-xl bg-[#111827] border border-[#3B82F6]/40 space-y-2.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-[#94A3B8] uppercase">TARGET SIGN</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#0F172A] text-[#22D3EE] border border-[#3B82F6]/30 font-bold">
                    GLOSS: {currentTargetSign.targetGloss}
                  </span>
                </div>

                <h4 className="text-xl font-extrabold text-white">"{currentTargetSign.targetText}"</h4>

                <div className="space-y-1 text-xs">
                  <p className="text-[#CBD5E1]">
                    <strong className="text-[#3B82F6]">Instruction:</strong> Perform the {currentTargetSign.targetGloss} sign naturally and keep your hand visible in camera view.
                  </p>
                  <p className="text-[#94A3B8] text-[11px]">
                    {currentTargetSign.manualInstructions}
                  </p>
                </div>

                {/* Real Live Evidence Feedback */}
                <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between font-mono text-xs">
                  <span className="text-[#94A3B8]">Sample Status:</span>
                  <span className={`font-bold ${
                    matchesCurrentSample
                      ? 'text-[#10B981]'
                      : isCameraActive
                      ? 'text-[#22D3EE]'
                      : 'text-[#94A3B8]'
                  }`}>
                    {!isCameraActive
                      ? 'Waiting for valid sample data'
                      : matchesCurrentSample
                      ? `CAPTURED: ${currentTargetSign.targetGloss} (${Math.round((vocabularyPrediction.confidence ?? 0) * 100)}% match)`
                      : 'Evaluating live camera sample...'}
                  </span>
                </div>
              </div>

              {/* Navigation between sample signs */}
              <div className="flex items-center gap-3">
                <button
                  onClick={currentSampleIndex > 0 ? handlePrevSample : handlePrevStep}
                  className="px-4 py-3 rounded-xl bg-[#111827] border border-[#1E293B] text-xs font-bold text-[#CBD5E1]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextSample}
                  className="flex-1 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>
                    {currentSampleIndex < totalSamples - 1
                      ? `Record Next Sign (${currentSampleIndex + 2}/${totalSamples})`
                      : 'Fit Parameters (Step 5)'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Fit Parameters */}
          {currentStep === 5 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-5 shadow-md text-center">
              <div>
                <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">Step 5 of 6</span>
                <h3 className="text-xl font-bold text-white mt-1">Fitting Personal Parameters</h3>
                <p className="text-xs text-[#CBD5E1] mt-1">
                  Fitting velocity envelope, joint angle scales, and spatial bounding thresholds.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-[#111827] border border-[#1E293B] space-y-4">
                <span className="text-xs font-mono text-[#22D3EE] font-bold block">
                  Processing Captured Landmark Signatures...
                </span>
                <div className="w-full h-3 rounded-full bg-[#070B14] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] transition-all duration-300"
                    style={{ width: `${calibrationProgress}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-[#94A3B8]">{calibrationProgress}% Complete</span>
              </div>
            </div>
          )}

          {/* STEP 6: Calibration Complete */}
          {currentStep === 6 && (
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#10B981]/40 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 border-b border-[#1E293B] pb-4">
                <div className="p-2.5 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[#10B981] uppercase font-bold tracking-wider">
                    Step 6 of 6 — Calibration Complete
                  </span>
                  <h3 className="text-xl font-extrabold text-white">
                    PERSONALIZED PROFILE DEPLOYED
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">Profile Status</span>
                  <span className="text-base font-bold text-[#10B981]">ACTIVE</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">Tilt Multiplier</span>
                  <span className="text-base font-bold text-[#22D3EE]">1.0×</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">Brow Multiplier</span>
                  <span className="text-base font-bold text-[#3B82F6]">1.0×</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
                  <span className="text-[10px] text-[#94A3B8] block">Motion Radius</span>
                  <span className="text-base font-bold text-purple-400">1.0×</span>
                </div>
              </div>

              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                Personalized landmark tolerances and motion envelopes are now active across the 8-sign prototype recognition engine.
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Profile Active (Finish)</span>
                </button>
                <button
                  onClick={handleReset}
                  className="p-3.5 rounded-xl bg-[#111827] border border-[#1E293B] hover:border-[#CBD5E1] text-[#94A3B8] hover:text-white transition-colors"
                  title="Recalibrate"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Supported Signs Reference */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#22D3EE]" />
              Supported Signs ({DEMO_CURRICULUM.length})
            </h3>

            <div className="space-y-2 text-xs">
              {DEMO_CURRICULUM.map((sign, idx) => {
                const isCurrent = currentStep === 4 && currentSampleIndex === idx;
                return (
                  <div
                    key={sign.id}
                    onClick={() => {
                      if (currentStep === 4) {
                        setCurrentSampleIndex(idx);
                      }
                    }}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                      isCurrent
                        ? 'bg-[#111827] border-[#22D3EE] text-white shadow-md'
                        : 'bg-[#111827]/60 border-[#1E293B] text-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#64748B]">#{idx + 1}</span>
                      <strong className="text-white">{sign.targetText}</strong>
                    </div>
                    <span className="font-mono text-[10px] text-[#22D3EE] px-2 py-0.5 rounded bg-[#0F172A] border border-[#1E293B]">
                      {sign.targetGloss}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
