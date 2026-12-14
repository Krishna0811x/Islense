/**
 * Deterministic Demo Scenarios
 * Isolated inside src/demo/ as required by architectural guidelines.
 * Uses ZERO Math.random(). All metrics and coordinates are deterministic.
 */

import {
  ConfidenceTier,
  HandOrientation,
  MotionDirection,
  NmmCueType,
  Point3D,
  RecognitionState,
  VisionFrameState,
} from '../types/state';

export type DemoScenarioId =
  | 'QUESTION'
  | 'NEGATION'
  | 'EMPHASIS'
  | 'LOW_CONFIDENCE'
  | 'INTERPRETER_ALERT'
  | 'HEALTHCARE';

export interface DemoScenarioDefinition {
  id: DemoScenarioId;
  name: string;
  badge: string;
  description: string;
  rawGloss: string;
  manualScore: number;
  nmmScore: number;
  temporalScore: number;
  contextScore: number;
  overallScore: number;
  tier: ConfidenceTier;
  dominantNmm: NmmCueType;
  headTilt: number;
  headRotation: number;
  eyebrowRaise: number;
  handOrientation: HandOrientation;
  motionDirection: MotionDirection;
  motionTimeline: string[];
  finalTranslation: string;
  explanation: string;
  isLowConfidence: boolean;
  recommendation: 'PROCEED' | 'REPEAT' | 'IMPROVE_POSITION' | 'WAIT_FOR_EVIDENCE';
}

