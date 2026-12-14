import React from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { ShieldAlert, RefreshCw, Move } from 'lucide-react';

export const LowConfidenceModal: React.FC = () => {
  const { state, loadDemoScenario } = useRecognition();
  const isLowConfidence =
    state.confidence.isLowConfidence ||
    (state.fusion.overallConfidence !== null && state.fusion.overallConfidence < 70);

  if (!isLowConfidence) return null;

  return (
    <div className="p-4 rounded-2xl bg-[#EF4444]/10 border-2 border-[#EF4444]/40 text-[#F8FAFC] shadow-xl animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 rounded-xl bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 mt-0.5 shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-sm font-bold text-[#EF4444] font-mono uppercase tracking-wider flex items-center gap-2">
              <span>Low Confidence Warning</span>
              {state.fusion.overallConfidence !== null && (
                <span className="text-xs text-white">({state.fusion.overallConfidence}%)</span>
              )}
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 font-semibold">
              OUTPUT SUPPRESSED
            </span>
          </div>

          <p className="text-sm font-semibold text-white">
            "Not enough evidence to interpret this sign reliably."
          </p>

          <p className="text-xs text-[#CBD5E1] leading-relaxed">
            <strong className="text-white">Safety Guardrail:</strong> ISLENSE avoids blindly guessing when visual signals (hand occlusion, camera boundary, or ambiguous facial grammar) lack sufficient evidence.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => {
                if (state.isDemoMode) {
                  loadDemoScenario('QUESTION');
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-red-600 text-white text-xs font-bold transition-all shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Repeat Sign
            </button>
            <button
              onClick={() => {
                if (state.isDemoMode) {
                  loadDemoScenario('QUESTION');
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1E293B] hover:border-[#CBD5E1] text-[#CBD5E1] hover:text-white text-xs font-medium transition-all"
            >
              <Move className="w-3.5 h-3.5" />
              Improve Position
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
