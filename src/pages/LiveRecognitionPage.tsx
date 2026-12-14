import React from 'react';
import { CameraView } from '../components/cv/CameraView';
import { ManualSignalPanel } from '../components/cv/ManualSignalPanel';
import { NmmSignalPanel } from '../components/cv/NmmSignalPanel';
import { FusionBreakdown } from '../components/cv/FusionBreakdown';
import { SentenceReconstructionCard } from '../components/cv/SentenceReconstructionCard';
import { RecognizedSignPanel } from '../components/cv/RecognizedSignPanel';
import { LowConfidenceModal } from '../components/cv/LowConfidenceModal';
import { ScenarioSwitcher } from '../components/cv/ScenarioSwitcher';
import { Info } from 'lucide-react';

export const LiveRecognitionPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              ISLENSE LIVE
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#3B82F6]/15 text-[#22D3EE] text-xs font-mono font-bold border border-[#3B82F6]/30">
              Workspace v2.6
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
            Real-time multi-signal Indian Sign Language recognition combining <span className="text-[#3B82F6] font-semibold">Manual Hand Kinematics</span> + <span className="text-[#22D3EE] font-semibold">Non-Manual Facial Grammar</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
          <Info className="w-4 h-4 text-[#22D3EE]" />
          <span>Tilt head or raise brows to see live NMM responses</span>
        </div>
      </div>

      {/* Preset Scenarios Switcher */}
      <ScenarioSwitcher />

      {/* Low-Confidence Safety Alert (Displayed if confidence < 70%) */}
      <LowConfidenceModal />

      {/* Main Split Workspace: Left 60% Camera + Reconstructed Sentence, Right 40% Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 60% COLUMN: Camera Viewport & HUD */}
        <div className="lg:col-span-7 space-y-6">
          <CameraView />
          <RecognizedSignPanel />
          <SentenceReconstructionCard />
        </div>

        {/* RIGHT 40% COLUMN: Multi-Signal AI Analysis Panels */}
        <div className="lg:col-span-5 space-y-5">
          <FusionBreakdown />
          <NmmSignalPanel />
          <ManualSignalPanel />
        </div>
      </div>
    </div>
  );
};