export const DETERMINISTIC_DEMO_SCENARIOS: Record<DemoScenarioId, DemoScenarioDefinition> = {
  QUESTION: {
    id: 'QUESTION',
    name: 'Question Grammar (Raised Eyebrows + Forward Tilt)',
    badge: 'NMM Interrogative',
    description: 'Signer performs "YOU GO SCHOOL" with raised eyebrows and forward tilt, converting the statement into a polar question.',
    rawGloss: 'YOU GO SCHOOL',
    manualScore: 94,
    nmmScore: 89,
    temporalScore: 91,
    contextScore: 90,
    overallScore: 92,
    tier: 'HIGH',
    dominantNmm: 'QUESTION',
    headTilt: 12,
    headRotation: -4,
    eyebrowRaise: 0.44,
    handOrientation: 'PALM',
    motionDirection: 'FORWARD',
    motionTimeline: ['OPEN PALM', 'MOVE FORWARD', 'HOLD POINT'],
    finalTranslation: 'Are you going to school?',
    explanation: 'Manual gloss YOU GO SCHOOL combined with 89% confidence Question NMM reconstructs interrogative syntax.',
    isLowConfidence: false,
    recommendation: 'PROCEED',
  },
  NEGATION: {
    id: 'NEGATION',
    name: 'Negation Grammar (Head Shake + Brow Furrow)',
    badge: 'NMM Negation',
    description: 'Signer performs "YOU GO SCHOOL" with side-to-side head rotation and furrowed brows, expressing negative syntax without a manual NOT sign.',
    rawGloss: 'YOU GO SCHOOL',
    manualScore: 94,
    nmmScore: 91,
    temporalScore: 92,
    contextScore: 88,
    overallScore: 92,
    tier: 'HIGH',
    dominantNmm: 'NEGATION',
    headTilt: -2,
    headRotation: 18,
    eyebrowRaise: 0.18,
    handOrientation: 'SIDE',
    motionDirection: 'LEFT',
    motionTimeline: ['OPEN PALM', 'MOVE LEFT-RIGHT', 'PALM DOWN'],
    finalTranslation: 'You are not going to school.',
    explanation: 'Head yaw oscillation and furrowed brows indicate syntactic negation in Indian Sign Language.',
    isLowConfidence: false,
    recommendation: 'PROCEED',
  },
  EMPHASIS: {
    id: 'EMPHASIS',
    name: 'Emphasis / Imperative (Head Thrust + High Velocity)',
    badge: 'NMM Emphasis',
    description: 'Signer emphasizes "You ARE going to school!" with an assertive downward head nod and firm kinematic stop.',
    rawGloss: 'YOU GO SCHOOL',
    manualScore: 95,
    nmmScore: 90,
    temporalScore: 94,
    contextScore: 89,
    overallScore: 93,
    tier: 'HIGH',
    dominantNmm: 'EMPHASIS',
    headTilt: 0,
    headRotation: 0,
    eyebrowRaise: 0.38,
    handOrientation: 'PALM',
    motionDirection: 'DOWN',
    motionTimeline: ['OPEN PALM', 'STRONG THRUST DOWN', 'HOLD'],
    finalTranslation: 'You ARE going to school!',
    explanation: 'Firm nod and accelerated signing velocity triggers emphasis syntactic reconstruction.',
    isLowConfidence: false,
    recommendation: 'PROCEED',
  },
  LOW_CONFIDENCE: {
    id: 'LOW_CONFIDENCE',
    name: 'Low Confidence Safety Guardrail (<70%)',
    badge: 'Safety Guard Active',
    description: 'Simulates hand occlusion / rapid motion blur where ISLENSE transparently refuses to hallucinate or guess blindly.',
    rawGloss: 'YOU GO SCHOOL',
    manualScore: 61,
    nmmScore: 55,
    temporalScore: 58,
    contextScore: 65,
    overallScore: 60,
    tier: 'LOW',
    dominantNmm: 'NEUTRAL',
    headTilt: 28,
    headRotation: -32,
    eyebrowRaise: 0.15,
    handOrientation: 'BACK',
    motionDirection: 'STATIC',
    motionTimeline: ['PARTIAL HAND', 'UNKNOWN JITTER'],
    finalTranslation: 'Low confidence — please repeat sign.',
    explanation: 'Overall multi-signal confidence (60%) is below the 70% threshold. Output suppressed to avoid false communication in healthcare/legal settings.',
    isLowConfidence: true,
    recommendation: 'REPEAT',
  },
  INTERPRETER_ALERT: {
    id: 'INTERPRETER_ALERT',
    name: 'Interpreter Co-Pilot Micro-Cue Alert',
    badge: 'Co-Pilot Alert',
    description: 'Flags a subtle interrogative eyebrow raise that a human interpreter in rapid translation might miss.',
    rawGloss: 'MEET TOMORROW',
    manualScore: 91,
    nmmScore: 88,
    temporalScore: 89,
    contextScore: 90,
    overallScore: 90,
    tier: 'HIGH',
    dominantNmm: 'QUESTION',
    headTilt: 8,
    headRotation: -3,
    eyebrowRaise: 0.40,
    handOrientation: 'PALM',
    motionDirection: 'UP',
    motionTimeline: ['INDEX EXTEND', 'MOVE UP', 'OPEN PALM'],
    finalTranslation: 'Shall we meet tomorrow?',
    explanation: 'AI Co-Pilot flagged subtle question eyebrow raise to assist human interpreter precision.',
    isLowConfidence: false,
    recommendation: 'PROCEED',
  },
  HEALTHCARE: {
    id: 'HEALTHCARE',
    name: 'Healthcare Emergency Sign',
    badge: 'Emergency Domain',
    description: 'High-urgency medical triage sign "HELP NEED" with imperative emphasis markers.',
    rawGloss: 'HELP NEED',
    manualScore: 96,
    nmmScore: 92,
    temporalScore: 93,
    contextScore: 95,
    overallScore: 94,
    tier: 'HIGH',
    dominantNmm: 'EMPHASIS',
    headTilt: 4,
    headRotation: 2,
    eyebrowRaise: 0.42,
    handOrientation: 'PALM',
    motionDirection: 'FORWARD',
    motionTimeline: ['DOUBLE PALM CHEST', 'FORWARD EXTEND', 'HOLD'],
    finalTranslation: 'I need urgent medical help right now!',
    explanation: 'Emergency gloss HELP NEED elevated to urgent medical priority via NMM emphasis markers.',
    isLowConfidence: false,
    recommendation: 'PROCEED',
  },
};

