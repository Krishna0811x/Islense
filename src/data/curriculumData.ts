import { PracticeTarget, LearnUserStats } from '../types/learn';

export const INITIAL_USER_STATS: LearnUserStats = {
  manualAccuracy: 0,
  nmmAccuracy: 0,
  overallScore: 0,
  certificationReadiness: 0,
  practiceStreakDays: 0,
  completedSignsCount: 0,
};

/**
 * 8-Sign ISL Prototype Curriculum
 * Strictly limited to the 8 supported prototype signs: HELLO, YES, NO, HELP, YOU, SCHOOL, GO, THANK YOU.
 */
export const PRACTICE_CURRICULUM: PracticeTarget[] = [
  {
    id: 'sign-hello',
    category: 'Greetings',
    level: 'Beginner',
    targetText: 'Hello',
    targetGloss: 'HELLO',
    expectedNmm: 'Direct eye contact with pleasant neutral expression',
    manualInstructions: 'Open flat hand near temple / upper face with outward palm facing camera.',
    nmmInstructions: 'Maintain direct eye contact with a gentle neutral-to-pleased expression.',
    tips: [
      'Ensure all 5 fingers are clearly extended.',
      'Keep hand positioned at temple level in camera view.',
    ],
  },
  {
    id: 'sign-yes',
    category: 'Daily Conversation',
    level: 'Beginner',
    targetText: 'Yes',
    targetGloss: 'YES',
    expectedNmm: 'Affirmative head nod synchronization',
    manualInstructions: 'Closed fist performing active vertical nodding / pivot motion.',
    nmmInstructions: 'Slight head nod synchronized with fist vertical motion.',
    tips: [
      'Keep fist firmly closed in mid-chest space.',
      'Perform active vertical nod motion for recognition.',
    ],
  },
  {
    id: 'sign-no',
    category: 'Daily Conversation',
    level: 'Beginner',
    targetText: 'No',
    targetGloss: 'NO',
    expectedNmm: 'Head shake (yaw oscillation) with brow furrow',
    manualInstructions: 'Index and middle fingers extended with lateral shaking motion or pinching.',
    nmmInstructions: 'Side-to-side head shake (yaw oscillation) with slightly furrowed brow.',
    tips: [
      'Extend index and middle fingers while curling ring and pinky.',
      'Lateral motion and headshake provide dual recognition cues.',
    ],
  },
  {
    id: 'sign-help',
    category: 'Emergency',
    level: 'Beginner',
    targetText: 'Help',
    targetGloss: 'HELP',
    expectedNmm: 'Alert / attentive facial posture',
    manualInstructions: 'Two hands: Right thumbs-up fist placed onto Left flat palm base.',
    nmmInstructions: 'Alert facial expression matching urgency.',
    tips: [
      'Left hand forms flat horizontal base palm facing upward.',
      'Right hand forms thumbs-up fist resting on left palm.',
    ],
  },
  {
    id: 'sign-you',
    category: 'Daily Conversation',
    level: 'Beginner',
    targetText: 'You',
    targetGloss: 'YOU',
    expectedNmm: 'Direct eye gaze toward recipient',
    manualInstructions: 'Point index finger forward toward camera / recipient with other four fingers curled.',
    nmmInstructions: 'Clear direct gaze aligned with pointing trajectory.',
    tips: [
      'Ensure index finger points directly forward toward the camera.',
      'Keep other fingers curled tightly into the palm.',
    ],
  },
  {
    id: 'sign-school',
    category: 'Education',
    level: 'Beginner',
    targetText: 'School',
    targetGloss: 'SCHOOL',
    expectedNmm: 'Attentive neutral posture',
    manualInstructions: 'Two flat open hands clapping horizontally across each other.',
    nmmInstructions: 'Attentive neutral facial posture.',
    tips: [
      'Ensure both hands are visible in signing space.',
      'Both palms should be flat and in horizontal contact range.',
    ],
  },
  {
    id: 'sign-go',
    category: 'Daily Conversation',
    level: 'Beginner',
    targetText: 'Go',
    targetGloss: 'GO',
    expectedNmm: 'Focused forward orientation',
    manualInstructions: 'Index finger pointing forward sweeping outward away from torso.',
    nmmInstructions: 'Forward head orientation aligned with gesture direction.',
    tips: [
      'Ensure clear outward motion away from body.',
      'Maintain index finger extension throughout the sweep.',
    ],
  },
  {
    id: 'sign-thank-you',
    category: 'Greetings',
    level: 'Beginner',
    targetText: 'Thank You',
    targetGloss: 'THANK YOU',
    expectedNmm: 'Warm, pleasant facial expression with direct eye contact',
    manualInstructions: 'Flat open hand touches chin / lower lip, then moves smoothly outward and downward toward recipient.',
    nmmInstructions: 'Maintain pleasant forward gaze with slight nod of acknowledgment.',
    tips: [
      'Keep all 4-5 fingers extended flat.',
      'Start hand right at chin level before sweeping outward toward camera.',
    ],
  },
];
