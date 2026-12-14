import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type NavTab = 
  | 'home'
  | 'live-demo'
  | 'learn'
  | 'practice'
  | 'interpreter-assist'
  | 'calibration'
  | 'analytics'
  | 'how-it-works';

interface AppContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  highContrast: boolean;
  setHighContrast: (val: boolean | ((prev: boolean) => boolean)) => void;
  largeText: boolean;
  setLargeText: (val: boolean | ((prev: boolean) => boolean)) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean | ((prev: boolean) => boolean)) => void;
  showFramingGuide: boolean;
  setShowFramingGuide: (val: boolean | ((prev: boolean) => boolean)) => void;
  isJudgeDemoOpen: boolean;
  setIsJudgeDemoOpen: (val: boolean) => void;
  isDemoModeActive: boolean;
  setIsDemoModeActive: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showFramingGuide, setShowFramingGuide] = useState<boolean>(true);
  const [isJudgeDemoOpen, setIsJudgeDemoOpen] = useState<boolean>(false);
  const [isDemoModeActive, setIsDemoModeActive] = useState<boolean>(false);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  useEffect(() => {
    if (largeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [largeText]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        highContrast,
        setHighContrast,
        largeText,
        setLargeText,
        soundEnabled,
        setSoundEnabled,
        showFramingGuide,
        setShowFramingGuide,
        isJudgeDemoOpen,
        setIsJudgeDemoOpen,
        isDemoModeActive,
        setIsDemoModeActive,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