/**
 * Deterministic Landmark Point Clouds
 * Generates exact reproducible coordinates for canvas rendering in demo mode.
 */
export function getDeterministicDemoLandmarks(scenarioId: DemoScenarioId) {
  const scenario = DETERMINISTIC_DEMO_SCENARIOS[scenarioId] || DETERMINISTIC_DEMO_SCENARIOS.QUESTION;
  const faceLandmarks: Point3D[] = [];
  const faceCenter = { x: 0.5, y: 0.35 };

  // 468 deterministic face mesh points
  for (let i = 0; i < 468; i++) {
    const angle = (i / 468) * Math.PI * 2;
    const rX = 0.12 * (1 + 0.08 * Math.cos(i * 0.1));
    const rY = 0.16 * (1 + 0.04 * Math.sin(i * 0.1));

    let yOffset = 0;
    if (i >= 70 && i <= 107) {
      yOffset = -scenario.eyebrowRaise * 0.03;
    }

    const tiltRad = (scenario.headTilt * Math.PI) / 180;
    const unrotatedX = rX * Math.cos(angle);
    const unrotatedY = rY * Math.sin(angle) + yOffset;

    const x = faceCenter.x + unrotatedX * Math.cos(tiltRad) - unrotatedY * Math.sin(tiltRad) + (scenario.headRotation / 90) * 0.02;
    const y = faceCenter.y + unrotatedX * Math.sin(tiltRad) + unrotatedY * Math.cos(tiltRad);

    faceLandmarks.push({ x, y, z: 0 });
  }

  // Key explicit landmarks
  faceLandmarks[1] = { x: faceCenter.x + (scenario.headRotation / 90) * 0.04, y: faceCenter.y, z: -0.05 };
  faceLandmarks[33] = { x: faceCenter.x - 0.06, y: faceCenter.y - 0.04, z: 0 };
  faceLandmarks[263] = { x: faceCenter.x + 0.06, y: faceCenter.y - 0.04, z: 0 };
  faceLandmarks[10] = { x: faceCenter.x, y: faceCenter.y - 0.15, z: 0 };
  faceLandmarks[152] = { x: faceCenter.x, y: faceCenter.y + 0.16, z: 0 };
  faceLandmarks[107] = { x: faceCenter.x - 0.05, y: faceCenter.y - 0.07 - scenario.eyebrowRaise * 0.03, z: -0.02 };
  faceLandmarks[336] = { x: faceCenter.x + 0.05, y: faceCenter.y - 0.07 - scenario.eyebrowRaise * 0.03, z: -0.02 };

  // Right Hand (21 points)
  const rightHandLandmarks: Point3D[] = [];
  const handBase = { x: 0.65, y: 0.72 };
  rightHandLandmarks.push({ x: handBase.x, y: handBase.y, z: 0 });
  for (let f = 0; f < 5; f++) {
    for (let j = 1; j <= 4; j++) {
      rightHandLandmarks.push({
        x: handBase.x + (f * 0.012 - 0.024) * j,
        y: handBase.y - (0.032 - (f === 0 ? 0.01 : 0)) * j,
        z: 0,
      });
    }
  }

  // Left Hand (21 points)
  const leftHandLandmarks: Point3D[] = [];
  const leftBase = { x: 0.35, y: 0.72 };
  leftHandLandmarks.push({ x: leftBase.x, y: leftBase.y, z: 0 });
  for (let f = 0; f < 5; f++) {
    for (let j = 1; j <= 4; j++) {
      leftHandLandmarks.push({
        x: leftBase.x + (f * 0.012 - 0.024) * j,
        y: leftBase.y - (0.032 - (f === 0 ? 0.01 : 0)) * j,
        z: 0,
      });
    }
  }

  return {
    faceLandmarks,
    rightHandLandmarks,
    leftHandLandmarks,
  };
}

