// ============================================================================
// ISLense Intelligence Engine — Configuration
// ============================================================================
// Every tunable number in the engine lives here, named and documented, so
// nothing in the pipeline relies on an unexplained magic constant. All of it
// is overridable by the host application (see EngineConfig / mergeConfig).
// ============================================================================

/** Relative weights used to fuse the four evidence streams. Must sum to 1. */
export interface FusionWeights {
  manual: number;
  nmm: number;
  temporal: number;
  context: number;
}

/** Default fusion weights, as specified by the pipeline design: 50/30/10/10. */
export const DEFAULT_FUSION_WEIGHTS: FusionWeights = {
  manual: 0.5,
  nmm: 0.3,
  temporal: 0.1,
  context: 0.1,
};

export interface EngineThresholds {
  // ---- Windowing -----------------------------------------------------
  /** How many recent frames the engine keeps for movement/stability/NMM/temporal analysis. */
  temporalWindowSize: number;
  /** Minimum number of logged frames before temporal evidence is considered meaningful. */
  minFramesForTemporal: number;

  // ---- Manual signal ---------------------------------------------------
  /** Hand speed (units/sec) at which movementEvidence saturates to 1. */
  movementSaturation: number;
  /** Positional variance at which stability bottoms out to 0. */
  stabilitySaturationVariance: number;

  // ---- NMM: QUESTION -----------------------------------------------------
  /** Average eyebrow raise (0..1) at which the QUESTION eyebrow component saturates to 1. */
  eyebrowRaiseQuestionThreshold: number;
  /** Average head tilt magnitude (deg) at which the QUESTION tilt component saturates to 1. */
  headTiltQuestionThreshold: number;

  // ---- NMM: NEGATION (headshake) ------------------------------------------
  /** Minimum |headRotationDeg| for a frame to count toward an oscillation. */
  headshakeMinAmplitudeDeg: number;
  /** Number of direction changes within the window that saturates NEGATION score to 1. */
  headshakeMinOscillations: number;
  /** Expected max time span (ms) of the analysis window, used only as an informational note. */
  headshakeWindowMs: number;

  // ---- NMM: EMPHASIS -------------------------------------------------------
  /** Eyebrow-raise spike (peak - mean) at which the EMPHASIS eyebrow component saturates to 1. */
  emphasisEyebrowSpikeThreshold: number;
  /** Peak head-tilt magnitude (deg) at which the EMPHASIS tilt component saturates to 1. */
  emphasisHeadTiltThreshold: number;

  // ---- Temporal evidence -----------------------------------------------
  /** Variance at which the temporal-consistency score bottoms out to 0. */
  temporalConsistencyVarianceSaturation: number;

  // ---- Confidence -------------------------------------------------------
  /** Minimum visibility/face-visibility ratio required before confidence can be non-null. */
  minVisibilityForConfidence: number;
  /** Fused score at/above which confidence is HIGH. */
  confidenceHighThreshold: number;
  /** Fused score at/above which confidence is MEDIUM (below this, it is LOW). */
  confidenceMediumThreshold: number;
}

export const DEFAULT_THRESHOLDS: EngineThresholds = {
  temporalWindowSize: 10,
  minFramesForTemporal: 3,

  movementSaturation: 1.5,
  stabilitySaturationVariance: 0.01,

  eyebrowRaiseQuestionThreshold: 0.6,
  headTiltQuestionThreshold: 15,

  headshakeMinAmplitudeDeg: 8,
  headshakeMinOscillations: 3,
  headshakeWindowMs: 1500,

  emphasisEyebrowSpikeThreshold: 0.4,
  emphasisHeadTiltThreshold: 20,

  temporalConsistencyVarianceSaturation: 0.05,

  minVisibilityForConfidence: 0.4,
  confidenceHighThreshold: 0.75,
  confidenceMediumThreshold: 0.5,
};

export interface EngineConfig {
  fusionWeights: FusionWeights;
  thresholds: EngineThresholds;
}

export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  fusionWeights: DEFAULT_FUSION_WEIGHTS,
  thresholds: DEFAULT_THRESHOLDS,
};

/** Shallow-merges a partial config over the defaults, one level deep per section. */
export function mergeConfig(
  base: EngineConfig,
  overrides: Partial<{ fusionWeights: Partial<FusionWeights>; thresholds: Partial<EngineThresholds> }>
): EngineConfig {
  return {
    fusionWeights: { ...base.fusionWeights, ...(overrides.fusionWeights ?? {}) },
    thresholds: { ...base.thresholds, ...(overrides.thresholds ?? {}) },
  };
}

export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
