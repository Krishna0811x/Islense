import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEMO_CURRICULUM } from '../demo/demoCurriculum';
import { PracticeTarget } from '../types/state';
import {
  GraduationCap,
  ArrowRight,
  BookOpen,
  Eye,
  Hand,
  Info,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const LearnPage: React.FC = () => {
  const { setActiveTab } = useApp();
  const [selectedLesson, setSelectedLesson] = useState<PracticeTarget | null>(DEMO_CURRICULUM[0]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#22D3EE]">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Learn ISL Prototype
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] font-mono border border-[#10B981]/40 font-bold">
                  8-SIGN ISL PROTOTYPE
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
                Targeted reference guide for the 8 supported prototype signs combining manual handshapes with non-manual facial grammar.
              </p>
            </div>
          </div>
        </div>

        {/* Prototype Disclaimer */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0F172A] border border-[#1E293B] font-mono text-xs text-[#94A3B8]">
          <Info className="w-4 h-4 text-[#22D3EE] shrink-0" />
          <span>Current prototype supports a limited set of isolated signs.</span>
        </div>
      </div>

      {/* Main Grid: 8 Sign Cards + Active Lesson Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Sign Catalog (8 Signs) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
            <span>Supported Prototype Vocabulary ({DEMO_CURRICULUM.length})</span>
            <span>Click any sign to view manual & facial breakdown</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_CURRICULUM.map(sign => {
              const isSelected = selectedLesson?.id === sign.id;
              return (
                <div
                  key={sign.id}
                  onClick={() => setSelectedLesson(sign)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#0F172A] border-[#22D3EE] shadow-lg ring-1 ring-[#22D3EE]/40 text-white'
                      : 'bg-[#0F172A]/70 border-[#1E293B] hover:border-[#3B82F6]/50 text-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111827] text-[#22D3EE] border border-[#1E293B]">
                      {sign.category}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                      SUPPORTED
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-white mb-1">{sign.targetText}</h4>
                  <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed mb-3">
                    {sign.manualInstructions}
                  </p>

                  <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
                    <span className="text-[#3B82F6] font-bold">GLOSS: {sign.targetGloss}</span>
                    <span className="text-[#10B981]">Prototype Ready</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Lesson Deep Dive */}
        <div className="lg:col-span-5 space-y-4">
          {selectedLesson ? (
            <div className="p-6 rounded-3xl bg-[#0F172A] border border-[#1E293B] shadow-xl space-y-6 sticky top-20">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
                <div>
                  <span className="text-[10px] font-mono text-[#94A3B8] uppercase block">
                    Sign Inspector
                  </span>
                  <h3 className="text-2xl font-black text-white">{selectedLesson.targetText}</h3>
                </div>
                <span className="px-3 py-1 rounded-xl bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#22D3EE] font-mono text-xs font-bold">
                  {selectedLesson.targetGloss}
                </span>
              </div>

              {/* Dual Signal Instructions */}
              <div className="space-y-4">
                {/* Manual Signal Card */}
                <div className="p-4 rounded-2xl bg-[#111827] border border-[#3B82F6]/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#3B82F6]">
                    <Hand className="w-4 h-4" />
                    <span>MANUAL KINEMATICS & HANDSHAPE</span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {selectedLesson.manualInstructions}
                  </p>
                </div>

                {/* NMM Signal Card */}
                <div className="p-4 rounded-2xl bg-[#111827] border border-[#22D3EE]/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#22D3EE]">
                    <Eye className="w-4 h-4" />
                    <span>FACIAL & HEAD GRAMMAR (NMM)</span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {selectedLesson.nmmInstructions}
                  </p>
                </div>
              </div>

              {/* Grammar Tips */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#94A3B8] block">
                  Grammar Notes:
                </span>
                <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                  {selectedLesson.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#22D3EE] mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action: Practice this Sign */}
              <button
                onClick={() => setActiveTab('practice')}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] hover:brightness-110 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Practice "{selectedLesson.targetText}" in Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-[#0F172A] border border-[#1E293B] text-center text-xs font-mono text-[#94A3B8]">
              Select a sign on the left to inspect linguistic details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
