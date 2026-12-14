export type InterpreterEventType = 
  | 'POSSIBLE_QUESTION'
  | 'HIGH_CONFIDENCE_SIGN'
  | 'POSSIBLE_NEGATION'
  | 'NMM_MATCH'
  | 'LOW_CONFIDENCE_SIGN'
  | 'EMPHASIS_BURST'
  | 'MISSED_CUE_ALERT';

export type EventSeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';

export interface InterpreterEvent {
  id: string;
  timestamp: string;          // e.g. "09:42:11"
  rawTime: number;
  type: InterpreterEventType;
  title: string;
  description: string;
  confidence: number;
  severity: EventSeverity;
  status: 'PENDING' | 'CORRECT' | 'DISMISSED' | 'REVIEWED';
  glossContext?: string;
  nmmMarker?: string;
}

export interface SessionMetrics {
  durationSeconds: number;
  totalSignsAnalyzed: number;
  questionCuesDetected: number;
  negationCuesDetected: number;
  lowConfidenceEvents: number;
  potentialMissedCues: number;
  overallConfidence: number;
  startTime: string;
}
