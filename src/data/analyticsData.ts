export interface SessionHistoryItem {
  id: string;
  date: string;
  mode: 'LIVE DEMO' | 'CO-PILOT' | 'LEARN' | 'CALIBRATION';
  duration: string;
  signsCount: number;
  manualAccuracy: number;
  nmmAccuracy: number;
  overallScore: number;
  lowConfidenceCount: number;
  dominantCues: string[];
}

export const PERFORMANCE_TRENDS = [
  { day: 'Mon', manual: 88, nmm: 72, overall: 81, questions: 14, negations: 6, lowConf: 3 },
  { day: 'Tue', manual: 89, nmm: 75, overall: 83, questions: 18, negations: 9, lowConf: 2 },
  { day: 'Wed', manual: 91, nmm: 78, overall: 86, questions: 22, negations: 8, lowConf: 4 },
  { day: 'Thu', manual: 93, nmm: 82, overall: 88, questions: 26, negations: 12, lowConf: 1 },
  { day: 'Fri', manual: 92, nmm: 84, overall: 89, questions: 30, negations: 14, lowConf: 2 },
  { day: 'Sat', manual: 95, nmm: 87, overall: 91, questions: 35, negations: 15, lowConf: 1 },
  { day: 'Sun', manual: 94, nmm: 89, overall: 92, questions: 38, negations: 18, lowConf: 0 },
];

export const CUE_DISTRIBUTION = [
  { name: 'Question Cues', value: 42, color: '#3B82F6' },
  { name: 'Negation Cues', value: 24, color: '#22D3EE' },
  { name: 'Emphasis Markers', value: 22, color: '#10B981' },
  { name: 'Low Confidence Safe Guard', value: 12, color: '#F59E0B' },
];

export const REGIONAL_ACCURACY_COMPARISON = [
  { region: 'Delhi NCR', manual: 94, nmm: 90, overall: 92 },
  { region: 'West India', manual: 92, nmm: 88, overall: 91 },
  { region: 'North India', manual: 91, nmm: 86, overall: 89 },
  { region: 'South India', manual: 90, nmm: 85, overall: 88 },
  { region: 'East India', manual: 89, nmm: 84, overall: 87 },
];

export const SESSION_HISTORY_LOGS: SessionHistoryItem[] = [
  {
    id: 'sess-8492',
    date: '2026-08-23 18:45',
    mode: 'CO-PILOT',
    duration: '12:42',
    signsCount: 147,
    manualAccuracy: 94,
    nmmAccuracy: 89,
    overallScore: 92,
    lowConfidenceCount: 5,
    dominantCues: ['Question (18)', 'Negation (7)', 'Emphasis (12)'],
  },
  {
    id: 'sess-8491',
    date: '2026-08-23 16:20',
    mode: 'LIVE DEMO',
    duration: '08:15',
    signsCount: 84,
    manualAccuracy: 92,
    nmmAccuracy: 86,
    overallScore: 90,
    lowConfidenceCount: 3,
    dominantCues: ['Question (12)', 'Negation (5)'],
  },
  {
    id: 'sess-8490',
    date: '2026-08-23 14:10',
    mode: 'LEARN',
    duration: '15:30',
    signsCount: 65,
    manualAccuracy: 91,
    nmmAccuracy: 82,
    overallScore: 87,
    lowConfidenceCount: 4,
    dominantCues: ['Question Practice (20)', 'Healthcare (15)'],
  },
  {
    id: 'sess-8489',
    date: '2026-08-22 19:12',
    mode: 'CALIBRATION',
    duration: '04:50',
    signsCount: 18,
    manualAccuracy: 95,
    nmmAccuracy: 91,
    overallScore: 93,
    lowConfidenceCount: 0,
    dominantCues: ['Regional Delhi NCR'],
  },
  {
    id: 'sess-8488',
    date: '2026-08-22 11:05',
    mode: 'CO-PILOT',
    duration: '22:18',
    signsCount: 230,
    manualAccuracy: 93,
    nmmAccuracy: 87,
    overallScore: 91,
    lowConfidenceCount: 8,
    dominantCues: ['Question (31)', 'Negation (14)', 'Emphasis (19)'],
  },
];
