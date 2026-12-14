export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SignCategory = 
  | 'Greetings'
  | 'Questions'
  | 'Daily Conversation'
  | 'Numbers'
  | 'Education'
  | 'Healthcare'
  | 'Banking'
  | 'Emergency'
  | 'Common Phrases';

export interface PracticeTarget {
  id: string;
  category: SignCategory;
  level: SkillLevel;
  targetText: string;             // e.g. "How are you?"
  targetGloss: string;            // e.g. "YOU HOW"
  expectedNmm: string;            // e.g. "Raised eyebrows + slight head tilt forward"
  manualInstructions: string;     // e.g. "Open flat hands moving outwards from chest"
  nmmInstructions: string;        // e.g. "Raise eyebrows 40% and tilt head slightly forward"
  tips: string[];
}

export interface PracticeEvaluation {
  manualAccuracy: number;         // 0 - 100
  nmmAccuracy: number;            // 0 - 100
  overallScore: number;           // 0 - 100
  feedbackItems: {
    type: 'SUCCESS' | 'WARNING' | 'ERROR';
    text: string;
  }[];
  passed: boolean;
}

export interface LearnUserStats {
  manualAccuracy: number;         // e.g. 91%
  nmmAccuracy: number;            // e.g. 78%
  overallScore: number;           // e.g. 86%
  certificationReadiness: number; // e.g. 82%
  practiceStreakDays: number;     // e.g. 12
  completedSignsCount: number;
}
