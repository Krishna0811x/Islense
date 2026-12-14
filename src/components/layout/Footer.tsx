import React from 'react';
import { useApp } from '../../context/AppContext';
import { Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveTab } = useApp();

  return (
    <footer className="bg-[#0B1120] border-t border-[#1E293B] mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0F172A] border border-[#3B82F6]/40 flex items-center justify-center shadow-md">
                <svg
                  className="w-5 h-5 text-[#22D3EE]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" stroke="#3B82F6" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" stroke="#22D3EE" strokeWidth="2.5" />
                  <path d="M7 12h2M15 12h2M12 7v2M12 15v2" stroke="#22D3EE" strokeWidth="2" />
                </svg>
              </div>
              <span className="font-extrabold tracking-wider text-xl bg-gradient-to-r from-white via-slate-100 to-[#22D3EE] bg-clip-text text-transparent">
                ISLENSE
              </span>
            </div>

            <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-md">
              <strong className="text-white">See Beyond the Sign.</strong> Indian Sign Language intelligence combining <span className="text-[#3B82F6]">Manual Hand Kinematics</span> + <span className="text-[#22D3EE]">Non-Manual Facial Grammar</span> + <span className="text-[#10B981]">Confidence Guardrails</span> to empower deaf accessibility and interpreter precision.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F172A] text-xs font-mono text-[#CBD5E1] border border-[#1E293B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                Hands • Face • Head • Context
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F172A] text-xs font-mono text-[#22D3EE] border border-[#3B82F6]/30">
                SIH Prototype
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-[#22D3EE] transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('live-demo')} className="hover:text-[#22D3EE] transition-colors">
                  Live Recognition
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('learn')} className="hover:text-[#22D3EE] transition-colors">
                  Learn ISL Curriculum
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('practice')} className="hover:text-[#22D3EE] transition-colors">
                  Practice Studio
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('interpreter-assist')} className="hover:text-[#22D3EE] transition-colors">
                  Interpreter Co-Pilot
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('calibration')} className="hover:text-[#22D3EE] transition-colors">
                  Regional Calibration
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('analytics')} className="hover:text-[#22D3EE] transition-colors">
                  Performance Analytics
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('how-it-works')} className="hover:text-[#22D3EE] transition-colors">
                  Technology Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Privacy & Ethical AI */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
              Privacy & Guardrails
            </h4>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              Camera processing is designed to execute locally in your browser. Raw camera video is never stored on external servers.
            </p>
            <div className="p-3.5 rounded-xl bg-[#0F172A] border border-[#1E293B] text-[11px] text-[#94A3B8] space-y-1.5">
              <div className="flex items-center gap-1.5 text-white font-semibold">
                <Lock className="w-3.5 h-3.5 text-[#10B981]" />
                Client-Side Inference
              </div>
              <p>Transparent confidence thresholds suppress blind guessing to protect high-stakes communication.</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div>
            © 2026 <span className="text-white font-medium">ISLENSE</span>. Built for Indian Sign Language accessibility.
          </div>
          <div className="flex items-center gap-6">
            <span>Client-side WebRTC & Landmark Tracking</span>
            <span>WCAG 2.1 AA Accessible</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
