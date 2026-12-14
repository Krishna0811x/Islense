import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { RecognitionProvider } from './context/RecognitionContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AccessibilityBar } from './components/common/AccessibilityBar';
import { LandingPage } from './pages/LandingPage';
import { LiveRecognitionPage } from './pages/LiveRecognitionPage';
import { LearnPage } from './pages/LearnPage';
import { PracticePage } from './pages/PracticePage';
import { InterpreterAssistPage } from './pages/InterpreterAssistPage';
import { CalibrationPage } from './pages/CalibrationPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { JudgeDemoModal } from './pages/JudgeDemoModal';

const AppContent: React.FC = () => {
  const { activeTab } = useApp();

  const renderActivePage = () => {
    switch (activeTab) {
      case 'home':
        return <LandingPage />;
      case 'live-demo':
        return <LiveRecognitionPage />;
      case 'learn':
        return <LearnPage />;
      case 'practice':
        return <PracticePage />;
      case 'interpreter-assist':
        return <InterpreterAssistPage />;
      case 'calibration':
        return <CalibrationPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'how-it-works':
        return <TechnologyPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-[#F8FAFC]">
      <AccessibilityBar />
      <Navbar />
      <main className="flex-1">
        {renderActivePage()}
      </main>
      <Footer />
      <JudgeDemoModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <RecognitionProvider>
        <AppContent />
      </RecognitionProvider>
    </AppProvider>
  );
}

export default App;