/**
 * Creates deterministic RecognitionState for a given scenario
 */
export function buildDemoRecognitionState(scenarioId: DemoScenarioId): RecognitionState {
  const sc = DETERMINISTIC_DEMO_SCENARIOS[scenarioId] || DETERMINISTIC_DEMO_SCENARIOS.QUESTION;
  const isOccluded = scenarioId === 'LOW_CONFIDENCE';

  return {
    rawGloss: sc.rawGloss,
    manualSignal: {
      handsDetected: isOccluded ? 'NONE' : 'RIGHT',
      leftHand: null,
      rightHand: {
        detected: !isOccluded,
        handedness: 'RIGHT',
        landmarks: null,
        orientation: sc.handOrientation,
        fingers: {
          thumb: true,
          index: true,
          middle: true,
          ring: sc.handOrientation === 'PALM',
          pinky: sc.handOrientation === 'PALM',
        },
        velocity: { x: 0.02, y: 0, z: 0 },
        motionDirection: sc.motionDirection,
        stability: isOccluded ? 45 : 94,
        confidence: sc.manualScore,
      },
      gestureState: sc.motionTimeline[0] || null,
      orientation: sc.handOrientation,
      motionDirection: sc.motionDirection,
      motionTimeline: sc.motionTimeline,
      stability: isOccluded ? 45 : 94,
      confidence: sc.manualScore,
    },
    nmmSignal: {
      headTilt: sc.headTilt,
      headRotation: sc.headRotation,
      eyebrowRaise: sc.eyebrowRaise,
      faceVisibility: isOccluded ? 45 : 98,
      dominantCue: sc.dominantNmm,
      cueConfidence: sc.nmmScore,
      cues: {
        question: {
          detected: sc.dominantNmm === 'QUESTION',
          score: sc.dominantNmm === 'QUESTION' ? sc.nmmScore : 16,
          reason: 'Eyebrow raise + forward roll tilt',
        },
        negation: {
          detected: sc.dominantNmm === 'NEGATION',
          score: sc.dominantNmm === 'NEGATION' ? sc.nmmScore : 12,
          reason: 'Head yaw turn + brow furrow',
        },
        emphasis: {
          detected: sc.dominantNmm === 'EMPHASIS',
          score: sc.dominantNmm === 'EMPHASIS' ? sc.nmmScore : 14,
          reason: 'Forward nod thrust + movement acceleration',
        },
      },
      evidenceReason: sc.explanation,
    },
    fusion: {
      manualEvidence: sc.manualScore,
      nmmEvidence: sc.nmmScore,
      temporalConsistency: sc.temporalScore,
      contextEvidence: sc.contextScore,
      overallConfidence: sc.overallScore,
      tier: sc.tier,
      weights: { manual: 0.50, nmm: 0.30, temporal: 0.10, context: 0.10 },
    },
    confidence: {
      overall: sc.overallScore,
      tier: sc.tier,
      manualEvidence: sc.manualScore,
      nmmEvidence: sc.nmmScore,
      temporalEvidence: sc.temporalScore,
      contextEvidence: sc.contextScore,
      isLowConfidence: sc.isLowConfidence,
      recommendation: sc.recommendation,
    },
    reconstruction: {
      rawGloss: sc.rawGloss,
      dominantNmm: sc.dominantNmm,
      withoutNmm: 'You go school.',
      withQuestion: 'Are you going to school?',
      withNegation: 'You are not going to school.',
      withEmphasis: 'You ARE going to school!',
      finalTranslation: sc.finalTranslation,
      confidence: sc.overallScore,
      explanation: sc.explanation,
    },
    isTracking: true,
    isPaused: false,
    isDemoMode: true,
    cameraStatus: 'AI_TRACKING_ACTIVE',
    errorMessage: null,
    lastUpdatedMs: Date.now(),
  };
}
