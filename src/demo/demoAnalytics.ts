/**
 * Deterministic Analytics Preview Dataset for Demo Mode
 * Used ONLY when user explicitly previews sample analytics data in DEMO MODE.
 */

import { AnalyticsTrendPoint, CueDistributionPoint, SessionHistoryRecord } from '../types/state';

export const DETERMINISTIC_ANALYTICS_TRENDS: AnalyticsTrendPoint[] = [
  { day: 'Mon', manual: 88, nmm: 74, overall: 82 },
  { day: 'Tue', manual: 91, nmm: 79, overall: 86 },
  { day: 'Wed', manual: 89, nmm: 82, overall: 87 },
  { day: 'Thu', manual: 93, nmm: 85, overall: 90 },
  { day: 'Fri', manual: 92, nmm: 88, overall: 91 },
  { day: 'Sat', manual: 95, nmm: 90, overall: 93 },
  { day: 'Sun', manual: 94, nmm: 89, overall: 92 },
];

export const DETERMINISTIC_CUE_DISTRIBUTION: CueDistributionPoint[] = [
  { name: 'Questions (Eyebrow Raise)', value: 46, color: '#3B82F6' },
  { name: 'Negations (Head Shake)', value: 24, color: '#22D3EE' },
  { name: 'Emphasis (Head Thrust)', value: 18, color: '#10B981' },
  { name: 'Neutral Declarative', value: 12, color: '#94A3B8' },
];

export const DETERMINISTIC_SESSION_HISTORY: SessionHistoryRecord[] = [
  {
    id: 'SESS-2026-081',
    date: '2026-08-24 18:42',
    mode: 'Judge Demo Walkthrough',
    duration: '04:15',
    signsCount: 28,
    manualAccuracy: 94,
    nmmAccuracy: 89,
    overallScore: 92,
    lowConfidenceCount: 1,
    dominantCues: ['Question Cue', 'Negation Syntax', 'Emphasis'],
  },
  {
    id: 'SESS-2026-080',
    date: '2026-08-24 16:30',
    mode: 'Live CV Workspace',
    duration: '14:22',
    signsCount: 96,
    manualAccuracy: 93,
    nmmAccuracy: 88,
    overallScore: 91,
    lowConfidenceCount: 3,
    dominantCues: ['Questions', 'Declaratives'],
  },
  {
    id: 'SESS-2026-079',
    date: '2026-08-24 11:15',
    mode: 'Interpreter Co-Pilot',
    duration: '22:40',
    signsCount: 154,
    manualAccuracy: 95,
    nmmAccuracy: 91,
    overallScore: 93,
    lowConfidenceCount: 2,
    dominantCues: ['Micro-Question Alerts', 'Negation Shake'],
  },
  {
    id: 'SESS-2026-078',
    date: '2026-08-23 20:05',
    mode: 'Learn Practice Drill',
    duration: '08:50',
    signsCount: 42,
    manualAccuracy: 88,
    nmmAccuracy: 78,
    overallScore: 84,
    lowConfidenceCount: 4,
    dominantCues: ['Beginner Greetings', 'Wh-Questions'],
  },
  {
    id: 'SESS-2026-077',
    date: '2026-08-23 14:10',
    mode: 'Regional Calibration (Delhi NCR)',
    duration: '03:10',
    signsCount: 12,
    manualAccuracy: 96,
    nmmAccuracy: 92,
    overallScore: 94,
    lowConfidenceCount: 0,
    dominantCues: ['Calibration Baseline Samples'],
  },
];
