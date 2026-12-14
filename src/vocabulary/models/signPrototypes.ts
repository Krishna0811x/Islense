import { ISLTargetGloss } from '../types';
import { FrameFeatureSnapshot } from '../features';

export interface SignPrototypeRule {
  gloss: ISLTargetGloss;
  description: string;
  requiredHands: 'ONE' | 'TWO';
  matchScore: (snapshot: FrameFeatureSnapshot) => number; // 0..1 match score
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const ISL_SIGN_PROTOTYPES: SignPrototypeRule[] = [
  // 1. HELLO: Open flat hand near temple / upper face with outward palm
  {
    gloss: 'HELLO',
    description: 'Open flat hand near temple / upper face with outward palm',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: All 5 fingers extended
      const openScore = hand.fingerExtensions.reduce((a, b) => a + b, 0) / 5;
      if (openScore < 0.68) return 0;

      // 2. Position: MUST be near temple / upper face level
      const templeDist = hand.handToTempleDistance ?? 2;
      if (templeDist > 1.2 || hand.wristPos.y > 0.44) return 0;
      const posScore = clamp01(1 - (templeDist - 0.1) / 1.1);

      // 3. Orientation: Palm facing camera or side
      const palmScore = hand.palmFacing === 'CAMERA' ? 1.0 : hand.palmFacing === 'SIDE' ? 0.9 : 0.6;

      return clamp01(0.45 * openScore + 0.35 * posScore + 0.20 * palmScore);
    },
  },

