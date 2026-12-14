import React from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { Sparkles, HelpCircle, Ban, Zap } from 'lucide-react';

export const NmmSignalPanel: React.FC = () => {
  const { state } = useRecognition();
  const { nmmSignal } = state;

  const cueList = [
    {
      id: 'QUESTION',
      label: 'QUESTION',
      score: nmmSignal.cues.question.score,
      detected: nmmSignal.cues.question.detected,
      reason: nmmSignal.cues.question.reason || 'Eyebrow raise + forward tilt',
      icon: <HelpCircle className="w-3.5 h-3.5" />,
      color: 'bg-[#3B82F6] text-white',
      barColor: 'bg-[#3B82F6]',
      isDominant: nmmSignal.dominantCue === 'QUESTION',
    },
    {
      id: 'NEGATION',
      label: 'NEGATION',
      score: nmmSignal.cues.negation.score,
      detected: nmmSignal.cues.negation.detected,
      reason: nmmSignal.cues.negation.reason || 'Head yaw turn + brow furrow',
      icon: <Ban className="w-3.5 h-3.5" />,
      color: 'bg-[#22D3EE] text-[#070B14]',
      barColor: 'bg-[#22D3EE]',
      isDominant: nmmSignal.dominantCue === 'NEGATION',
    },
    {
      id: 'EMPHASIS',
      label: 'EMPHASIS',
      score: nmmSignal.cues.emphasis.score,
      detected: nmmSignal.cues.emphasis.detected,
      reason: nmmSignal.cues.emphasis.reason || 'Head nod thrust + velocity',
      icon: <Zap className="w-3.5 h-3.5" />,
      color: 'bg-[#10B981] text-white',
      barColor: 'bg-[#10B981]',
      isDominant: nmmSignal.dominantCue === 'EMPHASIS',
    },
  ];

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-4 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Non-Manual Grammar (NMM)
            </h4>
            <span className="text-[11px] text-[#94A3B8]">
              Facial Geometry • Eyebrow Action • Head Pose
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111827] border border-[#22D3EE]/30 font-mono text-xs">
          <span className="text-[#94A3B8]">CUE CONF:</span>
          <span className="font-bold text-[#22D3EE]">
            {nmmSignal.cueConfidence !== null ? `${nmmSignal.cueConfidence}%` : '—'}
          </span>
        </div>
      </div>

      {/* Face & Head Geometry Telemetry */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3.5 font-mono text-xs">
        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase text-[#94A3B8] block">Head Tilt (Roll)</span>
          <span className="text-xs font-bold text-[#22D3EE]">
            {nmmSignal.headTilt !== null
              ? `${nmmSignal.headTilt > 0 ? '+' : ''}${nmmSignal.headTilt}°`
              : '—'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase text-[#94A3B8] block">Head Rotation (Yaw)</span>
          <span className="text-xs font-bold text-[#F8FAFC]">
            {nmmSignal.headRotation !== null
              ? `${nmmSignal.headRotation > 0 ? '+' : ''}${nmmSignal.headRotation}°`
              : '—'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase text-[#94A3B8] block">Eyebrow Raise</span>
          <span className="text-xs font-bold text-[#22D3EE]">
            {nmmSignal.eyebrowRaise !== null ? nmmSignal.eyebrowRaise.toFixed(2) : '—'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase text-[#94A3B8] block">Face Visibility</span>
          <span className="text-xs font-bold text-[#10B981]">
            {nmmSignal.faceVisibility !== null ? `${nmmSignal.faceVisibility}%` : '—'}
          </span>
        </div>
      </div>

      {/* Detected NMM Cues Breakdown */}
      <div className="space-y-2">
        <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
          Grammatical Cue Breakdown & Evidence
        </span>

        {cueList.map(cue => (
          <div
            key={cue.id}
            className={`p-2.5 rounded-xl border transition-all ${
              cue.isDominant
                ? 'bg-[#111827] border-[#22D3EE]/60 shadow-lg ring-1 ring-[#22D3EE]/30'
                : 'bg-[#111827]/70 border-[#1E293B]'
            }`}
          >
            <div className="flex items-center justify-between mb-1 text-xs">
              <div className="flex items-center gap-2">
                <span className={`p-1 rounded-md ${cue.isDominant ? cue.color : 'bg-[#0F172A] text-[#94A3B8]'}`}>
                  {cue.icon}
                </span>
                <span className={`font-mono font-bold ${cue.isDominant ? 'text-[#F8FAFC]' : 'text-[#CBD5E1]'}`}>
                  {cue.label}
                </span>
                {cue.isDominant && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/40 font-mono font-bold uppercase">
                    Dominant
                  </span>
                )}
              </div>

              <span className="font-mono font-bold text-xs text-[#F8FAFC]">
                {cue.score !== null ? `${cue.score}%` : '—'}
              </span>
            </div>

            <p className="text-[11px] text-[#94A3B8] mb-1.5">
              {cue.reason}
            </p>

            {/* Score Bar */}
            <div className="w-full h-1.5 rounded-full bg-[#070B14] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${cue.barColor}`}
                style={{ width: cue.score !== null ? `${cue.score}%` : '0%' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
