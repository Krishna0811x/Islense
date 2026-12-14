import React from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { Hand, ArrowRight, Check } from 'lucide-react';

export const ManualSignalPanel: React.FC = () => {
  const { state } = useRecognition();
  const { manualSignal } = state;

  const fingers = manualSignal.rightHand?.fingers || manualSignal.leftHand?.fingers || null;

  const fingersList = [
    { key: 'thumb', label: 'Thumb', active: fingers?.thumb ?? null },
    { key: 'index', label: 'Index', active: fingers?.index ?? null },
    { key: 'middle', label: 'Middle', active: fingers?.middle ?? null },
    { key: 'ring', label: 'Ring', active: fingers?.ring ?? null },
    { key: 'pinky', label: 'Pinky', active: fingers?.pinky ?? null },
  ];

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-4 shadow-md">
      {/* Header with Manual Confidence */}
      <div className="flex items-center justify-between border-b border-[#1E293B] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30">
            <Hand className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Manual Signal
            </h4>
            <span className="text-[11px] text-[#94A3B8]">
              Hand Geometry • Finger Kinematics • Orientation
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111827] border border-[#3B82F6]/30 font-mono text-xs">
          <span className="text-[#94A3B8]">EVIDENCE:</span>
          <span className="font-bold text-[#3B82F6]">
            {manualSignal.confidence !== null ? `${manualSignal.confidence}%` : '—'}
          </span>
        </div>
      </div>

      {/* Grid of Key Manual Signals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
        {/* Hand Detected */}
        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1">
            Hand Visibility
          </span>
          <span className="text-xs font-bold font-mono text-[#F8FAFC]">
            {manualSignal.handsDetected}
          </span>
        </div>

        {/* Orientation */}
        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1">
            Orientation
          </span>
          <span className="text-xs font-bold font-mono text-[#22D3EE]">
            {manualSignal.orientation || '—'}
          </span>
        </div>

        {/* Movement */}
        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1">
            Movement
          </span>
          <span className="text-xs font-bold font-mono text-[#10B981]">
            {manualSignal.motionDirection || '—'}
          </span>
        </div>

        {/* Stability */}
        <div className="p-2.5 rounded-xl bg-[#111827] border border-[#1E293B]">
          <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1">
            Stability
          </span>
          <span className="text-xs font-bold font-mono text-[#F8FAFC]">
            {manualSignal.stability !== null ? `${manualSignal.stability}%` : '—'}
          </span>
        </div>
      </div>

      {/* Finger States */}
      <div className="mb-3.5">
        <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1.5">
          Finger States (Flexion / Extension)
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {fingersList.map(f => (
            <div
              key={f.key}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border text-center transition-all ${
                f.active === true
                  ? 'bg-[#3B82F6]/15 border-[#3B82F6]/50 text-[#22D3EE]'
                  : f.active === false
                    ? 'bg-[#111827] border-[#1E293B] text-[#94A3B8]'
                    : 'bg-[#111827]/50 border-[#1E293B] text-[#94A3B8]/60'
              }`}
            >
              <span className="text-[9px] font-mono mb-0.5">{f.label}</span>
              {f.active === true ? (
                <Check className="w-3 h-3 text-[#22D3EE]" />
              ) : f.active === false ? (
                <span className="text-[10px] font-mono text-[#94A3B8]">CURL</span>
              ) : (
                <span className="text-[10px] font-mono text-[#94A3B8]">—</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Movement Timeline */}
      <div>
        <span className="text-[10px] uppercase font-mono text-[#94A3B8] block mb-1.5">
          Gesture State & Motion Timeline
        </span>
        <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-[#111827] border border-[#1E293B] font-mono text-[11px]">
          {manualSignal.motionTimeline.length > 0 ? (
            manualSignal.motionTimeline.map((item, idx) => (
              <React.Fragment key={idx}>
                <span className="px-2 py-0.5 rounded bg-[#0F172A] border border-[#1E293B] text-[#F8FAFC] font-medium">
                  {item}
                </span>
                {idx < manualSignal.motionTimeline.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[#22D3EE] opacity-70" />
                )}
              </React.Fragment>
            ))
          ) : (
            <span className="text-xs text-[#94A3B8]">
              Waiting for motion stream
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
