import {
  ISLTargetGloss,
  SUPPORTED_ISL_GLOSSES,
  VocabularyPrediction,
  VocabularyDiagnostics,
  IVocabularyClassifierAdapter,
} from './types';
import { VisionFrameState } from '../types/state';
import { extractFrameFeatureSnapshot, FrameFeatureSnapshot } from './features';
import { ISL_SIGN_PROTOTYPES } from './models/signPrototypes';

export class VocabularyClassifierAdapter implements IVocabularyClassifierAdapter {
  private initialized: boolean = false;
  private featureHistory: FrameFeatureSnapshot[] = [];
  private readonly maxHistorySize: number = 15;
  private readonly confirmationFramesRequired: number = 5;
  private readonly minimumThreshold: number = 0.65;
  private readonly minimumMargin: number = 0.08;

  // Temporal Stabilization State
  private lastCandidateGloss: ISLTargetGloss | null = null;
  private consecutiveCandidateCount: number = 0;
  private stableGloss: ISLTargetGloss | null = null;

  public get isInitialized(): boolean {
    return this.initialized;
  }

  public async initialize(): Promise<boolean> {
    this.initialized = true;
    this.reset();
    return true;
  }

  public reset(): void {
    this.featureHistory = [];
    this.lastCandidateGloss = null;
    this.consecutiveCandidateCount = 0;
    this.stableGloss = null;
  }

  public dispose(): void {
    this.reset();
    this.initialized = false;
  }

  public getVocabularyList(): readonly ISLTargetGloss[] {
    return SUPPORTED_ISL_GLOSSES;
  }

