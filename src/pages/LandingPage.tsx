import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useRecognition } from '../context/RecognitionContext';
import {
  Play,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Users,
  Building,
  HeartPulse,
  Landmark,
  PhoneCall,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setActiveTab, setIsJudgeDemoOpen } = useApp();
  const { loadDemoScenario, toggleDemoMode } = useRecognition();
  const [activePipelineStep, setActivePipelineStep] = useState<number>(0);

  const pipelineStages = [
    {
      title: 'Camera Ingestion',
      subtitle: 'Client-side frame acquisition',
      desc: 'Streams high-frame-rate RGB video directly from the local browser camera using navigator.mediaDevices without transmitting raw video to remote servers for absolute privacy.',
      tech: 'WebRTC / MediaStream API',
    },
    {
      title: 'Media Pipeline',
      subtitle: 'Simultaneous landmark localization',
      desc: 'Tracks simultaneous 3D landmark points across left hand (21 points), right hand (21 points), 3D face mesh (468 points), and upper body pose landmarks in real time.',
      tech: 'MediaPipe WebAssembly Pipeline',
    },
    {
      title: 'Hand + Face + Pose Landmarks',
      subtitle: 'Spatial coordinates & point clouds',
      desc: 'Standardizes normalized coordinates (x, y, z) with EMA jitter-reduction filters to ensure stable temporal landmark trajectories.',
      tech: 'Geometric Normalization Engine',
    },
    {
      title: 'Manual + NMM Analysis',
      subtitle: 'Dual-signal grammatical extraction',
      desc: 'Calculates finger flexion states, palm orientation normals, head roll/yaw degrees, and normalized eyebrow displacement ratios.',
      tech: 'ISL Kinematic & Action Unit Analyzers',
    },
    {
      title: 'Temporal + Context',
      subtitle: 'Time windowing & sequence flow',
      desc: 'Evaluates motion velocity vectors, trajectory inflection points, and regional vocabulary context to eliminate momentary noise.',
      tech: 'Sliding Temporal Window Buffer',
    },
    {
      title: 'Fusion',
      subtitle: 'Weighted multi-modal synthesis',
      desc: 'Combines manual kinematics (50%), non-manual facial grammar (30%), temporal consistency (10%), and contextual match (10%) into a unified evidence matrix.',
      tech: 'ISL Multi-Signal Fusion Matrix',
    },
    {
      title: 'Confidence Safety',
      subtitle: 'Anti-hallucination guardrail',
      desc: 'Scores overall evidence against transparent thresholds (High, Medium, Low, Insufficient Evidence). Suppresses blind guessing if evidence is below 70%.',
      tech: 'Transparent Guardrail Engine',
    },
    {
      title: 'Interpretation & Speech',
      subtitle: 'Natural language reconstruction',
      desc: 'Transforms raw ISL gloss sequences into grammatically natural spoken English matching the detected non-manual syntax (Questions, Negations, Emphasis).',
      tech: 'Contextual Reconstructor + Web Speech API',
    },
  ];

  const applications = [
    {
      title: 'Education',
      icon: <GraduationCap className="w-5 h-5 text-[#3B82F6]" />,
      desc: 'Interactive classroom tools and objective sign grammar evaluation for deaf students and hearing educators.',
    },
    {
      title: 'Healthcare',
      icon: <HeartPulse className="w-5 h-5 text-[#EF4444]" />,
      desc: 'Accurate triage communication where subtle non-manual pain and urgency markers differentiate clinical severity.',
    },
    {
      title: 'Public Services',
      icon: <Building className="w-5 h-5 text-[#22D3EE]" />,
      desc: 'Accessible citizen kiosks at municipal offices, transport hubs, and government service counters across India.',
    },
    {
      title: 'Workplace Communication',
      icon: <Users className="w-5 h-5 text-[#10B981]" />,
      desc: 'Seamless collaboration between deaf employees and hearing colleagues in hybrid and in-person workplaces.',
    },
    {
      title: 'Banking & Finance',
      icon: <Landmark className="w-5 h-5 text-[#F59E0B]" />,
      desc: 'Confidential and verified signing assistance at bank branches and ATM terminals without third-party exposure.',
    },
    {
      title: 'Emergency Communication',
      icon: <PhoneCall className="w-5 h-5 text-[#EF4444]" />,
      desc: 'Direct, rapid sign-to-speech translation during emergency distress calls, fire incidents, and police reporting.',
    },
    {
      title: 'Interpreter Assistance',
      icon: <Sparkles className="w-5 h-5 text-[#22D3EE]" />,
      desc: 'Real-time Co-Pilot flagging subtle facial and head cues to support human sign language interpreters during long trials.',
    },
  ];

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 md:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#3B82F6]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[350px] h-[250px] bg-[#22D3EE]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F172A] border border-[#3B82F6]/40 text-xs font-mono text-[#22D3EE]">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span>Indian Sign Language Intelligence & Accessibility</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              SEE BEYOND <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#3B82F6] via-[#22D3EE] to-white bg-clip-text text-transparent">
                THE SIGN.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-xl">
              ISLENSE combines manual hand signals with facial and head cues to provide confidence-aware assistance for Indian Sign Language communication.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  setActiveTab('live-demo');
                  toggleDemoMode(false);
                }}
                className="flex items-center gap-2 px-7 py-4 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-sm font-bold shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>START LIVE RECOGNITION</span>
              </button>

              <button
                onClick={() => setActiveTab('how-it-works')}
                className="flex items-center gap-2 px-6 py-4 rounded-xl bg-[#0F172A] border border-[#1E293B] hover:border-[#22D3EE] text-[#F8FAFC] text-sm font-semibold transition-all"
              >
                <span>SEE HOW IT WORKS</span>
                <ArrowRight className="w-4 h-4 text-[#22D3EE]" />
              </button>

              <button
                onClick={() => setIsJudgeDemoOpen(true)}
                className="flex items-center gap-2 px-5 py-4 rounded-xl bg-[#0F172A] border border-[#22D3EE]/30 hover:border-[#22D3EE] text-[#22D3EE] text-sm font-semibold transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Judge Demo</span>
              </button>
            </div>

            {/* Differentiator Badges */}
            <div className="pt-4 border-t border-[#1E293B] flex flex-wrap items-center gap-4 text-xs font-mono text-[#94A3B8]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3B82F6]" />
                Manual Signals (Hands)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22D3EE]" />
                Non-Manual Grammar (Face & Head)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                Confidence Guardrail
              </span>
            </div>
          </div>

          {/* Right Hero Visual: Sophisticated Preview HUD */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-[#0F172A] border border-[#1E293B] p-3.5 shadow-2xl overflow-hidden">
              {/* Product Preview Watermark */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#111827] rounded-xl border border-[#1E293B] mb-3 font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#22D3EE] animate-pulse" />
                  <span className="font-bold text-[#22D3EE]">SIMULATED PRODUCT PREVIEW</span>
                </div>
                <span className="text-[#94A3B8]">DEMO DATA</span>
              </div>

              {/* Simulated Visual Interface */}
              <div className="relative aspect-[4/3] rounded-xl bg-[#070B14] border border-[#1E293B] overflow-hidden flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:14px_14px] opacity-30" />

                {/* SVG Silhouette & Landmarks */}
                <svg className="w-full h-full text-[#3B82F6]/30 relative z-10" viewBox="0 0 400 300">
                  {/* Head Contour */}
                  <path
                    d="M 160 110 Q 200 60 240 110 Q 240 160 200 170 Q 160 160 160 110"
                    fill="none"
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  {/* Shoulders */}
                  <path d="M 120 280 Q 200 190 280 280" fill="none" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="2" />

                  {/* Face Mesh Points */}
                  <circle cx="200" cy="115" r="3" fill="#22D3EE" />
                  <circle cx="180" cy="100" r="3" fill="#22D3EE" />
                  <circle cx="220" cy="100" r="3" fill="#22D3EE" />
                  {/* Eyebrows raised for Question marker */}
                  <path d="M 170 90 Q 180 80 190 90" fill="none" stroke="#22D3EE" strokeWidth="2.5" />
                  <path d="M 210 90 Q 220 80 230 90" fill="none" stroke="#22D3EE" strokeWidth="2.5" />
                  {/* Head Pose Cube */}
                  <rect x="155" y="70" width="90" height="90" fill="none" stroke="rgba(34, 211, 238, 0.4)" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Hand Skeleton */}
                  <circle cx="280" cy="220" r="4" fill="#3B82F6" />
                  <line x1="280" y1="220" x2="270" y2="190" stroke="#3B82F6" strokeWidth="2" />
                  <line x1="280" y1="220" x2="290" y2="185" stroke="#3B82F6" strokeWidth="2" />
                  <line x1="280" y1="220" x2="305" y2="195" stroke="#3B82F6" strokeWidth="2" />
                  <line x1="280" y1="220" x2="315" y2="210" stroke="#3B82F6" strokeWidth="2" />
                  <circle cx="270" cy="190" r="3" fill="#F8FAFC" />
                  <circle cx="290" cy="185" r="3" fill="#F8FAFC" />
                  <circle cx="305" cy="195" r="3" fill="#F8FAFC" />
                  <circle cx="315" cy="210" r="3" fill="#F8FAFC" />
                </svg>

                {/* Evidence Metrics Badges */}
                <div className="absolute bottom-3 left-3 right-3 grid grid-cols-4 gap-1.5 font-mono text-[10px] z-20">
                  <div className="p-1.5 rounded-lg bg-[#0F172A]/90 border border-[#3B82F6]/40 text-center">
                    <span className="text-[#94A3B8] block text-[9px]">HANDS</span>
                    <span className="font-bold text-[#3B82F6]">94%</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-[#0F172A]/90 border border-[#22D3EE]/40 text-center">
                    <span className="text-[#94A3B8] block text-[9px]">FACE / NMM</span>
                    <span className="font-bold text-[#22D3EE]">89%</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-[#0F172A]/90 border border-[#1E293B] text-center">
                    <span className="text-[#94A3B8] block text-[9px]">TEMPORAL</span>
                    <span className="font-bold text-purple-400">91%</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-[#0F172A]/90 border border-[#10B981]/40 text-center">
                    <span className="text-[#94A3B8] block text-[9px]">CONFIDENCE</span>
                    <span className="font-bold text-[#10B981]">92%</span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Summary */}
              <div className="mt-3 p-3 rounded-xl bg-[#111827] border border-[#1E293B] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#94A3B8] uppercase">Detected Interpretation</span>
                  <p className="text-xs font-bold text-white">"Are you going to school?" (Question Mode)</p>
                </div>
                <button
                  onClick={() => {
                    loadDemoScenario('QUESTION');
                    setActiveTab('live-demo');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#3B82F6]/20 hover:bg-[#3B82F6]/30 text-[#22D3EE] text-xs font-semibold border border-[#3B82F6]/40 transition-colors"
                >
                  Open Live View
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE PROBLEM — MANUAL ONLY VS MANUAL + NON-MANUAL */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#22D3EE] px-3 py-1 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/30">
            The Communication Problem
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            Sign Language Is More Than Hand Movements Alone
          </h2>
          <p className="text-sm sm:text-base text-[#CBD5E1] mt-3 leading-relaxed">
            Traditional computer vision models focus solely on manual hand shape. But in Indian Sign Language (ISL), grammatical meaning crucially depends on non-manual markers: facial expression, eyebrow movement, head orientation, and temporal context.
          </p>
        </div>

        {/* Visual Comparison: MANUAL ONLY vs MANUAL + NON-MANUAL CUES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card A: Manual Only */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] border border-[#EF4444]/30 relative">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EF4444]/10 text-[#EF4444] text-xs font-mono font-bold mb-4 border border-[#EF4444]/30">
              TRADITIONAL: MANUAL ONLY
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Isolated Hand Gesture Recognition</h3>
            <p className="text-sm text-[#CBD5E1] mb-6 leading-relaxed">
              Analyzes hand shape and trajectory in isolation. Completely blind to facial interrogative markers, negation head turns, and emphasis intensity.
            </p>

            <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0F172A] border border-[#1E293B]">
                <span>Hand Shape: YOU GO SCHOOL</span>
                <span className="text-[#94A3B8]">Single Signal</span>
              </div>
              <div className="text-center text-[#EF4444] font-bold">↓ Blind Guesswork ↓</div>
              <div className="p-2.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] font-bold text-center">
                Flat Translation: "You go school." (Missing question & negation intent)
              </div>
            </div>
          </div>

          {/* Card B: Manual + Non-Manual Cues */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] border border-[#22D3EE]/40 relative shadow-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#22D3EE]/10 text-[#22D3EE] text-xs font-mono font-bold mb-4 border border-[#22D3EE]/40">
              ISLENSE: MANUAL + NON-MANUAL CUES
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Hands + Face + Head + Context</h3>
            <p className="text-sm text-[#CBD5E1] mb-6 leading-relaxed">
              Fuses hand geometry with real 3D face mesh angles, eyebrow displacement ratios, head kinematics, and temporal context.
            </p>

            <div className="p-4 rounded-xl bg-[#111827] border border-[#3B82F6]/30 space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-lg bg-[#0F172A] border border-[#3B82F6]/30 text-[#3B82F6]">
                  ✓ Hands: YOU GO SCHOOL
                </div>
                <div className="p-2 rounded-lg bg-[#0F172A] border border-[#22D3EE]/30 text-[#22D3EE]">
                  ✓ Face: Raised Eyebrows (89%)
                </div>
              </div>
              <div className="text-center text-[#22D3EE] font-bold">↓ Multi-Signal Fusion ↓</div>
              <div className="p-2.5 rounded-lg bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-white font-bold text-center">
                Accurate Syntax: "Are you going to school?" (Interrogative Question)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ISLENSE DIFFERENTIATOR — THREE PILLARS */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#3B82F6] px-3 py-1 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30">
            Core Innovation
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            Three Pillars of ISLENSE Intelligence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-[#3B82F6]/60 transition-all">
            <div className="text-3xl font-black font-mono text-[#3B82F6] mb-3">01</div>
            <h3 className="text-xl font-bold text-white mb-2">Manual Signals</h3>
            <p className="text-xs text-[#CBD5E1] leading-relaxed mb-4">
              Hand geometry, finger flexion states, palm orientation vectors, and trajectory motion envelopes tracked at 30+ FPS.
            </p>
            <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[#22D3EE]">
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">21 Joints / Hand</span>
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">Kinematics</span>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#22D3EE]/60 transition-all">
            <div className="text-3xl font-black font-mono text-[#22D3EE] mb-3">02</div>
            <h3 className="text-xl font-bold text-white mb-2">Non-Manual Grammar</h3>
            <p className="text-xs text-[#CBD5E1] leading-relaxed mb-4">
              Facial expression action units, eyebrow displacement ratios, head roll/yaw degrees, and nod thrusts that modulate linguistic syntax.
            </p>
            <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[#3B82F6]">
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">468 Face Points</span>
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">Head Pose (Roll/Yaw)</span>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#10B981]/60 transition-all">
            <div className="text-3xl font-black font-mono text-[#10B981] mb-3">03</div>
            <h3 className="text-xl font-bold text-white mb-2">Confidence-Aware Fusion</h3>
            <p className="text-xs text-[#CBD5E1] leading-relaxed mb-4">
              Combines available multi-modal evidence instead of blindly guessing. Suppresses output if signals are occluded or noisy (&lt;70%).
            </p>
            <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[#10B981]">
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">Anti-Hallucination</span>
              <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#1E293B]">Zero Blind Guessing</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS PIPELINE */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#22D3EE] px-3 py-1 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/30">
            Pipeline Visualization
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            End-to-End Processing Architecture
          </h2>
          <p className="text-sm text-[#CBD5E1] mt-2">
            Click on any pipeline stage to inspect the computer vision and linguistic mechanics.
          </p>
        </div>

        {/* Pipeline Stage Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
          {pipelineStages.map((stg, idx) => (
            <button
              key={idx}
              onClick={() => setActivePipelineStep(idx)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                activePipelineStep === idx
                  ? 'bg-[#0F172A] border-[#22D3EE] ring-1 ring-[#22D3EE]/40 text-white'
                  : 'bg-[#111827] border-[#1E293B] hover:border-[#3B82F6]/50 text-[#94A3B8]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono font-bold">STEP 0{idx + 1}</span>
                {activePipelineStep === idx && <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-ping" />}
              </div>
              <p className="text-[11px] font-bold truncate">{stg.title}</p>
            </button>
          ))}
        </div>

        {/* Active Stage Detailed Breakdown Panel */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] border border-[#1E293B] relative overflow-hidden shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-4 mb-4">
            <div>
              <span className="text-xs font-mono text-[#22D3EE] uppercase font-bold">
                STAGE 0{activePipelineStep + 1} DEEP DIVE
              </span>
              <h3 className="text-2xl font-extrabold text-white mt-1">
                {pipelineStages[activePipelineStep].title}
              </h3>
              <span className="text-xs text-[#94A3B8]">
                {pipelineStages[activePipelineStep].subtitle}
              </span>
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#3B82F6]/30 text-xs font-mono text-[#22D3EE] self-start md:self-auto">
              Technology: {pipelineStages[activePipelineStep].tech}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-3xl">
            {pipelineStages[activePipelineStep].desc}
          </p>
        </div>
      </section>

      {/* 5. APPLICATIONS */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#10B981] px-3 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/30">
            Real-World Impact
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            Built for High-Stakes Indian Ecosystems
          </h2>
          <p className="text-sm text-[#CBD5E1] mt-2">
            Deployable across education, healthcare, judiciary, and public infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((app, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-[#3B82F6]/50 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#111827] border border-[#1E293B] flex items-center justify-center">
                  {app.icon}
                </div>
                <h3 className="text-lg font-bold text-white">{app.title}</h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">{app.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CONFIDENCE TIERS EXPLANATION */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B] px-3 py-1 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30">
            Safety & Transparency
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
            Confidence-Aware Scoring Tiers
          </h2>
          <p className="text-sm text-[#CBD5E1] mt-2">
            Transparent threshold guardrails prevent dangerous AI hallucinations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#22D3EE]/40">
            <span className="px-2 py-0.5 rounded bg-[#22D3EE]/15 text-[#22D3EE] font-bold border border-[#22D3EE]/30 inline-block mb-2">
              HIGH (≥90%)
            </span>
            <h4 className="text-sm font-bold text-white mb-1 font-sans">Full Confidence</h4>
            <p className="text-xs text-[#CBD5E1] font-sans leading-relaxed">
              Clear manual hand shape and strong facial grammar synchronization. Translates immediately with voice read-out.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#F59E0B]/40">
            <span className="px-2 py-0.5 rounded bg-[#F59E0B]/15 text-[#F59E0B] font-bold border border-[#F59E0B]/30 inline-block mb-2">
              MEDIUM (70–89%)
            </span>
            <h4 className="text-sm font-bold text-white mb-1 font-sans">Acceptable Evidence</h4>
            <p className="text-xs text-[#CBD5E1] font-sans leading-relaxed">
              Valid manual gesture with moderate facial grammar alignment. Outputs translation with visual verification badge.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#EF4444]/40">
            <span className="px-2 py-0.5 rounded bg-[#EF4444]/15 text-[#EF4444] font-bold border border-[#EF4444]/30 inline-block mb-2">
              LOW (&lt;70%)
            </span>
            <h4 className="text-sm font-bold text-white mb-1 font-sans">Output Suppressed</h4>
            <p className="text-xs text-[#CBD5E1] font-sans leading-relaxed">
              Ambiguous or partially occluded signals. Safely prompts the user to repeat the sign rather than guessing blindly.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B]">
            <span className="px-2 py-0.5 rounded bg-[#111827] text-[#94A3B8] font-bold border border-[#1E293B] inline-block mb-2">
              INSUFFICIENT EVIDENCE
            </span>
            <h4 className="text-sm font-bold text-white mb-1 font-sans">No Guessing</h4>
            <p className="text-xs text-[#CBD5E1] font-sans leading-relaxed">
              No signer or disconnected vision engine. Displays "—" instead of inventing fake live percentages.
            </p>
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-8 sm:p-14 rounded-3xl bg-[#0F172A] border border-[#3B82F6]/40 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-[#3B82F6]/15 rounded-full blur-[100px] pointer-events-none" />

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4 relative z-10">
            "Communication deserves more than a guess."
          </h2>
          <p className="text-sm sm:text-base text-[#CBD5E1] max-w-xl mx-auto mb-8 relative z-10 leading-relaxed">
            Experience Indian Sign Language intelligence combining hand kinematics with non-manual facial grammar and confidence guardrails.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 relative z-10">
            <button
              onClick={() => setActiveTab('live-demo')}
              className="flex items-center gap-2 px-8 py-4 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-base font-bold shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>START RECOGNITION</span>
            </button>
            <button
              onClick={() => setIsJudgeDemoOpen(true)}
              className="flex items-center gap-2 px-7 py-4 rounded-xl bg-[#111827] border border-[#1E293B] hover:border-[#22D3EE] text-white hover:text-[#22D3EE] text-base font-semibold transition-all"
            >
              <Sparkles className="w-5 h-5 text-[#22D3EE]" />
              <span>TRY JUDGE DEMO</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
