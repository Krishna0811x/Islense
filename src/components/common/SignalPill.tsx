import React from 'react';

interface SignalPillProps {
  label: string;
  value: string | number;
  unit?: string;
  type?: 'manual' | 'nmm' | 'temporal' | 'context' | 'neutral';
  highlight?: boolean;
}

export const SignalPill: React.FC<SignalPillProps> = ({
  label,
  value,
  unit = '',
  type = 'neutral',
  highlight = false,
}) => {
  const typeStyles = {
    manual: 'bg-accent-blue/10 border-accent-blue/40 text-blue-400',
    nmm: 'bg-accent-cyan/10 border-accent-cyan/40 text-cyan-300',
    temporal: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    context: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    neutral: 'bg-bg-card border-border text-text-secondary',
  };

  return (
    <div className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
      highlight ? 'ring-1 ring-accent-cyan shadow-hud-cyan' : ''
    } ${typeStyles[type]}`}>
      <span className="text-text-muted">{label}</span>
      <span className="font-bold text-text-primary">
        {value}{unit}
      </span>
    </div>
  );
};
