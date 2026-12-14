import React, { useState } from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { SUPPORTED_ISL_GLOSSES } from '../../vocabulary/types';
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  Trash2,
  RotateCcw,
  Pause,
  Play,
  HelpCircle,
  Layers,
  Terminal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const RecognizedSignPanel: React.FC = () => {
  const {
    state,
    vocabularyPrediction,
    glossBuffer,
    isGlossBufferPaused,
    clearGlossBuffer,
    undoGlossBuffer,
    togglePauseGlossBuffer,
  } = useRecognition();

  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(false);

  const isStable = vocabularyPrediction.status === 'RECOGNIZED';
  const isStabilizing = vocabularyPrediction.status === 'STABILIZING';
  const isUnsupported = vocabularyPrediction.status === 'UNSUPPORTED';
  const isUnavailable = vocabularyPrediction.status === 'UNAVAILABLE';
  const diag = vocabularyPrediction.diagnostics;

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                RECOGNIZED SIGN
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3B82F6]/20 text-[#22D3EE] font-mono border border-[#3B82F6]/30 font-semibold">
                8-Sign Hackathon Target
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Multi-feature spatio-temporal recognition with strict margin rejection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Dev Diagnostics Toggle */}
          <button
            onClick={() => setShowDiagnostics(prev => !prev)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#111827] hover:bg-[#1E293B] text-[11px] font-mono text-[#94A3B8] hover:text-white border border-[#1E293B] transition-colors"
            title="Toggle Developer Diagnostics Panel"
          >
            <Terminal className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span className="hidden sm:inline">Diagnostics</span>
            {showDiagnostics ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {/* Live Confidence Badge */}
          {vocabularyPrediction.confidence !== null && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111827] border border-[#1E293B] font-mono text-xs">
              <span className="text-[#94A3B8]">Confidence:</span>
              <span className="font-bold text-[#10B981]">
                {Math.round(vocabularyPrediction.confidence * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Recognition Indicator Card */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-[#0B1120] to-[#111827] border border-[#1E293B] space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] block">
              Active Prediction
            </span>
            <div className="flex items-center gap-3">
              {isStable && vocabularyPrediction.label ? (
                <>
                  <div className="text-2xl sm:text-3xl font-black text-[#10B981] tracking-wide font-mono flex items-center gap-2">
                    <CheckCircle2 className="w-7 h-7 text-[#10B981]" />
                    <span>{vocabularyPrediction.label}</span>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-md bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 font-mono font-bold tracking-wider">
                    STABLE
                  </span>
                </>
              ) : isStabilizing ? (
                <>
                  <div className="text-xl sm:text-2xl font-bold text-[#F59E0B] tracking-wide font-mono flex items-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#F59E0B]" />
                    <span>STABILIZING SIGN...</span>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded-md bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40 font-mono">
                    CONFIRMING
                  </span>
                </>
              ) : isUnsupported ? (
                <div className="space-y-0.5">
                  <div className="text-base font-bold text-[#94A3B8] font-mono flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[#94A3B8]" />
                    <span>UNKNOWN SIGN</span>
                  </div>
                  <span className="text-[10px] text-[#64748B] font-mono block">
                    Insufficient evidence / ambiguous gesture
                  </span>
                </div>
              ) : isUnavailable ? (
                <div className="text-sm font-mono text-[#EF4444] flex items-center gap-2">
                  <span>VOCABULARY ENGINE UNAVAILABLE</span>
                </div>
              ) : (
                <div className="text-sm font-mono text-[#94A3B8] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                  <span>
                    {state.isTracking ? 'Waiting for hand sign...' : 'Camera standby'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stabilization Progress Bar */}
        {isStabilizing && (
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-[#94A3B8]">
              <span>Temporal Verification</span>
              <span>{Math.round(vocabularyPrediction.stabilizationProgress * 100)}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#1E293B] overflow-hidden">
              <div
                className="h-full bg-[#F59E0B] transition-all duration-100"
                style={{ width: `${vocabularyPrediction.stabilizationProgress * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="text-[11px] text-[#94A3B8] font-mono flex items-center gap-1.5 pt-1">
          <span className="text-[#22D3EE]">●</span>
          <span>{vocabularyPrediction.reason || 'Perform one of the supported target signs in front of the camera.'}</span>
        </div>
      </div>

      {/* Developer Diagnostics View (Toggleable) */}
      {showDiagnostics && diag && (
        <div className="p-3.5 rounded-xl bg-[#070B14] border border-[#22D3EE]/30 space-y-3 font-mono text-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-2 text-[#22D3EE] font-bold">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-4 h-4" />
              <span>CLASSIFIER DIAGNOSTICS & MULTI-FEATURE MATRIX</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] ${
              diag.decision === 'ACCEPTED'
                ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40'
                : diag.decision === 'STABILIZING'
                ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40'
                : 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40'
            }`}>
              STATUS: {diag.decision}
            </span>
          </div>

          {/* Candidate Scores Grid */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-[#94A3B8] uppercase block font-semibold">
              Live Prototype Match Scores:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              {SUPPORTED_ISL_GLOSSES.map(gloss => {
                const score = vocabularyPrediction.rawScores?.[gloss] ?? 0;
                const isTop = diag.bestCandidate === gloss;
                return (
                  <div
                    key={gloss}
                    className={`flex items-center justify-between px-2 py-1.5 rounded-lg border ${
                      isTop
                        ? 'bg-[#10B981]/15 border-[#10B981]/50 text-white font-bold'
                        : 'bg-[#0F172A] border-[#1E293B] text-[#94A3B8]'
                    }`}
                  >
                    <span>{gloss}</span>
                    <span className={score >= 0.65 ? 'text-[#10B981]' : score > 0.3 ? 'text-[#F59E0B]' : 'text-[#64748B]'}>
                      {score.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Decision Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] border-t border-[#1E293B]">
            <div>
              <span className="text-[#94A3B8] block text-[10px]">Best Candidate:</span>
              <strong className="text-white">{diag.bestCandidate || 'NONE'}</strong> ({(diag.bestScore * 100).toFixed(0)}%)
            </div>
            <div>
              <span className="text-[#94A3B8] block text-[10px]">Second Best:</span>
              <strong className="text-white">{diag.secondCandidate || 'NONE'}</strong> ({(diag.secondScore * 100).toFixed(0)}%)
            </div>
            <div>
              <span className="text-[#94A3B8] block text-[10px]">Separation Margin:</span>
              <strong className={diag.meetsMargin ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                +{((diag.margin) * 100).toFixed(0)}%
              </strong> (Req: &ge;8%)
            </div>
            <div>
              <span className="text-[#94A3B8] block text-[10px]">Motion State:</span>
              <strong className="text-[#22D3EE]">{diag.motionState}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Live Gloss Buffer Sequence */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#F8FAFC]">
            <Layers className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span className="font-bold">LIVE GLOSS SEQUENCE:</span>
          </div>

          <div className="flex items-center gap-1">
            {/* Undo */}
            <button
              onClick={undoGlossBuffer}
              disabled={glossBuffer.length === 0}
              className="p-1 rounded-md bg-[#111827] hover:bg-[#1E293B] text-[#94A3B8] hover:text-white disabled:opacity-40 disabled:hover:bg-[#111827] transition-colors"
              title="Undo last gloss"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Clear */}
            <button
              onClick={clearGlossBuffer}
              disabled={glossBuffer.length === 0}
              className="p-1 rounded-md bg-[#111827] hover:bg-[#EF4444]/20 text-[#94A3B8] hover:text-[#EF4444] disabled:opacity-40 transition-colors"
              title="Clear all glosses"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            {/* Pause/Resume Buffer */}
            <button
              onClick={togglePauseGlossBuffer}
              className={`p-1 rounded-md text-xs font-mono transition-colors ${
                isGlossBufferPaused
                  ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40'
                  : 'bg-[#111827] text-[#94A3B8] hover:text-white'
              }`}
              title={isGlossBufferPaused ? 'Resume gloss accumulation' : 'Pause gloss accumulation'}
            >
              {isGlossBufferPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Tokens Container */}
        <div className="min-h-[44px] p-2.5 rounded-xl bg-[#0B1120] border border-[#1E293B] flex flex-wrap items-center gap-2">
          {glossBuffer.length > 0 ? (
            glossBuffer.map((gloss, idx) => (
              <span
                key={`${gloss}-${idx}`}
                className="px-2.5 py-1 rounded-lg bg-[#3B82F6]/20 border border-[#3B82F6]/50 text-white font-mono font-bold text-xs shadow-sm flex items-center gap-1"
              >
                <span>{gloss}</span>
              </span>
            ))
          ) : (
            <span className="text-xs text-[#94A3B8] font-mono italic">
              No signs in sequence yet. Perform a sign to accumulate.
            </span>
          )}
        </div>
      </div>

      {/* Supported Vocabulary Reference Chips */}
      <div className="space-y-1.5 border-t border-[#1E293B] pt-3">
        <span className="text-[10px] font-mono uppercase text-[#94A3B8] block">
          Target ISL Signs (8 Core):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SUPPORTED_ISL_GLOSSES.map(gloss => {
            const isCurrentlyActive = vocabularyPrediction.label === gloss;
            return (
              <span
                key={gloss}
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition-colors ${
                  isCurrentlyActive
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981] font-bold ring-1 ring-[#10B981]/40'
                    : 'bg-[#111827] border-[#1E293B] text-[#94A3B8]'
                }`}
              >
                {gloss}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
