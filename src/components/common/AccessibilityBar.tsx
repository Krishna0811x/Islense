import React from 'react';
import { useApp } from '../../context/AppContext';
import { SunMoon, Type, Volume2, VolumeX, Info } from 'lucide-react';

export const AccessibilityBar: React.FC = () => {
  const { 
    highContrast, 
    setHighContrast, 
    largeText, 
    setLargeText, 
    soundEnabled, 
    setSoundEnabled,
    showFramingGuide,
    setShowFramingGuide
  } = useApp();

  return (
    <div className="bg-[#0F172A] border-b border-[#1E293B] py-1.5 px-4 text-xs font-mono">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-[#94A3B8]">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#22D3EE]" />
          <span>Framing guidance: Ensure your face, eyebrows, and hands are visible inside the HUD zone.</span>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer hover:text-white">
            <input 
              type="checkbox" 
              checked={showFramingGuide} 
              onChange={e => setShowFramingGuide(e.target.checked)}
              className="rounded bg-[#111827] border-[#1E293B] text-[#3B82F6] focus:ring-[#3B82F6] w-3.5 h-3.5" 
            />
            <span>Framing Guide</span>
          </label>

          <button
            onClick={() => setHighContrast(prev => !prev)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
              highContrast ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white' : 'border-[#1E293B] text-[#CBD5E1] hover:text-white'
            }`}
          >
            <SunMoon className="w-3 h-3" />
            <span>High Contrast</span>
          </button>

          <button
            onClick={() => setLargeText(prev => !prev)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
              largeText ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white' : 'border-[#1E293B] text-[#CBD5E1] hover:text-white'
            }`}
          >
            <Type className="w-3 h-3" />
            <span>Large Text</span>
          </button>

          <button
            onClick={() => setSoundEnabled(prev => !prev)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
              soundEnabled ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]' : 'border-[#1E293B] text-[#94A3B8]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>TTS Voice</span>
          </button>
        </div>
      </div>
    </div>
  );
};