  /**
   * Evaluates incoming VisionFrameState against the 8-10 ISL sign prototypes
   * with multi-feature scoring, strict rejection margins, and temporal confirmation.
   */
  public predict(frame: VisionFrameState | null): VocabularyPrediction {
    if (!this.initialized || !frame || !frame.hasSigner) {
      this.reset();
      return {
        label: null,
        confidence: null,
        stable: false,
        supported: false,
        status: !this.initialized ? 'UNAVAILABLE' : 'IDLE',
        stabilizationProgress: 0,
        reason: !this.initialized ? 'VOCABULARY ENGINE UNAVAILABLE' : 'Waiting for signer...',
        diagnostics: {
          bestCandidate: null,
          bestScore: 0,
          secondCandidate: null,
          secondScore: 0,
          margin: 0,
          meetsThreshold: false,
          meetsMargin: false,
          consecutiveFrames: 0,
          requiredFrames: this.confirmationFramesRequired,
          decision: 'IDLE',
          handCount: 0,
          fingerExtensions: null,
          motionState: 'NO_SIGNER',
        },
      };
    }

    // 1. Extract feature snapshot using rolling window kinematics
    const snapshot = extractFrameFeatureSnapshot(frame, this.featureHistory);
    this.featureHistory.push(snapshot);
    if (this.featureHistory.length > this.maxHistorySize) {
      this.featureHistory.shift();
    }

    const hand = snapshot.rightHand || snapshot.leftHand;
    const extensions = hand ? hand.fingerExtensions : null;

    if (snapshot.handsDetectedCount === 0) {
      this.lastCandidateGloss = null;
      this.consecutiveCandidateCount = 0;
      this.stableGloss = null;
      return {
        label: null,
        confidence: null,
        stable: false,
        supported: false,
        status: 'IDLE',
        stabilizationProgress: 0,
        reason: 'No hand visible in signing space',
        diagnostics: {
          bestCandidate: null,
          bestScore: 0,
          secondCandidate: null,
          secondScore: 0,
          margin: 0,
          meetsThreshold: false,
          meetsMargin: false,
          consecutiveFrames: 0,
          requiredFrames: this.confirmationFramesRequired,
          decision: 'IDLE',
          handCount: 0,
          fingerExtensions: null,
          motionState: 'NO_HANDS',
        },
      };
    }

    // 2. Score against all sign prototype rules
    const rawScores = {} as Record<ISLTargetGloss, number>;
    let bestGloss: ISLTargetGloss | null = null;
    let maxScore = 0;
    let secondGloss: ISLTargetGloss | null = null;
    let secondMaxScore = 0;

    for (const prototype of ISL_SIGN_PROTOTYPES) {
      const score = prototype.matchScore(snapshot);
      rawScores[prototype.gloss] = Math.round(score * 100) / 100;

      if (score > maxScore) {
        secondMaxScore = maxScore;
        secondGloss = bestGloss;
        maxScore = score;
        bestGloss = prototype.gloss;
      } else if (score > secondMaxScore) {
        secondMaxScore = score;
        secondGloss = prototype.gloss;
      }
    }

    const margin = Math.round((maxScore - secondMaxScore) * 100) / 100;
    const meetsThreshold = maxScore >= this.minimumThreshold;
    const meetsMargin = margin >= this.minimumMargin || maxScore >= 0.88;

    const kin = snapshot.dominantHandKinematics;
    const motionState = kin.verticalOscillations > 0
      ? 'VERTICAL_OSCILLATION'
      : kin.horizontalOscillations > 0
      ? 'HORIZONTAL_OSCILLATION'
      : kin.isMovingForwardOutward
      ? 'MOVING_FORWARD'
      : kin.isMovingDownward
      ? 'MOVING_DOWN'
      : kin.isStatic
      ? 'STATIC'
      : 'MOVING';

    // 3. Strict Rejection Gating
    if (!meetsThreshold || !meetsMargin || !bestGloss) {
      // Gesture does not meet strict multi-feature criteria
      this.consecutiveCandidateCount = Math.max(0, this.consecutiveCandidateCount - 1);
      if (this.consecutiveCandidateCount === 0) {
        this.lastCandidateGloss = null;
        this.stableGloss = null;
      }

      const decision = !meetsThreshold ? 'REJECTED_LOW_SCORE' : 'REJECTED_LOW_MARGIN';

      return {
        label: null,
        confidence: maxScore > 0.35 ? Math.round(maxScore * 100) / 100 : null,
        stable: false,
        supported: false,
        status: maxScore > 0.35 ? 'UNSUPPORTED' : 'IDLE',
        stabilizationProgress: this.consecutiveCandidateCount / this.confirmationFramesRequired,
        rawScores,
        reason: !meetsThreshold
          ? `UNKNOWN SIGN — Score ${(maxScore * 100).toFixed(0)}% below required ${Math.round(this.minimumThreshold * 100)}%`
          : `AMBIGUOUS SIGN — Margin +${(margin * 100).toFixed(0)}% between ${bestGloss} and ${secondGloss}`,
        diagnostics: {
          bestCandidate: bestGloss,
          bestScore: Math.round(maxScore * 100) / 100,
          secondCandidate: secondGloss,
          secondScore: Math.round(secondMaxScore * 100) / 100,
          margin,
          meetsThreshold,
          meetsMargin,
          consecutiveFrames: this.consecutiveCandidateCount,
          requiredFrames: this.confirmationFramesRequired,
          decision,
          handCount: snapshot.handsDetectedCount,
          fingerExtensions: extensions,
          motionState,
        },
      };
    }

    // 4. Temporal Confirmation Gate (Multi-Frame Dominance)
    if (bestGloss === this.lastCandidateGloss) {
      this.consecutiveCandidateCount++;
    } else {
      this.lastCandidateGloss = bestGloss;
      this.consecutiveCandidateCount = 1;
    }

    const progress = Math.min(1, this.consecutiveCandidateCount / this.confirmationFramesRequired);

    if (this.consecutiveCandidateCount >= this.confirmationFramesRequired) {
      this.stableGloss = bestGloss;
      return {
        label: bestGloss,
        confidence: Math.round(maxScore * 100) / 100,
        stable: true,
        supported: true,
        status: 'RECOGNIZED',
        stabilizationProgress: 1.0,
        rawScores,
        reason: `RECOGNIZED SIGN: ${bestGloss} (${Math.round(maxScore * 100)}% match, +${Math.round(margin * 100)}% margin)`,
        diagnostics: {
          bestCandidate: bestGloss,
          bestScore: Math.round(maxScore * 100) / 100,
          secondCandidate: secondGloss,
          secondScore: Math.round(secondMaxScore * 100) / 100,
          margin,
          meetsThreshold: true,
          meetsMargin: true,
          consecutiveFrames: this.consecutiveCandidateCount,
          requiredFrames: this.confirmationFramesRequired,
          decision: 'ACCEPTED',
          handCount: snapshot.handsDetectedCount,
          fingerExtensions: extensions,
          motionState,
        },
      };
    }

    return {
      label: null,
      confidence: Math.round(maxScore * 100) / 100,
      stable: false,
      supported: true,
      status: 'STABILIZING',
      stabilizationProgress: progress,
      rawScores,
      reason: `STABILIZING SIGN... (${bestGloss} ${this.consecutiveCandidateCount}/${this.confirmationFramesRequired} frames)`,
      diagnostics: {
        bestCandidate: bestGloss,
        bestScore: Math.round(maxScore * 100) / 100,
        secondCandidate: secondGloss,
        secondScore: Math.round(secondMaxScore * 100) / 100,
        margin,
        meetsThreshold: true,
        meetsMargin: true,
        consecutiveFrames: this.consecutiveCandidateCount,
        requiredFrames: this.confirmationFramesRequired,
        decision: 'STABILIZING',
        handCount: snapshot.handsDetectedCount,
        fingerExtensions: extensions,
        motionState,
      },
    };
  }
}

export const defaultVocabularyAdapter = new VocabularyClassifierAdapter();
