import React from 'react';
import { ConfidenceTier } from '../../types/state';

interface ConfidenceGaugeProps {
  score: number | null;
  tier?: ConfidenceTier;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ConfidenceGauge: React.FC<ConfidenceGaugeProps> = ({
  score,
  tier,
  size = 'md',
  showLabel = true,
}) => {
  const hasValue = score !== null;
  const normalizedScore = hasValue ? Math.min(Math.max(Math.round(score), 0), 100) : 0;

  // Determine color theme based on score or tier
  let color = '#94A3B8';
  let tierLabel = 'INSUFFICIENT EVIDENCE';
  let badgeBg = 'bg-[#1E293B] border-[#1E293B] text-[#94A3B8]';

  if (tier === 'INSUFFICIENT EVIDENCE' || !hasValue) {
    color = '#94A3B8';
    tierLabel = 'INSUFFICIENT EVIDENCE';
    badgeBg = 'bg-[#1E293B] border-[#1E293B] text-[#94A3B8]';
  } else if (normalizedScore >= 90 || tier === 'HIGH') {
    color = '#22D3EE';
    tierLabel = 'HIGH CONFIDENCE';
    badgeBg = 'bg-[#22D3EE]/10 border-[#22D3EE]/40 text-[#22D3EE]';
  } else if (normalizedScore >= 70 || tier === 'MEDIUM') {
    color = '#F59E0B';
    tierLabel = 'MEDIUM CONFIDENCE';
    badgeBg = 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#F59E0B]';
  } else {
    color = '#EF4444';
    tierLabel = 'LOW CONFIDENCE';
    badgeBg = 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]';
  }

  // Dimensions
  const dimMap = {
    sm: { size: 64, stroke: 5, fontSize: 'text-sm' },
    md: { size: 100, stroke: 8, fontSize: 'text-2xl' },
    lg: { size: 140, stroke: 10, fontSize: 'text-4xl' },
  };

  const { size: dim, stroke, fontSize } = dimMap[size];
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = hasValue
    ? circumference - (normalizedScore / 100) * circumference
    : circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${dim} ${dim}`}>
          {/* Background circle */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke="#1E293B"
            strokeWidth={stroke}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center font-mono font-bold text-white">
          <span className={`${fontSize} tracking-tight`}>
            {hasValue ? `${normalizedScore}%` : '—'}
          </span>
        </div>
      </div>

      {showLabel && (
        <span className={`mt-2 text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-full border ${badgeBg}`}>
          {tierLabel}
        </span>
      )}
    </div>
  );
};
