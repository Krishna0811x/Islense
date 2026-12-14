import React from 'react';
import { useRecognition } from '../context/RecognitionContext';
import { CameraView } from '../components/cv/CameraView';
import {
  Sparkles,
  ShieldCheck,
  Activity,
  Clock,
  Info,
  CheckCircle2,
} from 'lucide-react';

export const InterpreterAssistPage: React.FC = () => {
  const {
    interpreterEvents,
    sessionMetrics,
    state,
  } = useRecognition();

  const isCameraActive = state.cameraStatus === 'AI_TRACKING_ACTIVE';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-[#22D3EE]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Interpreter Co-Pilot
                </h1>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#3B82F6]/20 text-[#22D3EE] font-mono border border-[#3B82F6]/40 font-bold">
                  PROTOTYPE CO-PILOT
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
                Real-time non-manual marker assistance for human sign language interpreters.
              </p>
            </div>
          </div>
        </div>

        {/* Human-in-the-Loop Statement */}
        <div className="p-2.5 rounded-xl bg-[#0F172A] border border-[#10B981]/30 flex items-center gap-2 text-xs">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
          <span className="text-[#CBD5E1] font-mono">
            <strong className="text-white">Human-in-the-Loop:</strong> Assists interpreters without replacing human judgement.
          </span>
        </div>
      </div>

      {/* Main Split: Left Camera Viewport + Right Active Stream Prompt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Live Video Feed */}
        <div className="lg:col-span-7 space-y-4">
          <CameraView />

          {/* Session Metrics Bar (Real / Empty) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
            <div className="p-3 rounded-xl bg-[#0F172A] border border-[#1E293B]">
              <span className="text-[10px] text-[#94A3B8] uppercase block mb-1">Total Signs</span>
              <span className="text-base font-bold text-[#3B82F6]">
                {sessionMetrics.totalSignsAnalyzed > 0 ? sessionMetrics.totalSignsAnalyzed : '—'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0F172A] border border-[#1E293B]">
              <span className="text-[10px] text-[#94A3B8] uppercase block mb-1">Question Cues</span>
              <span className="text-base font-bold text-[#22D3EE]">
                {sessionMetrics.questionCuesDetected > 0 ? sessionMetrics.questionCuesDetected : '—'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0F172A] border border-[#1E293B]">
              <span className="text-[10px] text-[#94A3B8] uppercase block mb-1">Negation Cues</span>
              <span className="text-base font-bold text-[#22D3EE]">
                {sessionMetrics.negationCuesDetected > 0 ? sessionMetrics.negationCuesDetected : '—'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0F172A] border border-[#1E293B]">
              <span className="text-[10px] text-[#94A3B8] uppercase block mb-1">Live Confidence</span>
              <span className="text-base font-bold text-[#10B981]">
                {state.fusion.overallConfidence !== null ? `${state.fusion.overallConfidence}%` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Event History / Development State */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-[#1E293B] space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#22D3EE]" />
                <h3 className="text-xs font-bold text-white font-mono uppercase">
                  INTERPRETER EVENT LOG
                </h3>
              </div>
              <span className="text-[10px] font-mono text-[#94A3B8]">
                {isCameraActive ? 'MONITORING LIVE STREAM' : 'CAMERA OFF'}
              </span>
            </div>

            {interpreterEvents.length === 0 ? (
              /* Honest Empty State */
              <div className="p-8 rounded-2xl bg-[#111827] border border-[#1E293B] text-center space-y-3">
                <Clock className="w-8 h-8 text-[#94A3B8] mx-auto opacity-50" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white font-mono">NO LIVE EVENTS</h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    Live interpreter event history will appear once real recognition sessions are recorded.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B1120] border border-[#1E293B] text-[11px] font-mono text-[#22D3EE]">
                  <span>INTERPRETER CO-PILOT — STILL IN DEVELOPMENT</span>
                </div>
              </div>
            ) : (
              /* Active Events (e.g. from Demo Mode) */
              <div className="space-y-2.5">
                {interpreterEvents.map(evt => (
                  <div
                    key={evt.id}
                    className="p-3 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1.5 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#22D3EE]">{evt.type}</span>
                      <span className="text-[10px] text-[#94A3B8]">{evt.timestamp}</span>
                    </div>
                    <p className="text-[#CBD5E1] text-[11px]">{evt.description}</p>
                    <div className="flex items-center justify-between pt-1 text-[10px] text-[#94A3B8]">
                      <span>Confidence: {evt.confidence !== null ? `${evt.confidence}%` : '—'}</span>
                      <span className="text-[#10B981]">{evt.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