  // 2. YES: Closed fist with active vertical nod / pivot (Single Hand)
  {
    gloss: 'YES',
    description: 'Closed fist with active vertical pivot / nod motion',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: Strict closed fist
      const nonThumbCurled = 1 - (hand.fingerExtensions[1] + hand.fingerExtensions[2] + hand.fingerExtensions[3] + hand.fingerExtensions[4]) / 4;
      if (nonThumbCurled < 0.72) return 0;

      // 2. Position: Mid-chest signing space
      if (hand.wristPos.y < 0.35 || hand.wristPos.y > 0.88) return 0;
      const posScore = 1.0;

      // 3. Motion: Must have active vertical motion / nodding trajectory
      const kin = snapshot.dominantHandKinematics;
      const vy = hand.velocity?.y ?? 0;
      const motionScore = kin.verticalOscillations >= 1
        ? 1.0
        : Math.abs(vy) > 0.012 || Math.abs(kin.avgVelocity.y) > 0.012
        ? 0.90
        : !kin.isStatic
        ? 0.70
        : 0.20; // Heavily penalize completely static fist to prevent resting false-positives

      if (motionScore < 0.3) return 0;

      return clamp01(0.50 * nonThumbCurled + 0.20 * posScore + 0.30 * motionScore);
    },
  },

  // 3. NO: Index & Middle fingers extended with horizontal wag
  {
    gloss: 'NO',
    description: 'Index & Middle fingers extended with horizontal wag',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: Index & Middle extended, Ring & Pinky curled
      const indexMiddleExt = (hand.fingerExtensions[1] + hand.fingerExtensions[2]) / 2;
      const ringPinkyCurled = 1 - (hand.fingerExtensions[3] + hand.fingerExtensions[4]) / 2;
      if (indexMiddleExt < 0.62 || ringPinkyCurled < 0.65) return 0;

      // 2. Position: Signing space
      if (hand.wristPos.y < 0.30 || hand.wristPos.y > 0.85) return 0;

      // 3. Motion / Headshake: Horizontal oscillation or head shake
      const kin = snapshot.dominantHandKinematics;
      const shakeScore = kin.horizontalOscillations >= 1 || (snapshot.headRotationDeg !== null && Math.abs(snapshot.headRotationDeg) > 6) || Math.abs(kin.avgVelocity.x) > 0.01
        ? 1.0
        : 0.75;

      return clamp01(0.40 * indexMiddleExt + 0.40 * ringPinkyCurled + 0.20 * shakeScore);
    },
  },

  // 4. HELP: Two hands - Left flat base palm facing UP, Right thumbs-up fist on left palm
  {
    gloss: 'HELP',
    description: 'Two hands - Left flat base, Right fist with thumb up on left palm',
    requiredHands: 'TWO',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount < 2 || !snapshot.rightHand || !snapshot.leftHand) return 0;

      const right = snapshot.rightHand;
      const left = snapshot.leftHand;

      // Role check: Identify which hand is thumbs-up fist and which is flat base
      const rightNonThumbCurled = 1 - (right.fingerExtensions[1] + right.fingerExtensions[2] + right.fingerExtensions[3] + right.fingerExtensions[4]) / 4;
      const leftNonThumbCurled = 1 - (left.fingerExtensions[1] + left.fingerExtensions[2] + left.fingerExtensions[3] + left.fingerExtensions[4]) / 4;

      const rightIsThumbUp = right.thumbUpScore > 0.40 || (right.fingerExtensions[0] > 0.55 && rightNonThumbCurled > 0.65);
      const leftIsThumbUp = left.thumbUpScore > 0.40 || (left.fingerExtensions[0] > 0.55 && leftNonThumbCurled > 0.65);

      const rightIsFlat = (right.fingerExtensions[1] + right.fingerExtensions[2] + right.fingerExtensions[3] + right.fingerExtensions[4]) / 4;
      const leftIsFlat = (left.fingerExtensions[1] + left.fingerExtensions[2] + left.fingerExtensions[3] + left.fingerExtensions[4]) / 4;

      // Must be asymmetric: ONE fist/thumbs-up, ONE flat base
      let fistHand: typeof right | null = null;
      let flatHand: typeof left | null = null;

      if (rightIsThumbUp && leftIsFlat >= 0.58) {
        fistHand = right;
        flatHand = left;
      } else if (leftIsThumbUp && rightIsFlat >= 0.58) {
        fistHand = left;
        flatHand = right;
      } else {
        // Both flat (e.g. SCHOOL) or both fists -> REJECT for HELP
        return 0;
      }

      // Spatial Relationship: Hands stacked in close proximity
      const interDist = snapshot.interHandDistance ?? 1;
      if (interDist > 0.32) return 0;
      const proxScore = clamp01(1 - interDist / 0.32);

      // Height check: Fist is on or slightly above the flat palm
      const fistAbovePalm = flatHand.wristPos.y >= fistHand.wristPos.y - 0.12 ? 1.0 : 0.6;

      return clamp01(0.35 + 0.35 * proxScore + 0.30 * fistAbovePalm);
    },
  },

  // 5. YOU: Index finger pointing directly forward toward camera / recipient
  {
    gloss: 'YOU',
    description: 'Index finger pointed directly towards camera / recipient',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: Index extended, Middle/Ring/Pinky tightly curled
      const indexExt = hand.fingerExtensions[1];
      if (indexExt < 0.70) return 0;

      const nonIndexFingers = (hand.fingerExtensions[2] + hand.fingerExtensions[3] + hand.fingerExtensions[4]) / 3;
      const othersCurled = 1 - nonIndexFingers;
      if (othersCurled < 0.65) return 0;

      // 2. Thumb should be folded/curled alongside fist
      const thumbCurled = 1 - hand.fingerExtensions[0];
      if (thumbCurled < 0.25) return 0;

      // 3. Orientation: Must point forward towards camera
      const pointFwd = hand.pointingForward;
      if (pointFwd < 0.35) return 0;

      // 4. Position: Mid-chest signing space, NOT at temple
      if (hand.wristPos.y < 0.30 || hand.wristPos.y > 0.85) return 0;
      const templeDist = hand.handToTempleDistance ?? 2;
      if (templeDist < 0.6 && hand.wristPos.y < 0.40) return 0;

      return clamp01(0.45 * indexExt + 0.30 * othersCurled + 0.25 * pointFwd);
    },
  },

  // 6. SCHOOL: Two flat open hands clapping / sliding across each other horizontally
  {
    gloss: 'SCHOOL',
    description: 'Two flat hands clapping / sliding across each other horizontally',
    requiredHands: 'TWO',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount < 2 || !snapshot.rightHand || !snapshot.leftHand) return 0;

      const right = snapshot.rightHand;
      const left = snapshot.leftHand;

      // 1. Both hands flat open palms
      const rightFlat = (right.fingerExtensions[1] + right.fingerExtensions[2] + right.fingerExtensions[3] + right.fingerExtensions[4]) / 4;
      const leftFlat = (left.fingerExtensions[1] + left.fingerExtensions[2] + left.fingerExtensions[3] + left.fingerExtensions[4]) / 4;
      if (rightFlat < 0.65 || leftFlat < 0.65) return 0;

      // Strict rejection for fist shapes (fist means HELP or other gesture)
      const rightNonThumbCurled = 1 - (right.fingerExtensions[1] + right.fingerExtensions[2] + right.fingerExtensions[3] + right.fingerExtensions[4]) / 4;
      const leftNonThumbCurled = 1 - (left.fingerExtensions[1] + left.fingerExtensions[2] + left.fingerExtensions[3] + left.fingerExtensions[4]) / 4;
      if (rightNonThumbCurled > 0.50 || leftNonThumbCurled > 0.50) return 0;

      // 2. Spatial Closeness
      const interDist = snapshot.interHandDistance ?? 1;
      if (interDist > 0.30) return 0;
      const proxScore = clamp01(1 - interDist / 0.30);

      // 3. Height alignment
      const dy = Math.abs(right.wristPos.y - left.wristPos.y);
      const heightAlign = clamp01(1 - dy / 0.15);

      return clamp01(0.35 * rightFlat + 0.35 * leftFlat + 0.15 * proxScore + 0.15 * heightAlign);
    },
  },

  // 7. GO: Index finger sweeping forward / outward away from body
  {
    gloss: 'GO',
    description: 'Index finger sweeping forward / outward away from body',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: Index extended, others curled
      const indexExt = hand.fingerExtensions[1];
      const othersCurled = 1 - (hand.fingerExtensions[2] + hand.fingerExtensions[3] + hand.fingerExtensions[4]) / 3;
      if (indexExt < 0.68 || othersCurled < 0.55) return 0;

      // 2. Position: Cannot be near temple (HELLO) or chin (THANK YOU)
      const templeDist = hand.handToTempleDistance ?? 2;
      const chinDist = hand.handToChinDistance ?? 2;
      if (templeDist < 0.8 && hand.wristPos.y < 0.40) return 0;
      if (chinDist < 0.6 && hand.wristPos.y < 0.45) return 0;

      // 3. Motion: Must have active forward or outward trajectory
      const kin = snapshot.dominantHandKinematics;
      const motionScore = kin.isMovingForwardOutward || Math.abs(kin.avgVelocity.x) > 0.015 || Math.abs(kin.avgVelocity.z) > 0.015
        ? 1.0
        : !kin.isStatic
        ? 0.70
        : 0.20;

      if (motionScore < 0.3) return 0;

      return clamp01(0.45 * indexExt + 0.25 * othersCurled + 0.30 * motionScore);
    },
  },

  // 8. THANK YOU: Flat hand starting at chin/mouth and moving outward/downward towards recipient
  {
    gloss: 'THANK YOU',
    description: 'Flat hand starting at chin/mouth and moving outward/downward towards recipient',
    requiredHands: 'ONE',
    matchScore: (snapshot) => {
      if (snapshot.handsDetectedCount !== 1) return 0;
      const hand = snapshot.rightHand || snapshot.leftHand;
      if (!hand) return 0;

      // 1. Hand Shape: Flat open hand (fingers 1..4 extended)
      const openFingers = (hand.fingerExtensions[1] + hand.fingerExtensions[2] + hand.fingerExtensions[3] + hand.fingerExtensions[4]) / 4;
      if (openFingers < 0.65) return 0;

      // Rejects fist or pointing
      if (hand.fingerExtensions[1] > 0.75 && hand.fingerExtensions[2] < 0.35) return 0;

      // 2. Position: MUST be near chin / mouth area (NOT at temple or low chest)
      const chinDist = hand.handToChinDistance ?? 2;
      const mouthDist = hand.handToMouthDistance ?? 2;
      const effectiveDist = Math.min(chinDist, mouthDist);

      if (effectiveDist > 0.85 || hand.wristPos.y > 0.62 || hand.wristPos.y < 0.32) return 0;
      const posScore = clamp01(1 - (effectiveDist - 0.1) / 0.75);

      // 3. Motion / Orientation: Moving forward/downward away from face or held in polite orientation
      const kin = snapshot.dominantHandKinematics;
      const movingOutward = kin.isMovingForwardOutward || kin.isMovingDownward || Math.abs(kin.avgVelocity.z) > 0.01 || kin.avgVelocity.y > 0.01;
      const motionScore = movingOutward ? 1.0 : !kin.isStatic ? 0.85 : 0.70;

      return clamp01(0.40 * openFingers + 0.40 * posScore + 0.20 * motionScore);
    },
  },
];
