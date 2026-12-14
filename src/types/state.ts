/**
 * ISLENSE State Architecture & Type Definitions
 * Strict TypeScript interfaces with nullable fields for uninitialized / disconnected engine states.
 */

// ==========================================
// 1. VISION ENGINE & LANDMARK TYPES (CODEX)
// ==========================================

export interface Point3D {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export type Handedness = 'LEFT' | 'RIGHT';
export type HandOrientation = 'PALM' | 'BACK' | 'SIDE';
export type MotionDirection = 'STATIC' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'FORWARD' | 'BACKWARD';

export interface FingerState {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
}

export interface HandState {
  detected: boolean;
  handedness: Handedness;
  landmarks: Point3D[] | null;
  orientation: HandOrientation | null;
  fingers: FingerState | null;
  velocity: { x: number; y: number; z: number } | null;
  motionDirection: MotionDirection | null;
  stability: number | null; // 0 - 100 percentage
  confidence: number | null; // 0 - 100 percentage
}

export interface FaceState {
  detected: boolean;
  landmarks: Point3D[] | null;
  eyebrowRaiseDistance: number | null; // normalized ratio 0.0 - 1.0
  eyebrowFurrowDistance: number | null;
  eyeAspectRatio: number | null;
  mouthOpenRatio: number | null;
  faceVisibility: number | null; // 0 - 100 percentage
}

export interface HeadState {
  roll: number | null;   // head tilt angle in degrees (-45 to +45)
  yaw: number | null;    // head rotation angle in degrees (-45 to +45)
  pitch: number | null;  // chin up/down in degrees (-30 to +30)
  isTiltingForward: boolean | null;
  isShaking: boolean | null;
  isNodding: boolean | null;
}

export interface PoseState {
  detected: boolean;
  landmarks: Point3D[] | null;
  shoulderAlignment: number | null;
  upperBodyPosture: 'ALIGNED' | 'LEANING_LEFT' | 'LEANING_RIGHT' | 'LEANING_FORWARD' | null;
}

export interface TemporalState {
  frameRateFps: number | null;
  timestampMs: number;
  frameIndex: number;
  movementStability: number | null; // 0 - 100
  motionHistory: MotionDirection[];
}

export interface VisionFrameState {
  timestampMs: number;
  leftHand: HandState | null;
  rightHand: HandState | null;
  face: FaceState | null;
  head: HeadState | null;
  pose: PoseState | null;
  temporal: TemporalState | null;
  hasSigner: boolean;
  rawImageWidth?: number;
  rawImageHeight?: number;
}

// ==========================================
// 2. INTELLIGENCE ENGINE TYPES (CLAUDE)
// ==========================================

export type NmmCueType = 'QUESTION' | 'NEGATION' | 'EMPHASIS' | 'NEUTRAL';
export type ConfidenceTier = 'HIGH' | 'MEDIUM' | 'LOW' | 'INSUFFICIENT EVIDENCE';

export interface ManualSignalState {
  handsDetected: 'LEFT' | 'RIGHT' | 'BOTH' | 'NONE';
  leftHand: HandState | null;
  rightHand: HandState | null;
  gestureState: string | null;
  orientation: HandOrientation | null;
  motionDirection: MotionDirection | null;
  motionTimeline: string[];
  stability: number | null;
  confidence: number | null;
}

export interface NMMState {
  headTilt: number | null;
  headRotation: number | null;
  eyebrowRaise: number | null;
  faceVisibility: number | null;
  dominantCue: NmmCueType | null;
  cueConfidence: number | null;
  cues: {
    question: { detected: boolean; score: number | null; reason?: string };
    negation: { detected: boolean; score: number | null; reason?: string };
    emphasis: { detected: boolean; score: number | null; reason?: string };
  };
  evidenceReason: string | null;
}

export interface FusionWeights {
  manual: number;    // default 0.50
  nmm: number;       // default 0.30
  temporal: number;  // default 0.10
  context: number;   // default 0.10
}

export interface FusionState {
  manualEvidence: number | null;
  nmmEvidence: number | null;
  temporalConsistency: number | null;
  contextEvidence: number | null;
  overallConfidence: number | null;
  tier: ConfidenceTier;
  weights: FusionWeights;
}

export interface ConfidenceState {
  overall: number | null;
  tier: ConfidenceTier;
  manualEvidence: number | null;
  nmmEvidence: number | null;
  temporalEvidence: number | null;
  contextEvidence: number | null;
  isLowConfidence: boolean;
  recommendation: 'PROCEED' | 'REPEAT' | 'IMPROVE_POSITION' | 'WAIT_FOR_EVIDENCE';
}

export interface ReconstructedSentence {
  rawGloss: string | null;
  dominantNmm: NmmCueType | null;
  withoutNmm: string | null;
  withQuestion: string | null;
  withNegation: string | null;
  withEmphasis: string | null;
  finalTranslation: string | null;
  confidence: number | null;
  explanation: string | null;
}

export type CameraEngineStatus =
  | 'CAMERA_OFF'
  | 'REQUESTING_PERMISSION'
  | 'LOADING_VISION_ENGINE'
  | 'READY'
  | 'AI_TRACKING_ACTIVE'
  | 'NO_SIGNER_DETECTED'
  | 'CAMERA_ERROR';

export interface RecognitionState {
  rawGloss: string | null;
  manualSignal: ManualSignalState;
  nmmSignal: NMMState;
  fusion: FusionState;
  confidence: ConfidenceState;
  reconstruction: ReconstructedSentence;
  isTracking: boolean;
  isPaused: boolean;
  isDemoMode: boolean;
  cameraStatus: CameraEngineStatus;
  errorMessage: string | null;
  lastUpdatedMs: number | null;
}

// ==========================================
// 3. CALIBRATION STATE
// ==========================================

export type IndianRegion = 
  | 'Delhi NCR'
  | 'North India'
  | 'West India'
  | 'South India'
  | 'East India'
  | 'Custom';

export interface CalibrationProfile {
  id?: string;
  region: IndianRegion;
  displayName: string;
  description: string;
  dialectNotes: string;
  headTiltSensitivity: number;   // 0.5 - 2.0 multiplier
  eyebrowSensitivity: number;    // 0.5 - 2.0 multiplier
  motionSpeedMultiplier: number; // 0.5 - 2.0 multiplier
  gestureScale: number;          // Hand spatial range
  calibrationConfidence: number | null;
  lightingQuality: 'OPTIMAL' | 'FAIR' | 'POOR' | null;
  movementStability: number | null;
  recommendedPosition: string | null;
}

export interface CalibrationState {
  currentStep: number; // 1 to 7
  totalSteps: number;
  profile: CalibrationProfile;
  isCalibrating: boolean;
  progressPercentage: number;
  isComplete: boolean;
  engineConnected: boolean;
}

// ==========================================
// 4. PRACTICE & LEARN STATE
// ==========================================

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SignCategory = 
  | 'Greetings'
  | 'Questions'
  | 'Daily Conversation'
  | 'Numbers'
  | 'Education'
  | 'Healthcare'
  | 'Banking'
  | 'Emergency';

export interface PracticeTarget {
  id: string;
  category: SignCategory;
  level: SkillLevel;
  targetText: string;
  targetGloss: string;
  expectedNmm: string;
  manualInstructions: string;
  nmmInstructions: string;
  tips: string[];
}

export type PracticePhase = 'WAITING' | 'READY' | 'DETECTING' | 'EVALUATING' | 'COMPLETED';

export interface PracticeFeedbackItem {
  type: 'SUCCESS' | 'WARNING' | 'ERROR';
  text: string;
}

export interface PracticeEvaluation {
  manualAccuracy: number | null;
  nmmAccuracy: number | null;
  temporalStability: number | null;
  overallScore: number | null;
  feedbackItems: PracticeFeedbackItem[];
  passed: boolean | null;
}

export interface PracticeState {
  target: PracticeTarget | null;
  phase: PracticePhase;
  evaluation: PracticeEvaluation | null;
  isEngineAvailable: boolean;
  streakCount: number;
  completedCount: number;
}

// ==========================================
// 5. INTERPRETER CO-PILOT TYPES
// ==========================================

export type InterpreterEventType = 
  | 'QUESTION_CUE'
  | 'NEGATION_CUE'
  | 'EMPHASIS_CUE'
  | 'HIGH_CONFIDENCE'
  | 'LOW_CONFIDENCE'
  | 'NO_SIGNER_DETECTED';

export type EventSeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';

export interface InterpreterEvent {
  id: string;
  timestamp: string;
  rawTimeMs: number;
  type: InterpreterEventType;
  title: string;
  description: string;
  confidence: number | null;
  severity: EventSeverity;
  status: 'PENDING' | 'CORRECT' | 'DISMISSED' | 'REVIEWED';
  glossContext?: string | null;
  nmmMarker?: string | null;
  evidenceReason?: string | null;
}

export interface InterpreterSessionMetrics {
  durationSeconds: number;
  totalSignsAnalyzed: number;
  questionCuesDetected: number;
  negationCuesDetected: number;
  lowConfidenceEvents: number;
  potentialMissedCues: number;
  overallConfidence: number | null;
  startTime: string;
}

// ==========================================
// 6. ANALYTICS STATE (SUPABASE ADAPTER)
// ==========================================

export interface AnalyticsTrendPoint {
  day: string;
  manual: number;
  nmm: number;
  overall: number;
}

export interface CueDistributionPoint {
  name: string;
  value: number;
  color: string;
}

export interface SessionHistoryRecord {
  id: string;
  date: string;
  mode: string;
  duration: string;
  signsCount: number;
  manualAccuracy: number | null;
  nmmAccuracy: number | null;
  overallScore: number | null;
  lowConfidenceCount: number;
  dominantCues: string[];
}

export interface AnalyticsState {
  isConnected: boolean;
  totalSessions: number;
  averageConfidence: number | null;
  manualEvidencePercentage: number | null;
  nmmEvidencePercentage: number | null;
  practiceProgressPercentage: number | null;
  questionCuesCount: number;
  negationCuesCount: number;
  lowConfidenceIncidents: number;
  performanceTrends: AnalyticsTrendPoint[];
  cueDistribution: CueDistributionPoint[];
  sessionHistory: SessionHistoryRecord[];
}
