import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useRecognition } from '../context/RecognitionContext';
import { CameraView } from '../components/cv/CameraView';
import { ManualSignalPanel } from '../components/cv/ManualSignalPanel';
import { NmmSignalPanel } from '../components/cv/NmmSignalPanel';
import { FusionBreakdown } from '../components/cv/FusionBreakdown';
import { SentenceReconstructionCard } from '../components/cv/SentenceReconstructionCard';
import { LowConfidenceModal } from '../components/cv/LowConfidenceModal';
import { DemoScenarioId } from '../demo/demoScenarios';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  X,
  CheckCircle2,
  Eye,
  Hand,
  HelpCircle,
  Ban,
  ShieldAlert,
  Activity,
  GraduationCap,
  TrendingUp,
} from 'lucide-react';

interface DemoStep {
  step: number;
  title: string;
  badge: string;
  icon: React.ReactNode;
  scenario: DemoScenarioId;
  explanation: string;
  highlight: string;
  focusPanel: 'ALL' | 'MANUAL' | 'NMM' | 'FUSION' | 'LOW_CONF';
}

export const JudgeDemoModal: React.FC = () => {
  const { isJudgeDemoOpen, setIsJudgeDemoOpen, setActiveTab } = useApp();
  const { loadDemoScenario, toggleDemoMode } = useRecognition();
  const [stepIndex, setStepIndex] = useState<number>(0);

  const steps: DemoStep[] = [
    {
      step: 1,
      title: '1. The Problem (Manual-Only Recognition Gap)',
      badge: 'Linguistic Gap',
      icon: <HelpCircle className="w-5 h-5 text-[#22D3EE]" />,
      scenario: 'QUESTION',
      explanation:
        'Traditional AI models track hand movements in isolation, missing interrogative eyebrow raises, head shakes, and emotional emphasis.',
      highlight:
        'In Indian Sign Language, the exact same hand gesture "YOU GO SCHOOL" can mean a statement, a question, or a negation depending entirely on facial markers.',
      focusPanel: 'ALL',
    },
    {
      step: 2,
      title: '2. Camera & Real-Time Tracking',
      badge: '543 3D Landmarks',
      icon: <Eye className="w-5 h-5 text-[#22D3EE]" />,
      scenario: 'QUESTION',
      explanation:
        'ISLENSE tracks hands, 468-point face mesh, and 3D head pose in real time directly inside the browser with EMA jitter reduction.',
      highlight:
        'Notice simultaneous tracking of blue hand joints, cyan facial mesh, and 3D head pose orientation angles.',
      focusPanel: 'ALL',
    },
    {
      step: 3,
      title: '3. Manual Signal Extraction',
      badge: 'Kinematics & Finger Curl',
      icon: <Hand className="w-5 h-5 text-[#3B82F6]" />,
      scenario: 'QUESTION',
      explanation:
        'Calculates finger flexion states, palm normal orientation, velocity vectors, and motion timelines with 94% manual evidence score.',
      highlight:
        'Extracts discrete gesture states: OPEN PALM → MOVE FORWARD → HOLD POINT.',
      focusPanel: 'MANUAL',
    },
    {
      step: 4,
      title: '4. Non-Manual Cue Extraction (NMM)',
      badge: 'Facial Action Units',
      icon: <Sparkles className="w-5 h-5 text-[#22D3EE]" />,
      scenario: 'QUESTION',
      explanation:
        'Quantifies mathematical head roll tilt (+12°), head yaw rotation (-4°), and normalized eyebrow raise ratio (0.44).',
      highlight:
        'Facial action units are treated as first-class linguistic grammar signals alongside hand kinematics.',
      focusPanel: 'NMM',
    },
    {
      step: 5,
      title: '5. Question Syntax Modulation',
      badge: 'Interrogative Flip',
      icon: <HelpCircle className="w-5 h-5 text-[#22D3EE]" />,
      scenario: 'QUESTION',
      explanation:
        'When the signer performs "YOU GO SCHOOL" with raised eyebrows and forward tilt, ISLENSE reconstructs the polar question: "Are you going to school?".',
      highlight:
        'Raw Gloss "YOU GO SCHOOL" + Question NMM (89%) → Natural English "Are you going to school?".',
      focusPanel: 'NMM',
    },
    {
      step: 6,
      title: '6. Negation Grammar (Head Shake)',
      badge: 'Syntactic Negation',
      icon: <Ban className="w-5 h-5 text-[#3B82F6]" />,
      scenario: 'NEGATION',
      explanation:
        'Head yaw rotation (18° turn) and furrowed brows mark syntactic negation without requiring an explicit manual NOT sign.',
      highlight:
        'Raw Gloss "YOU GO SCHOOL" + Negation NMM (91%) → Natural English "You are not going to school.".',
      focusPanel: 'NMM',
    },
    {
      step: 7,
      title: '7. Confidence Safety & Anti-Hallucination',
      badge: 'Zero Blind Guessing',
      icon: <ShieldAlert className="w-5 h-5 text-[#F59E0B]" />,
      scenario: 'LOW_CONFIDENCE',
      explanation:
        'When visual signals are ambiguous, occluded, or noisy (<70% confidence), ISLENSE safely suppresses sentence output and prompts the user to repeat.',
      highlight:
        'Critical for high-stakes healthcare and courtroom communication to prevent false AI hallucinations.',
      focusPanel: 'LOW_CONF',
    },
    {
      step: 8,
      title: '8. Interpreter Co-Pilot Assistance',
      badge: 'Human-in-the-Loop',
      icon: <Activity className="w-5 h-5 text-[#22D3EE]" />,
      scenario: 'INTERPRETER_ALERT',
      explanation:
        'During rapid live translation, the Co-Pilot flags subtle micro-cues (e.g., fleeting question eyebrow twitches) that human interpreters might miss.',
      highlight:
        'Timeline event stream logs subtle cues and gives interpreters one-click confirmation actions.',
      focusPanel: 'ALL',
    },
    {
      step: 9,
      title: '9. Dual-Signal Learning & Feedback',
      badge: 'Objective Coaching',
      icon: <GraduationCap className="w-5 h-5 text-[#10B981]" />,
      scenario: 'QUESTION',
      explanation:
        'ISL learners receive granular feedback on both manual fingerspelling precision and facial expressiveness.',
      highlight:
        'Example: "✓ Hand shape 95% accurate, ⚠ Raise eyebrows 20% higher for proper question syntax."',
      focusPanel: 'FUSION',
    },
    {
      step: 10,
      title: '10. Real-World Impact & Roadmap',
      badge: 'Accessibility at Scale',
      icon: <TrendingUp className="w-5 h-5 text-[#10B981]" />,
      scenario: 'HEALTHCARE',
      explanation:
        'ISLENSE bridges communication barriers across Indian education, healthcare, and public services with transparent confidence fusion.',
      highlight:
        'Current prototype: In-browser CV + rule-based NMM + fusion. Production roadmap: Continuous ISL transformer sequence model.',
      focusPanel: 'ALL',
    },
  ];

  const current = steps[stepIndex];

  // Sync demo scenario when step changes
  useEffect(() => {
    if (isJudgeDemoOpen) {
      toggleDemoMode(true);
      loadDemoScenario(current.scenario);
    }
  }, [stepIndex, isJudgeDemoOpen, current.scenario, loadDemoScenario, toggleDemoMode]);

  // Keyboard navigation (Left / Right / Escape)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isJudgeDemoOpen) return;
      if (e.key === 'ArrowRight' && stepIndex < steps.length - 1) {
        setStepIndex(prev => prev + 1);
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex(prev => prev - 1);
      } else if (e.key === 'Escape') {
        setIsJudgeDemoOpen(false);
      }
    },
    [isJudgeDemoOpen, stepIndex, steps.length, setIsJudgeDemoOpen]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!isJudgeDemoOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="max-w-5xl w-full bg-[#0F172A] border-2 border-[#22D3EE]/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[#0B1120] border-b border-[#1E293B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/40 text-[#22D3EE]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold uppercase text-[#22D3EE] px-2 py-0.5 rounded bg-[#22D3EE]/10 border border-[#22D3EE]/30">
                  DEMO STEP {stepIndex + 1} OF 10
                </span>
                <span className="text-[10px] font-mono text-[#F59E0B] px-2 py-0.5 rounded bg-[#F59E0B]/10 border border-[#F59E0B]/30 font-semibold">
                  DEMO MODE (DETERMINISTIC)
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
                {current.title}
              </h3>
            </div>
          </div>

          <button
            onClick={() => setIsJudgeDemoOpen(false)}
            className="p-2 rounded-xl bg-[#111827] hover:bg-[#1E293B] text-[#94A3B8] hover:text-white border border-[#1E293B] transition-colors"
            title="Exit Demo (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 10-Step Progress Bar */}
        <div className="w-full h-1.5 bg-[#070B14]">
          <div
            className="h-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] transition-all duration-300"
            style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Explanation Banner */}
          <div className="p-4 rounded-2xl bg-[#111827] border border-[#3B82F6]/30 space-y-2">
            <p className="text-sm text-[#F8FAFC] leading-relaxed">
              {current.explanation}
            </p>
            <p className="text-xs font-mono text-[#22D3EE] font-bold pt-1 border-t border-[#1E293B]">
              ▶ Key Takeaway: {current.highlight}
            </p>
          </div>

          {/* Live Preview Viewport & Relevant Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <CameraView />
              <SentenceReconstructionCard />
            </div>

            <div className="lg:col-span-5 space-y-3">
              {current.focusPanel === 'LOW_CONF' && <LowConfidenceModal />}
              {current.focusPanel === 'MANUAL' && <ManualSignalPanel />}
              {current.focusPanel === 'NMM' && <NmmSignalPanel />}
              {current.focusPanel === 'FUSION' && <FusionBreakdown />}
              {current.focusPanel === 'ALL' && (
                <>
                  <FusionBreakdown />
                  <NmmSignalPanel />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="p-4 sm:p-5 bg-[#0B1120] border-t border-[#1E293B] flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStepIndex(0)}
              className="p-2 rounded-xl bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-[#94A3B8] hover:text-white transition-colors"
              title="Restart Demo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-[#94A3B8] hidden sm:inline">
              Use ← / → Arrow Keys to navigate
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={stepIndex === 0}
              onClick={() => setStepIndex(prev => prev - 1)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                stepIndex === 0
                  ? 'opacity-40 cursor-not-allowed bg-[#111827] border-[#1E293B] text-[#94A3B8]'
                  : 'bg-[#111827] border-[#1E293B] hover:border-[#3B82F6] text-[#F8FAFC]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {stepIndex < steps.length - 1 ? (
              <button
                onClick={() => setStepIndex(prev => prev + 1)}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-bold shadow-lg transition-all"
              >
                <span>Next Step ({stepIndex + 2}/10)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsJudgeDemoOpen(false);
                  setActiveTab('live-demo');
                }}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold shadow-lg transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Complete Demo & Open Workspace</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
