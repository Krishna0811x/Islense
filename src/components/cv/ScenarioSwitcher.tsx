import React from 'react';
import { useRecognition } from '../../context/RecognitionContext';
import { DemoScenarioId } from '../../demo/demoScenarios';
import { Sparkles, HelpCircle, Ban, Zap, ShieldAlert, Bell, HeartPulse } from 'lucide-react';

export const ScenarioSwitcher: React.FC = () => {
  const { loadDemoScenario, activeDemoScenario, state, toggleDemoMode } = useRecognition();

  const scenarios: { id: DemoScenarioId; icon: React.ReactNode; label: string; tag: string }[] = [
    { id: 'QUESTION', icon: <HelpCircle className="w-3.5 h-3.5" />, label: 'Question', tag: 'Raised Eyebrows' },
    { id: 'NEGATION', icon: <Ban className="w-3.5 h-3.5" />, label: 'Negation', tag: 'Head Shake Yaw' },
    { id: 'EMPHASIS', icon: <Zap className="w-3.5 h-3.5" />, label: 'Emphasis', tag: 'Nod Thrust' },
    { id: 'LOW_CONFIDENCE', icon: <ShieldAlert className="w-3.5 h-3.5" />, label: 'Low Confidence', tag: 'Safety Guard (<70%)' },
    { id: 'INTERPRETER_ALERT', icon: <Bell className="w-3.5 h-3.5" />, label: 'Co-Pilot Alert', tag: 'Subtle Cue Flag' },
    { id: 'HEALTHCARE', icon: <HeartPulse className="w-3.5 h-3.5" />, label: 'Healthcare', tag: 'Emergency Triage' },
  ];

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-[#1E293B] p-3.5 shadow-md">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#F8FAFC]">
          <Sparkles className="w-4 h-4 text-[#22D3EE]" />
          <span>Interactive Demo Scenarios</span>
        </div>
        <span className="text-[10px] font-mono text-[#94A3B8] px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">
          Deterministic Judge Mode
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {scenarios.map(sc => {
          const isActive = state.isDemoMode && activeDemoScenario === sc.id;
          return (
            <button
              key={sc.id}
              onClick={() => {
                toggleDemoMode(true);
                loadDemoScenario(sc.id);
              }}
              className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all ${
                isActive
                  ? 'bg-[#111827] border-[#22D3EE] shadow-lg ring-1 ring-[#22D3EE]/40 text-white'
                  : 'bg-[#111827]/60 border-[#1E293B] hover:border-[#3B82F6]/50 text-[#CBD5E1] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-xs font-bold font-mono">
                <span className={isActive ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {sc.icon}
                </span>
                <span>{sc.label}</span>
              </div>
              <span className="text-[9px] font-mono text-[#94A3B8] truncate w-full">
                {sc.tag}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
