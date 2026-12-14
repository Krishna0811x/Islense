import React from 'react';
import {
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  Code2,
  Lock,
  Eye,
} from 'lucide-react';

export const TechnologyPage: React.FC = () => {
  const pipelineFlow = [
    { name: '1. CAMERA INPUT', desc: 'Webcam RGB Stream via getUserMedia API (Client-Side)' },
    { name: '2. MEDIAPIPE PIPELINE', desc: '543 3D landmarks (Hands 21×2, Face 468, Pose 33)' },
    { name: '3. GEOMETRY & KINEMATICS', desc: 'Finger flexion states, head roll tilt (°), head yaw rotation (°), eyebrow raise' },
    { name: '4. MANUAL + NMM ANALYSIS', desc: 'Rule-based syntactic action units (Questions, Negations, Emphasis)' },
    { name: '5. TEMPORAL + CONTEXT', desc: 'Motion trajectory velocity smoothing & sliding window buffers' },
    { name: '6. FUSION MATRIX', desc: 'Multi-modal weighted fusion: Manual 50% + NMM 30% + Temporal 10% + Context 10%' },
    { name: '7. CONFIDENCE GUARDRAIL', desc: 'Transparent thresholds: High (≥90%), Medium (70-89%), Low (<70% Suppressed)' },
    { name: '8. PROTOTYPE RECONSTRUCTION', desc: 'Syntactic sentence reconstruction + Web Speech API vocalization' },
  ];

  const sections = [
    {
      title: 'Browser Computer Vision',
      badge: 'Client-Side Real-Time',
      icon: <Eye className="w-5 h-5 text-[#22D3EE]" />,
      desc: 'Processes camera frames in-browser using WebAssembly and WebGL acceleration. Tracks 543 simultaneous spatial landmark coordinates (21 joints per hand, 468-point face mesh, and 33 upper body pose landmarks) with EMA jitter-reduction filters at 30+ FPS.',
    },
    {
      title: 'Non-Manual Grammar (NMM)',
      badge: 'Action Units & Head Kinematics',
      icon: <Sparkles className="w-5 h-5 text-[#3B82F6]" />,
      desc: 'Calculates mathematical Action Units: Eyebrow Raise Ratio (normalized distance between brow landmarks and eye centers), Head Roll Angle (atan2 of eye centers), and Head Yaw Rotation (nose-to-cheek horizontal asymmetry) to extract essential ISL grammatical markers.',
    },
    {
      title: 'Temporal & Context Analysis',
      badge: 'Sliding Window Kinematics',
      icon: <Layers className="w-5 h-5 text-purple-400" />,
      desc: 'Maintains a rolling temporal window over recent frames to track velocity vectors, hand motion trajectories (up, down, lateral, thrust), and inflection pauses, distinguishing intentional signing gestures from transitional movements.',
    },
    {
      title: 'Multi-Signal Fusion',
      badge: 'Calibrated Matrix',
      icon: <Cpu className="w-5 h-5 text-[#10B981]" />,
      desc: 'Fuses multi-modal evidence across manual hand shape (50%), non-manual facial grammar (30%), temporal consistency (10%), and vocabulary context (10%) using configurable sensitivity weight vectors.',
    },
    {
      title: 'Confidence Safety Guardrails',
      badge: 'Anti-Hallucination',
      icon: <ShieldCheck className="w-5 h-5 text-[#F59E0B]" />,
      desc: 'Suppresses blind guesswork when visual evidence is insufficient or occluded (<70% confidence). Prompts the signer to repeat or improve framing rather than outputting false translations in critical healthcare or legal contexts.',
    },
    {
      title: 'Privacy & Client-Side Execution',
      badge: 'Zero Server Video Storage',
      icon: <Lock className="w-5 h-5 text-[#10B981]" />,
      desc: 'Raw camera video frames never leave the user’s browser. All computer vision landmark extraction and grammatical rule evaluations execute entirely on the local device. Only anonymized derived session analytics may optionally be stored when Supabase is connected.',
    },
    {
      title: 'Real Prototype vs Future Model',
      badge: 'Engineering Transparency',
      icon: <Code2 className="w-5 h-5 text-[#22D3EE]" />,
      desc: 'Current prototype: Real browser CV + Real landmark kinematics + Rule-based NMM + Confidence fusion + Prototype sentence reconstruction. Future production roadmap: Custom trained deep spatio-temporal Transformer sequence model trained on 100,000+ continuous ISL video hours.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#22D3EE] px-3 py-1 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/30">
          Architecture & Engineering
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          How ISLENSE Works
        </h1>
        <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
          A high-performance pipeline merging client-side computer vision with non-manual linguistic grammar rules and confidence-aware safety models.
        </p>
      </div>

      {/* Honest Prototype vs Roadmap Transparency Banner */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-[#3B82F6]/30 space-y-3 shadow-md">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#22D3EE]" />
          <h3 className="text-sm font-bold text-white font-mono uppercase">
            Engineering Transparency & System Scope
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-[#111827] border border-[#10B981]/30 space-y-2">
            <span className="text-[#10B981] font-bold block">✓ CURRENT PROTOTYPE (REAL & OPERATIONAL):</span>
            <ul className="text-[#CBD5E1] space-y-1.5 font-sans">
              <li>• Real browser webcam ingestion via getUserMedia API</li>
              <li>• Real MediaPipe landmark processing & geometric normalizers</li>
              <li>• Real head roll tilt, yaw rotation, and eyebrow raise calculations</li>
              <li>• Real rule-based NMM grammar classification (Questions, Negations, Emphasis)</li>
              <li>• Real multi-signal weighted fusion & low-confidence safety guardrails</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#111827] border border-[#1E293B] space-y-2">
            <span className="text-[#22D3EE] font-bold block">🚀 FUTURE SCALING ROADMAP:</span>
            <ul className="text-[#CBD5E1] space-y-1.5 font-sans">
              <li>• Custom trained spatio-temporal Transformer sequence model</li>
              <li>• Fine-tuned bilingual Indic LLM for contextual sentence flow</li>
              <li>• Pan-India 10,000+ video corpus across 28 states & UTs</li>
              <li>• Edge TPU / WebGPU acceleration for mobile hardware</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Architecture Pipeline Flow */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-5 shadow-md">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#22D3EE]" />
          End-to-End Multi-Signal Processing Architecture
        </h3>

        <div className="space-y-2 font-mono text-xs">
          {pipelineFlow.map((step, idx) => (
            <React.Fragment key={idx}>
              <div className="p-3.5 rounded-xl bg-[#111827] border border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-[#F8FAFC]">{step.name}</span>
                <span className="text-xs text-[#94A3B8] font-sans">{step.desc}</span>
              </div>
              {idx < pipelineFlow.length - 1 && (
                <div className="text-center text-[#22D3EE] text-xs font-bold py-0.5">↓</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Deep-Dive Technical Sections */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[#22D3EE]" />
          Detailed Module Specifications
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((sec, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#0F172A] border border-[#1E293B] hover:border-[#3B82F6]/50 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-[#111827] border border-[#1E293B]">
                    {sec.icon}
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111827] text-[#22D3EE] border border-[#1E293B]">
                    {sec.badge}
                  </span>
                </div>

                <h4 className="text-base font-bold text-white">{sec.title}</h4>
                <p className="text-xs text-[#CBD5E1] leading-relaxed font-sans">{sec.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
