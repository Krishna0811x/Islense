import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AudioSpeakerProps {
  textToSpeak: string;
  buttonClass?: string;
}

export const AudioSpeaker: React.FC<AudioSpeakerProps> = ({
  textToSpeak,
  buttonClass = '',
}) => {
  const { soundEnabled } = useApp();
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window) || !soundEnabled || !textToSpeak) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      onClick={handleSpeak}
      title={soundEnabled ? `Speak: "${textToSpeak}"` : 'Sound disabled'}
      disabled={!soundEnabled}
      aria-label={`Read aloud: ${textToSpeak}`}
      className={`p-2 rounded-lg transition-all ${
        isPlaying 
          ? 'bg-[#22D3EE] text-[#070B14] animate-pulse' 
          : soundEnabled 
            ? 'bg-[#111827] hover:bg-[#3B82F6]/20 text-[#22D3EE] border border-[#1E293B] hover:border-[#3B82F6]/50' 
            : 'opacity-40 cursor-not-allowed text-[#94A3B8] bg-[#111827] border border-[#1E293B]'
      } ${buttonClass}`}
    >
      <Volume2 className="w-4 h-4" />
    </button>
  );
};
