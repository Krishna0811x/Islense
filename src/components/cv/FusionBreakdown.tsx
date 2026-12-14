import React, { useState } from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { ConfidenceGauge } from '../common/ConfidenceGauge';
import { Cpu, Settings2, ChevronDown, ChevronUp } from 'lucide-react';

export const FusionBreakdown: React.FC = () => {
  const { state, setFusionWeights } = useRecognition();
  const { fusion } = state;
  const [showConfig, setShowConfig] = useState(false);

  const signalItems = [
    {
      name: 'MANUAL EVIDENCE',
      score: fusion.manualEvidence,
      weight: fusion.weights.manual,
      color: 'text-[#3B82F6]',
      barColor: 'bg-[#3B82F6]',
      desc: 'Hand kinematics, finger curls & orientation',
    },
    {
      name: 'NMM EVIDENCE',
      score: fusion.nmmEvidence,
      weight: fusion.weights.nmm,
      color: 'text-[#22D3EE]',
      barColor: 'bg-[#22D3EE]',
      desc: 'Eyebrow displacement, head tilt & facial geometry',
    },
    {
      name: 'TEMPORAL CONSISTENCY',
      score: fusion.temporalConsistency,
      weight: fusion.weights.temporal,
      color: 'text-purple-400',
      barColor: 'bg-purple-500',
      desc: 'Inter-frame velocity vectors & sign smoothness',
    },
    {
      name: 'CONTEXT EVIDENCE',
      score: fusion.contextEvidence,
      weight: fusion.weights.context,
      color: 'text-[#10B981]',
      barColor: 'bg-[#10B981]',
      desc: 'Grammar template matching & sentence syntax',
    },
  ];

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-4 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Multi-Signal Fusion
            </h4>
            <span className="text-[11px] text-[#94A3B8]">
              Manual + NMM + Temporal + Context
            </span>
          </div>
        </div>

        <button
          onClick={() => setShowConfig(prev => !prev)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111827] border border-[#1E293B] hover:border-[#3B82F6] text-[#CBD5E1] hover:text-white font-mono text-xs transition-colors"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Weights</span>
          {showConfig ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Main Grid: Signals on Left, Gauge on Right */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center mb-3">
        {/* Signal Component Breakdown */}
        <div className="sm:col-span-2 space-y-2">
          {signalItems.map((sig, idx) => (
            <div key={idx} className="p-2 rounded-xl bg-[#111827] border border-[#1E293B]">
              <div className="flex items-center justify-between text-xs font-mono mb-1">
                <span className={`font-bold ${sig.color}`}>{sig.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#94A3B8] text-[10px]">
                    w: {Math.round(sig.weight * 100)}%
                  </span>
                  <span className="text-[#F8FAFC] font-bold">
                    {sig.score !== null ? `${sig.score}%` : '—'}
                  </span>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[#070B14] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${sig.barColor}`}
                  style={{ width: sig.score !== null ? `${sig.score}%` : '0%' }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Radial Confidence Gauge Output */}
        <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#111827]/70 border border-[#1E293B]">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] mb-1 block">
            Overall Confidence
          </span>
          <ConfidenceGauge score={fusion.overallConfidence} tier={fusion.tier} size="md" />
        </div>
      </div>

      {/* Fusion Mathematical Formula Callout */}
      <div className="p-2.5 rounded-xl bg-[#111827] border border-[#3B82F6]/20 text-[11px] font-mono text-[#94A3B8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[#22D3EE] font-bold">FUSION FORMULA:</span>
          <span>
            {fusion.overallConfidence !== null ? (
              <>
                ({fusion.manualEvidence ?? 0} × {fusion.weights.manual}) + ({fusion.nmmEvidence ?? 0} × {fusion.weights.nmm}) + ({fusion.temporalConsistency ?? 0} × {fusion.weights.temporal}) + ({fusion.contextEvidence ?? 0} × {fusion.weights.context}) = <strong className="text-white">{fusion.overallConfidence}%</strong>
              </>
            ) : (
              'Awaiting evidence from vision engine'
            )}
          </span>
        </div>
      </div>

      {/* Configurable Weight Sliders */}
      {showConfig && (
        <div className="mt-3 pt-3 border-t border-[#1E293B] space-y-2.5 bg-[#111827] p-3 rounded-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-xs font-semibold text-[#F8FAFC]">
            <span>Calibrate Engine Weights</span>
            <button
              onClick={() => setFusionWeights({ manual: 0.50, nmm: 0.30, temporal: 0.10, context: 0.10 })}
              className="text-[10px] text-[#22D3EE] hover:underline font-mono"
            >
              Reset Defaults
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span>Manual Weight:</span>
                <span className="text-[#3B82F6]">{Math.round(fusion.weights.manual * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={fusion.weights.manual}
                onChange={e => setFusionWeights({ manual: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-[#0F172A] rounded-lg appearance-none cursor-pointer accent-[#3B82F6]"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span>NMM Weight:</span>
                <span className="text-[#22D3EE]">{Math.round(fusion.weights.nmm * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.6"
                step="0.05"
                value={fusion.weights.nmm}
                onChange={e => setFusionWeights({ nmm: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-[#0F172A] rounded-lg appearance-none cursor-pointer accent-[#22D3EE]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
