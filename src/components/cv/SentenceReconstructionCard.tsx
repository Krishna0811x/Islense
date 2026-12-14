import React, { useState } from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { AudioSpeaker } from '../common/AudioSpeaker';
import { MessageSquare, ArrowRight, Layers, HelpCircle, Ban, Zap, Check } from 'lucide-react';

export const SentenceReconstructionCard: React.FC = () => {
  const { state } = useRecognition();
  const { reconstruction, nmmSignal } = state;
  const [showMatrix, setShowMatrix] = useState(true);

  const hasGloss = Boolean(reconstruction.rawGloss);
  const hasInterpretation = Boolean(reconstruction.finalTranslation);

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-4 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/30">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Current Interpretation
            </h4>
            <span className="text-[11px] text-[#94A3B8]">
              Raw Gloss + Non-Manual Marker → Natural Spoken Language
            </span>
          </div>
        </div>

        {hasGloss && (
          <button
            onClick={() => setShowMatrix(prev => !prev)}
            className="text-xs font-mono text-[#22D3EE] hover:underline flex items-center gap-1"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showMatrix ? 'Hide Variations' : 'Show Variations'}</span>
          </button>
        )}
      </div>

      {/* Main Translation Display Box */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-[#111827] via-[#111827] to-[#0F172A] border border-[#3B82F6]/30 mb-3.5 relative overflow-hidden shadow-lg">
        {/* Decorative corner tag */}
        <div className="absolute top-0 right-0 px-2.5 py-1 rounded-bl-lg bg-[#3B82F6]/20 border-l border-b border-[#3B82F6]/30 text-[10px] font-mono text-[#22D3EE] font-semibold">
          LIVE INTERPRETATION
        </div>

        {/* Input Pipeline Tags */}
        <div className="flex flex-wrap items-center gap-2 mb-3 font-mono text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F172A] border border-[#1E293B]">
            <span className="text-[#94A3B8]">RAW GLOSS:</span>
            <span className="font-bold text-[#F8FAFC]">
              {hasGloss ? reconstruction.rawGloss : 'Waiting for evidence'}
            </span>
          </div>

          {hasGloss && (
            <>
              <ArrowRight className="w-3.5 h-3.5 text-[#22D3EE]" />

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/40 text-[#22D3EE]">
                <span className="text-[#94A3B8]">NMM CUE:</span>
                <span className="font-bold">
                  {nmmSignal.dominantCue || 'NEUTRAL'} ({nmmSignal.cueConfidence !== null ? `${nmmSignal.cueConfidence}%` : '—'})
                </span>
              </div>
            </>
          )}
        </div>

        {/* Output Natural Sentence */}
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#94A3B8] uppercase">
              Reconstructed English Translation
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {hasInterpretation ? (
                `"${reconstruction.finalTranslation}"`
              ) : (
                <span className="text-[#94A3B8] font-mono text-base font-normal">
                  Waiting for evidence...
                </span>
              )}
            </h3>
          </div>

          {hasInterpretation && reconstruction.finalTranslation && (
            <AudioSpeaker textToSpeak={reconstruction.finalTranslation} />
          )}
        </div>

        {/* Linguistic Explanation */}
        <p className="mt-2.5 text-xs text-[#CBD5E1] border-t border-[#1E293B] pt-2 leading-relaxed">
          <strong className="text-[#22D3EE]">Linguistic Note:</strong>{' '}
          {reconstruction.explanation ||
            'ISLENSE combines manual kinematics with facial action units to reconstruct full grammatical syntax.'}
        </p>
      </div>

      {/* Side-by-side NMM Semantic Matrix Demonstration */}
      {hasGloss && showMatrix && (
        <div className="space-y-2 border-t border-[#1E293B] pt-3">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
            NMM Semantic Variations for: <strong className="text-white">{reconstruction.rawGloss}</strong>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {/* Without NMM */}
            <div
              className={`p-2.5 rounded-xl border transition-all ${
                reconstruction.dominantNmm === 'NEUTRAL'
                  ? 'bg-[#0F172A] border-[#3B82F6] shadow-sm ring-1 ring-[#3B82F6]/30'
                  : 'bg-[#111827]/60 border-[#1E293B] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-[#94A3B8] font-mono text-[10px] mb-1">
                <span>FLAT / WITHOUT NMM</span>
                {reconstruction.dominantNmm === 'NEUTRAL' && <Check className="w-3 h-3 text-[#22D3EE]" />}
              </div>
              <p className="font-medium text-[#CBD5E1]">"{reconstruction.withoutNmm || 'You go school.'}"</p>
            </div>

            {/* With Question */}
            <div
              className={`p-2.5 rounded-xl border transition-all ${
                reconstruction.dominantNmm === 'QUESTION'
                  ? 'bg-[#3B82F6]/10 border-[#3B82F6] shadow-lg ring-1 ring-[#3B82F6]/40'
                  : 'bg-[#111827]/60 border-[#1E293B] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-[#3B82F6] font-mono text-[10px] mb-1 font-bold">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" />
                  WITH QUESTION NMM
                </span>
                {reconstruction.dominantNmm === 'QUESTION' && <Check className="w-3 h-3 text-[#3B82F6]" />}
              </div>
              <p className="font-bold text-white">"{reconstruction.withQuestion || 'Are you going to school?'}"</p>
            </div>

            {/* With Negation */}
            <div
              className={`p-2.5 rounded-xl border transition-all ${
                reconstruction.dominantNmm === 'NEGATION'
                  ? 'bg-[#22D3EE]/10 border-[#22D3EE] shadow-lg ring-1 ring-[#22D3EE]/40'
                  : 'bg-[#111827]/60 border-[#1E293B] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-[#22D3EE] font-mono text-[10px] mb-1 font-bold">
                <span className="flex items-center gap-1">
                  <Ban className="w-3 h-3" />
                  WITH NEGATION NMM
                </span>
                {reconstruction.dominantNmm === 'NEGATION' && <Check className="w-3 h-3 text-[#22D3EE]" />}
              </div>
              <p className="font-bold text-white">"{reconstruction.withNegation || 'You are not going to school.'}"</p>
            </div>

            {/* With Emphasis */}
            <div
              className={`p-2.5 rounded-xl border transition-all ${
                reconstruction.dominantNmm === 'EMPHASIS'
                  ? 'bg-[#10B981]/10 border-[#10B981] shadow-sm ring-1 ring-[#10B981]/40'
                  : 'bg-[#111827]/60 border-[#1E293B] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-[#10B981] font-mono text-[10px] mb-1 font-bold">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  WITH EMPHASIS NMM
                </span>
                {reconstruction.dominantNmm === 'EMPHASIS' && <Check className="w-3 h-3 text-[#10B981]" />}
              </div>
              <p className="font-bold text-white">"{reconstruction.withEmphasis || 'You ARE going to school!'}"</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
