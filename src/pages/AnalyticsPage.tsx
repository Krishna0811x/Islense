import React from 'react';
import { supabaseAdapter } from '../adapters/SupabaseAdapter';
import {
  BarChart3,
  Database,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AnalyticsPage: React.FC = () => {
  const { setActiveTab } = useApp();
  const isConnected = supabaseAdapter.isConnected;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E293B] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#22D3EE]">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Telemetry & Analytics
              </h1>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5">
                Longitudinal metrics tracking manual kinematics, facial action units, and recognition sessions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#1E293B] font-mono text-xs text-[#94A3B8]">
          <Database className="w-4 h-4 text-[#3B82F6]" />
          <span>Storage: {isConnected ? 'Supabase Connected' : 'Local Session Memory'}</span>
        </div>
      </div>

      {/* Honest Development / Empty State */}
      <div className="p-12 sm:p-16 rounded-3xl bg-[#0F172A] border border-[#1E293B] text-center space-y-5 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-[#111827] border border-[#1E293B] flex items-center justify-center text-[#22D3EE] mx-auto shadow-inner">
          <BarChart3 className="w-8 h-8 text-[#3B82F6]" />
        </div>

        <div className="space-y-2 max-w-lg mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-xs font-mono text-[#22D3EE]">
            <span>ANALYTICS — STILL IN DEVELOPMENT</span>
          </div>
          <h3 className="text-2xl font-black text-white">
            No Historical Sessions Recorded Yet
          </h3>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            Historical analytics will appear after real recognition sessions are recorded. All session metrics are tracked locally during live recognition.
          </p>
        </div>

        {/* Feature Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-4 text-left font-mono text-xs">
          <div className="p-4 rounded-2xl bg-[#111827] border border-[#1E293B] space-y-1">
            <span className="text-[10px] uppercase text-[#94A3B8] block">Session Logs</span>
            <strong className="text-white block">Real-Time Ingestion</strong>
            <p className="text-[#64748B] text-[11px]">Records verified manual gestures and NMM action units.</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#111827] border border-[#1E293B] space-y-1">
            <span className="text-[10px] uppercase text-[#94A3B8] block">Grammar Breakdown</span>
            <strong className="text-white block">Facial Cue Distribution</strong>
            <p className="text-[#64748B] text-[11px]">Aggregates Question, Negation, and Emphasis occurrence rates.</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#111827] border border-[#1E293B] space-y-1">
            <span className="text-[10px] uppercase text-[#94A3B8] block">Confidence Tiers</span>
            <strong className="text-white block">Audit Trail</strong>
            <p className="text-[#64748B] text-[11px]">Stores High, Medium, Low, and Insufficient Evidence timestamps.</p>
          </div>
        </div>

        <div className="pt-4 flex justify-center">
          <button
            onClick={() => setActiveTab('live-demo')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-bold shadow-lg transition-all"
          >
            <span>Start Live Recognition Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
