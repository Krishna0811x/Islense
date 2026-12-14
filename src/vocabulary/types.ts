/**
 * ISLENSE 8-Sign Prototype Vocabulary Types & Contracts
 * Supported isolated prototype signs: HELLO, YES, NO, HELP, YOU, SCHOOL, GO, THANK YOU.
 */

export const SUPPORTED_ISL_GLOSSES = [
  'HELLO',
  'YES',
  'NO',
  'HELP',
  'YOU',
  'SCHOOL',
  'GO',
  'THANK YOU',
] as const;

export type ISLTargetGloss = (typeof SUPPORTED_ISL_GLOSSES)[number];

export function isSupportedGloss(label: string): label is ISLTargetGloss {
  return (SUPPORTED_ISL_GLOSSES as readonly string[]).includes(label);
}

export type VocabularyStatus =
  | 'IDLE'
  | 'STABILIZING'
  | 'RECOGNIZED'
  | 'UNSUPPORTED'
  | 'UNAVAILABLE';

export interface VocabularyDiagnostics {
  bestCandidate: ISLTargetGloss | null;
  bestScore: number;
  secondCandidate: ISLTargetGloss | null;
  secondScore: number;
  margin: number;
  meetsThreshold: boolean;
  meetsMargin: boolean;
  consecutiveFrames: number;
  requiredFrames: number;
  decision: 'ACCEPTED' | 'REJECTED_LOW_SCORE' | 'REJECTED_LOW_MARGIN' | 'STABILIZING' | 'IDLE';
  handCount: number;
  fingerExtensions: [number, number, number, number, number] | null;
  motionState: string;
}

export interface VocabularyPrediction {
  label: ISLTargetGloss | null;
  confidence: number | null; // 0..1
  stable: boolean;
  supported: boolean;
  status: VocabularyStatus;
  stabilizationProgress: number; // 0..1 (fraction of required confirmation frames)
  rawScores?: Record<ISLTargetGloss, number>;
  reason?: string;
  diagnostics?: VocabularyDiagnostics;
}

export interface IVocabularyClassifierAdapter {
  isInitialized: boolean;
  initialize(): Promise<boolean>;
  predict(frame: any): VocabularyPrediction;
  reset(): void;
  dispose(): void;
  getVocabularyList(): readonly ISLTargetGloss[];
}
