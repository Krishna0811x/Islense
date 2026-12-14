export type IndianRegion = 
  | 'Delhi NCR'
  | 'North India'
  | 'West India'
  | 'South India'
  | 'East India'
  | 'Custom';

export interface RegionalProfile {
  region: IndianRegion;
  displayName: string;
  description: string;
  dialectNotes: string;
  headTiltSensitivity: number;    // 0.5 - 2.0 multiplier
  eyebrowSensitivity: number;     // 0.5 - 2.0 multiplier
  motionSpeedMultiplier: number;  // 0.5 - 2.0 multiplier
  gestureScale: number;           // Hand spatial range
  calibrationConfidence: number;  // e.g. 87%
  sampleSignsRequired: number;    // e.g. 3
}

export interface CalibrationStep {
  stepIndex: number;
  title: string;
  description: string;
  targetPrompt: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}
