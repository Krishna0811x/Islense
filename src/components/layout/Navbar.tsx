import React, { useState } from 'react';
import { useApp, NavTab } from '../../context/AppContext';
import { useRecognition } from '../../context/RecognitionContext';
import {
  Eye,
  Video,
  GraduationCap,
  Sparkles,
  Sliders,
  BarChart3,
  Cpu,
  Target,
  Menu,
  X,
  SunMoon,
  Type,
  Volume2,
  VolumeX,
  Play,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    soundEnabled,
    setSoundEnabled,
    setIsJudgeDemoOpen,
  } = useApp();

  const { state, toggleDemoMode } = useRecognition();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Eye className="w-4 h-4" /> },
    { id: 'live-demo', label: 'Live Recognition', icon: <Video className="w-4 h-4" /> },
    { id: 'learn', label: 'Learn', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'practice', label: 'Practice', icon: <Target className="w-4 h-4" /> },
    { id: 'interpreter-assist', label: 'Interpreter', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'how-it-works', label: 'Technology', icon: <Cpu className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070B14]/95 backdrop-blur-md border-b border-[#1E293B] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative w-9 h-9 rounded-xl bg-[#0F172A] border border-[#3B82F6]/40 flex items-center justify-center shadow-md group-hover:border-[#22D3EE] transition-all">
            <svg
              className="w-5 h-5 text-[#22D3EE] relative z-10"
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
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-wider text-lg bg-gradient-to-r from-white via-slate-100 to-[#22D3EE] bg-clip-text text-transparent">
                ISLENSE
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#3B82F6]/20 text-[#22D3EE] font-mono border border-[#3B82F6]/30 font-semibold">
                AI
              </span>
            </div>
            <span className="text-[9px] text-[#94A3B8] tracking-widest uppercase font-medium -mt-0.5">
              See Beyond the Sign
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#0F172A] text-[#22D3EE] border border-[#3B82F6]/40 shadow-sm'
                    : 'text-[#CBD5E1] hover:text-white hover:bg-[#0F172A]/50'
                }`}
              >
                <span className={isActive ? 'text-[#22D3EE]' : 'text-[#94A3B8]'}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}

          {/* Secondary: Calibration Link */}
          <button
            onClick={() => setActiveTab('calibration')}
            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'calibration'
                ? 'bg-[#0F172A] text-[#22D3EE] border border-[#3B82F6]/40 shadow-sm'
                : 'text-[#94A3B8] hover:text-white hover:bg-[#0F172A]/50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Calibration</span>
          </button>
        </nav>

        {/* Right Section: Status, Accessibility, CTAs */}
        <div className="flex items-center gap-2.5">
          {/* Tracking / Demo Status Indicator */}
          <button
            onClick={() => toggleDemoMode(!state.isDemoMode)}
            title={state.isDemoMode ? 'Click to switch to Live Camera Mode' : 'Click to enable Demo Mode'}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0F172A] border border-[#1E293B] hover:border-[#3B82F6] text-[11px] font-mono transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                state.isDemoMode
                  ? 'bg-[#22D3EE] animate-pulse'
                  : state.isTracking
                    ? 'bg-[#10B981] animate-ping'
                    : 'bg-[#94A3B8]'
              }`}
            />
            <span className="text-[#CBD5E1]">
              {state.isDemoMode
                ? 'DEMO MODE'
                : state.isTracking
                  ? 'CV STREAMING'
                  : 'STANDBY'}
            </span>
          </button>

          {/* Accessibility Quick Toggles */}
          <div className="hidden md:flex items-center border-l border-[#1E293B] pl-2.5 ml-1 gap-1">
            <button
              onClick={() => setHighContrast(prev => !prev)}
              title="Toggle High Contrast"
              className={`p-2 rounded-lg text-xs transition-colors ${
                highContrast
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#94A3B8] hover:bg-[#0F172A] hover:text-white'
              }`}
            >
              <SunMoon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setLargeText(prev => !prev)}
              title="Toggle Large Text"
              className={`p-2 rounded-lg text-xs transition-colors ${
                largeText
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#94A3B8] hover:bg-[#0F172A] hover:text-white'
              }`}
            >
              <Type className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSoundEnabled(prev => !prev)}
              title="Toggle Audio Read-Out"
              className={`p-2 rounded-lg text-xs transition-colors ${
                soundEnabled
                  ? 'text-[#22D3EE] hover:bg-[#0F172A]'
                  : 'text-[#94A3B8] hover:bg-[#0F172A]'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Judge Demo Trigger */}
          <button
            onClick={() => setIsJudgeDemoOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F172A] border border-[#22D3EE]/40 text-xs font-semibold text-[#22D3EE] hover:border-[#22D3EE] transition-all shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>Judge Demo</span>
          </button>

          {/* Primary CTA: Start Recognition */}
          <button
            onClick={() => {
              setActiveTab('live-demo');
              toggleDemoMode(false);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-blue-600 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Start Recognition</span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="xl:hidden p-2 rounded-xl bg-[#0F172A] border border-[#1E293B] text-[#CBD5E1] hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#070B14] border-b border-[#1E293B] p-4 space-y-2 animate-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                  activeTab === item.id
                    ? 'bg-[#0F172A] text-[#22D3EE] border-[#3B82F6]/50 font-bold'
                    : 'bg-[#0F172A]/50 text-[#CBD5E1] border-[#1E293B]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

            <button
              onClick={() => {
                setActiveTab('calibration');
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                activeTab === 'calibration'
                  ? 'bg-[#0F172A] text-[#22D3EE] border-[#3B82F6]/50 font-bold'
                  : 'bg-[#0F172A]/50 text-[#CBD5E1] border-[#1E293B]'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Calibration</span>
            </button>
          </div>

          <button
            onClick={() => {
              setIsJudgeDemoOpen(true);
              setMobileMenuOpen(false);
            }}
            className="w-full py-2.5 rounded-xl bg-[#0F172A] border border-[#22D3EE]/40 text-xs font-bold text-[#22D3EE] flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Judge Demo</span>
          </button>
        </div>
      )}
    </header>
  );
};
