import React, { useState } from 'react';
import { CameraView } from '../components/cv/CameraView';
import { DEMO_CURRICULUM } from '../demo/demoCurriculum';
import { PracticeTarget } from '../types/state';
import { useRecognition } from '../context/RecognitionContext';
import {
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Info,
  ChevronRight,
} from 'lucide-react';

export const PracticePage: React.FC = () => {
  const { state, vocabularyPrediction } = useRecognition();
  const [currentTarget, setCurrentTarget] = useState<PracticeTarget>(DEMO_CURRICULUM[0]);
  const [isDrillActive, setIsDrillActive] = useState<boolean>(false);

  const { fusion, manualSignal } = state;
  const isCameraActive = state.cameraStatus === 'AI_TRACKING_ACTIVE';
  const hasLiveSign = vocabularyPrediction.status === 'RECOGNIZED';
  const matchesTarget = hasLiveSign && vocabularyPrediction.label === currentTarget.targetGloss;

  const handleStartDrill = () => {
    setIsDrillActive(true);
  };

  const handleReset = () => {
    setIsDrillActive(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#22D3EE]">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Practice Studio
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#3B82F6]/20 text-[#22D3EE] font-mono border border-[#3B82F6]/40 font-bold">
                  8-SIGN ISL PROTOTYPE
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
                Practice targeted ISL prototype signs with real-time landmark kinematics and live confidence feedback.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className={`px-3 py-1.5 rounded-lg border font-bold ${
            matchesTarget
              ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/40'
              : isDrillActive
              ? 'bg-[#22D3EE]/20 text-[#22D3EE] border-[#22D3EE]/40 animate-pulse'
              : 'bg-[#111827] text-[#94A3B8] border-[#1E293B]'
          }`}>
            STATUS: {matchesTarget ? 'TARGET SIGN RECOGNIZED' : isDrillActive ? 'EVALUATING LIVE CAMERA' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* Main Split: Camera View & Target Practice Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Live Camera & Real Evaluation Metrics */}
        <div className="lg:col-span-7 space-y-6">
          <CameraView />

          {/* Active Target Banner */}
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#22D3EE]" />
                <div>
                  <span className="text-[10px] font-mono text-[#94A3B8] uppercase block">Selected Target Sign</span>
                  <h3 className="text-xl font-extrabold text-white">"{currentTarget.targetText}"</h3>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2.5 py-1 rounded bg-[#111827] text-[#22D3EE] border border-[#22D3EE]/30 font-bold">
                  GLOSS: {currentTarget.targetGloss}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B]">
                <strong className="text-[#3B82F6] block mb-1 font-mono">Manual Instructions:</strong>
                <p className="text-[#CBD5E1] leading-relaxed">{currentTarget.manualInstructions}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#111827] border border-[#22D3EE]/20">
                <strong className="text-[#22D3EE] block mb-1 font-mono">Facial / Head Grammar:</strong>
                <p className="text-[#CBD5E1] leading-relaxed">{currentTarget.nmmInstructions}</p>
              </div>
            </div>

            {/* Drill Control Buttons */}
            {!isDrillActive ? (
              <button
                onClick={handleStartDrill}
                className="w-full py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Practice Evaluation</span>
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="w-full py-3 rounded-xl bg-[#111827] hover:bg-[#1E293B] text-[#94A3B8] hover:text-white text-xs font-mono border border-[#1E293B] transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Practice Drill</span>
              </button>
            )}
          </div>

          {/* Honest Live Evaluation Status Panel */}
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#22D3EE]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                  EVALUATION STATUS
                </h4>
              </div>
              <span className="text-[10px] font-mono text-[#94A3B8]">
                {isCameraActive ? 'LIVE ENGINE CONNECTED' : 'CAMERA OFF'}
              </span>
            </div>

            {/* Real Live Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
              <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A3B8] block mb-1">Manual Evidence:</span>
                <span className="text-lg font-bold text-[#3B82F6]">
                  {fusion.manualEvidence !== null ? `${fusion.manualEvidence}%` : '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A3B8] block mb-1">NMM Evidence:</span>
                <span className="text-lg font-bold text-[#22D3EE]">
                  {fusion.nmmEvidence !== null ? `${fusion.nmmEvidence}%` : '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A3B8] block mb-1">Stability:</span>
                <span className="text-lg font-bold text-[#F8FAFC]">
                  {manualSignal.stability !== null ? `${manualSignal.stability}%` : '—'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A3B8] block mb-1">Overall Confidence:</span>
                <span className="text-lg font-bold text-[#10B981]">
                  {fusion.overallConfidence !== null ? `${fusion.overallConfidence}%` : '—'}
                </span>
              </div>
            </div>

            {/* Status Message */}
            <div className="p-3 rounded-xl bg-[#0B1120] border border-[#1E293B] text-xs font-mono text-[#94A3B8] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0" />
              <span>
                {!isCameraActive
                  ? 'Live evaluation data will appear after a real recognition session.'
                  : hasLiveSign
                  ? `Recognized sign: ${vocabularyPrediction.label} (${Math.round((vocabularyPrediction.confidence ?? 0) * 100)}% match)`
                  : 'Perform the sign in front of the camera to evaluate live evidence.'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Supported 8 Signs Selector */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
            <span>Supported Prototype Signs ({DEMO_CURRICULUM.length})</span>
            <span>Select target sign</span>
          </div>

          <div className="space-y-2">
            {DEMO_CURRICULUM.map(sign => {
              const isSelected = currentTarget.id === sign.id;
              return (
                <div
                  key={sign.id}
                  onClick={() => {
                    setCurrentTarget(sign);
                    setIsDrillActive(false);
                  }}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#0F172A] border-[#22D3EE] shadow-md ring-1 ring-[#22D3EE]/40 text-white'
                      : 'bg-[#0F172A]/70 border-[#1E293B] hover:border-[#3B82F6]/50 text-[#CBD5E1]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{sign.targetText}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111827] text-[#22D3EE] border border-[#1E293B]">
                        {sign.targetGloss}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8] line-clamp-1">
                      {sign.manualInstructions}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#22D3EE]' : 'text-[#64748B]'}`} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
