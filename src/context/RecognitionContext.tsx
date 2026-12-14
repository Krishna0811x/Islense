import React, {
  createContext,
  useContext,
  useState,
  useRef,
  ReactNode,
  useCallback,
  useEffect,
} from 'react';
import {
  RecognitionState,
  VisionFrameState,
  CameraEngineStatus,
  FusionWeights,
  InterpreterEvent,
  InterpreterSessionMetrics,
  Point3D,
} from '../types/state';
import {
  BrowserVisionEngineAdapter,
  IVisionEngineAdapter,
} from '../adapters/VisionEngineAdapter';
import {
  ISLIntelligenceAdapter,
  IISLIntelligenceAdapter,
} from '../adapters/ISLIntelligenceAdapter';
import {
  VocabularyClassifierAdapter,
  IVocabularyClassifierAdapter,
  VocabularyPrediction,
} from '../vocabulary';
import {
  DemoScenarioId,
  getDeterministicDemoLandmarks,
  buildDemoRecognitionState,
} from '../demo/demoScenarios';
import {
  DETERMINISTIC_DEMO_EVENTS,
  DETERMINISTIC_DEMO_SESSION_METRICS,
} from '../demo/demoEvents';

export interface OverlayOptions {
  showHands: boolean;
  showFaceMesh: boolean;
  showHeadPose: boolean;
  showVectors: boolean;
  showFramingGuide: boolean;
}

export interface RecognitionContextType {
  state: RecognitionState;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  overlayOptions: OverlayOptions;
  setOverlayOptions: React.Dispatch<React.SetStateAction<OverlayOptions>>;
  startCamera: () => Promise<boolean>;
  stopCamera: () => Promise<void>;
  pauseRecognition: () => void;
  resumeRecognition: () => void;
  toggleFlipCamera: () => void;
  isCameraFlipped: boolean;
  setFusionWeights: (weights: Partial<FusionWeights>) => void;
  loadDemoScenario: (scenarioId: DemoScenarioId) => void;
  toggleDemoMode: (enable?: boolean) => void;
  activeDemoScenario: DemoScenarioId | null;
  interpreterEvents: InterpreterEvent[];
  updateEventStatus: (id: string, status: 'CORRECT' | 'DISMISSED' | 'REVIEWED') => void;
  clearEvents: () => void;
  sessionMetrics: InterpreterSessionMetrics;
  speakCurrentSentence: () => void;
  currentFrame: VisionFrameState | null;

  // 10-Sign Isolated Vocabulary State & Actions
  vocabularyPrediction: VocabularyPrediction;
  glossBuffer: string[];
  isGlossBufferPaused: boolean;
  clearGlossBuffer: () => void;
  undoGlossBuffer: () => void;
  togglePauseGlossBuffer: () => void;
}

const RecognitionContext = createContext<RecognitionContextType | undefined>(undefined);

function buildInitialStandbyState(): RecognitionState {
  return {
    rawGloss: null,
    manualSignal: {
      handsDetected: 'NONE',
      leftHand: null,
      rightHand: null,
      gestureState: null,
      orientation: null,
      motionDirection: null,
      motionTimeline: [],
      stability: null,
      confidence: null,
    },
    nmmSignal: {
      headTilt: null,
      headRotation: null,
      eyebrowRaise: null,
      faceVisibility: null,
      dominantCue: null,
      cueConfidence: null,
      cues: {
        question: { detected: false, score: null, reason: 'Camera standby. Start camera to track NMM.' },
        negation: { detected: false, score: null, reason: 'Camera standby. Start camera to track NMM.' },
        emphasis: { detected: false, score: null, reason: 'Camera standby. Start camera to track NMM.' },
      },
      evidenceReason: null,
    },
    fusion: {
      manualEvidence: null,
      nmmEvidence: null,
      temporalConsistency: null,
      contextEvidence: null,
      overallConfidence: null,
      tier: 'INSUFFICIENT EVIDENCE',
      weights: { manual: 0.50, nmm: 0.30, temporal: 0.10, context: 0.10 },
    },
    confidence: {
      overall: null,
      tier: 'INSUFFICIENT EVIDENCE',
      manualEvidence: null,
      nmmEvidence: null,
      temporalEvidence: null,
      contextEvidence: null,
      isLowConfidence: false,
      recommendation: 'WAIT_FOR_EVIDENCE',
    },
    reconstruction: {
      rawGloss: null,
      dominantNmm: null,
      withoutNmm: null,
      withQuestion: null,
      withNegation: null,
      withEmphasis: null,
      finalTranslation: null,
      confidence: null,
      explanation: 'Camera standby. Click "Start Camera" to activate real-time recognition.',
    },
    isTracking: false,
    isPaused: false,
    isDemoMode: false,
    cameraStatus: 'CAMERA_OFF',
    errorMessage: null,
    lastUpdatedMs: null,
  };
}

const INITIAL_EMPTY_SESSION_METRICS: InterpreterSessionMetrics = {
  durationSeconds: 0,
  totalSignsAnalyzed: 0,
  questionCuesDetected: 0,
  negationCuesDetected: 0,
  lowConfidenceEvents: 0,
  potentialMissedCues: 0,
  overallConfidence: null,
  startTime: '00:00',
};

const INITIAL_VOCABULARY_PREDICTION: VocabularyPrediction = {
  label: null,
  confidence: null,
  stable: false,
  supported: false,
  status: 'IDLE',
  stabilizationProgress: 0,
  reason: 'Vocabulary model standby (8 ISL signs supported)',
};

export const RecognitionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Adapters
  const visionAdapterRef = useRef<IVisionEngineAdapter>(new BrowserVisionEngineAdapter());
  const intelligenceAdapterRef = useRef<IISLIntelligenceAdapter>(new ISLIntelligenceAdapter());
  const vocabAdapterRef = useRef<IVocabularyClassifierAdapter>(new VocabularyClassifierAdapter());

  // App & Camera States
  const [isCameraFlipped, setIsCameraFlipped] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const isDemoModeRef = useRef<boolean>(false);
  const [activeDemoScenario, setActiveDemoScenario] = useState<DemoScenarioId | null>(null);
  const [currentFrame, setCurrentFrame] = useState<VisionFrameState | null>(null);

  // Vocabulary & Gloss Buffer States
  const [vocabularyPrediction, setVocabularyPrediction] = useState<VocabularyPrediction>(INITIAL_VOCABULARY_PREDICTION);
  const [glossBuffer, setGlossBuffer] = useState<string[]>([]);
  const glossBufferRef = useRef<string[]>([]);
  glossBufferRef.current = glossBuffer;

  const [isGlossBufferPaused, setIsGlossBufferPaused] = useState<boolean>(false);
  const isGlossBufferPausedRef = useRef<boolean>(false);
  isGlossBufferPausedRef.current = isGlossBufferPaused;

  const lastAppendedGlossRef = useRef<string | null>(null);

  const [overlayOptions, setOverlayOptions] = useState<OverlayOptions>({
    showHands: true,
    showFaceMesh: true,
    showHeadPose: true,
    showVectors: true,
    showFramingGuide: true,
  });

  // Main Recognition State
  const [state, setState] = useState<RecognitionState>(buildInitialStandbyState);

  // Interpreter Events (Starts empty in live mode; populated only in demo mode or live events)
  const [interpreterEvents, setInterpreterEvents] = useState<InterpreterEvent[]>([]);
  const [sessionMetrics, setSessionMetrics] = useState<InterpreterSessionMetrics>(INITIAL_EMPTY_SESSION_METRICS);

  // Gloss Buffer Controls
  const clearGlossBuffer = useCallback(() => {
    setGlossBuffer([]);
    glossBufferRef.current = [];
    lastAppendedGlossRef.current = null;
  }, []);

  const undoGlossBuffer = useCallback(() => {
    setGlossBuffer(prev => {
      const next = prev.slice(0, -1);
      glossBufferRef.current = next;
      return next;
    });
    lastAppendedGlossRef.current = null;
  }, []);

  const togglePauseGlossBuffer = useCallback(() => {
    setIsGlossBufferPaused(prev => !prev);
  }, []);

  // Draw HUD Overlay on Canvas
  const renderCanvasOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      faceLandmarks: Point3D[] | null,
      rightHandLandmarks: Point3D[] | null,
      leftHandLandmarks: Point3D[] | null,
      headTilt: number,
      headRotation: number,
      eyebrowRaised: boolean,
      options: OverlayOptions
    ) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Framing Guide
      if (options.showFramingGuide) {
        const faceW = width * 0.38;
        const faceH = height * 0.44;
        const faceX = (width - faceW) / 2;
        const faceY = height * 0.08;

        ctx.strokeStyle = faceLandmarks ? 'rgba(16, 185, 129, 0.3)' : 'rgba(59, 130, 246, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(faceX + faceW / 2, faceY + faceH / 2, faceW / 2, faceH / 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        const handBoxW = width * 0.76;
        const handBoxH = height * 0.42;
        const handBoxX = (width - handBoxW) / 2;
        const handBoxY = height * 0.54;

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
        ctx.strokeRect(handBoxX, handBoxY, handBoxW, handBoxH);
        ctx.setLineDash([]);

        ctx.font = '10px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.fillText('FACE REGION', faceX + 8, faceY + 16);
        ctx.fillText('SIGNING SPACE', handBoxX + 8, handBoxY + 16);
      }

      // 2. Face Mesh & Non-Manual Landmarks
      if (options.showFaceMesh && faceLandmarks && faceLandmarks.length > 0) {
        ctx.fillStyle = eyebrowRaised ? '#22D3EE' : '#3B82F6';
        for (let i = 0; i < faceLandmarks.length; i += 2) {
          const pt = faceLandmarks[i];
          const px = pt.x * width;
          const py = pt.y * height;
          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        if (eyebrowRaised) {
          const browY = faceLandmarks[0].y * height - 20;
          ctx.font = 'bold 11px monospace';
          ctx.fillStyle = '#22D3EE';
          ctx.fillText('⚡ EYEBROW RAISE [Q-MARKER]', width * 0.35, Math.max(24, browY));
        }
      }

      // 3. Head Pose Vector
      if (options.showHeadPose && faceLandmarks && faceLandmarks.length > 0) {
        const noseX = faceLandmarks[0].x * width;
        const noseY = faceLandmarks[0].y * height;
        const tiltLen = 35;
        const rad = (headTilt * Math.PI) / 180;
        const endX = noseX + Math.sin(rad) * tiltLen;
        const endY = noseY - Math.cos(rad) * tiltLen;

        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(noseX, noseY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(endX, endY, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#10B981';
        ctx.fill();

        ctx.font = '10px monospace';
        ctx.fillStyle = '#10B981';
        ctx.fillText(`TILT: ${headTilt > 0 ? '+' : ''}${headTilt}°`, endX + 6, endY + 4);
      }

      // 4. Right Hand Skeleton & Joints
      if (options.showHands && rightHandLandmarks && rightHandLandmarks.length > 0) {
        ctx.fillStyle = '#3B82F6';
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 1.5;

        for (const pt of rightHandLandmarks) {
          const px = pt.x * width;
          const py = pt.y * height;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        const wrist = rightHandLandmarks[0];
        if (wrist) {
          ctx.font = '10px monospace';
          ctx.fillStyle = '#60A5FA';
          ctx.fillText('R-HAND', wrist.x * width + 6, wrist.y * height);
        }
      }

      // 5. Left Hand Skeleton & Joints
      if (options.showHands && leftHandLandmarks && leftHandLandmarks.length > 0) {
        ctx.fillStyle = '#22D3EE';
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.5;

        for (const pt of leftHandLandmarks) {
          const px = pt.x * width;
          const py = pt.y * height;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        const wrist = leftHandLandmarks[0];
        if (wrist) {
          ctx.font = '10px monospace';
          ctx.fillStyle = '#38BDF8';
          ctx.fillText('L-HAND', wrist.x * width + 6, wrist.y * height);
        }
      }
    },
    []
  );

  // Load a Deterministic Demo Scenario
  const loadDemoScenario = useCallback(
    (scenarioId: DemoScenarioId) => {
      isDemoModeRef.current = true;
      setIsDemoMode(true);
      setActiveDemoScenario(scenarioId);
      const demoState = buildDemoRecognitionState(scenarioId);
      setState(demoState);

      const landmarks = getDeterministicDemoLandmarks(scenarioId);
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderCanvasOverlay(
            ctx,
            canvas.width,
            canvas.height,
            scenarioId === 'LOW_CONFIDENCE' ? null : landmarks.faceLandmarks,
            scenarioId === 'LOW_CONFIDENCE' ? null : landmarks.rightHandLandmarks,
            scenarioId === 'LOW_CONFIDENCE' ? null : landmarks.leftHandLandmarks,
            demoState.nmmSignal.headTilt || 0,
            demoState.nmmSignal.headRotation || 0,
            (demoState.nmmSignal.eyebrowRaise || 0) > 0.35,
            overlayOptions
          );
        }
      }
    },
    [overlayOptions, renderCanvasOverlay]
  );

  // Handle incoming live vision frame
  const handleLiveFrame = useCallback(
    (frame: VisionFrameState) => {
      setCurrentFrame(frame);

      if (isDemoModeRef.current) return;

      // 1. Run 10-sign isolated vocabulary prediction
      const prediction = vocabAdapterRef.current.predict(frame);
      setVocabularyPrediction(prediction);

      // 2. Manage gloss buffer deduplication and accumulation
      if (prediction.stable && prediction.label && !isGlossBufferPausedRef.current) {
        if (prediction.label !== lastAppendedGlossRef.current) {
          lastAppendedGlossRef.current = prediction.label;
          setGlossBuffer(prev => {
            const next = [...prev, prediction.label as string];
            glossBufferRef.current = next;
            return next;
          });
        }
      } else if (prediction.status === 'IDLE' || prediction.status === 'UNSUPPORTED' || !frame.hasSigner) {
        lastAppendedGlossRef.current = null;
      }

      // 3. Process frame through Claude Intelligence Engine Adapter
      const recognitionResult = intelligenceAdapterRef.current.processFrame(
        frame,
        prediction,
        glossBufferRef.current
      );
      setState(recognitionResult);

      // 4. Render live landmarks if available
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderCanvasOverlay(
            ctx,
            canvas.width,
            canvas.height,
            frame.face?.landmarks || null,
            frame.rightHand?.landmarks || null,
            frame.leftHand?.landmarks || null,
            frame.head?.roll || 0,
            frame.head?.yaw || 0,
            (frame.face?.eyebrowRaiseDistance || 0) > 0.35,
            overlayOptions
          );
        }
      }
    },
    [overlayOptions, renderCanvasOverlay]
  );

  // Start Live Camera
  const startCamera = async (): Promise<boolean> => {
    if (!videoRef.current) {
      console.warn('[ISLENSE] Video element ref not mounted yet.');
      return false;
    }

    isDemoModeRef.current = false;
    setIsDemoMode(false);
    setActiveDemoScenario(null);

    // Initialize vocabulary classifier & reset engines
    await vocabAdapterRef.current.initialize();
    intelligenceAdapterRef.current.reset();
    lastAppendedGlossRef.current = null;

    setState(prev => ({
      ...prev,
      isDemoMode: false,
      cameraStatus: 'REQUESTING_PERMISSION',
      errorMessage: null,
    }));

    const success = await visionAdapterRef.current.initialize(
      videoRef.current,
      handleLiveFrame,
      (status: CameraEngineStatus, error?: string) => {
        setState(prev => ({
          ...prev,
          cameraStatus: status,
          isTracking: status === 'AI_TRACKING_ACTIVE',
          errorMessage: error || null,
        }));
      }
    );

    if (success) {
      setState(prev => ({
        ...prev,
        isTracking: true,
        isDemoMode: false,
        cameraStatus: 'AI_TRACKING_ACTIVE',
      }));
    }

    return success;
  };

  // Stop Camera
  const stopCamera = async (): Promise<void> => {
    await visionAdapterRef.current.stop();
    vocabAdapterRef.current.reset();
    setVocabularyPrediction(INITIAL_VOCABULARY_PREDICTION);
    lastAppendedGlossRef.current = null;
    setState(buildInitialStandbyState());
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const pauseRecognition = () => {
    visionAdapterRef.current.pause();
    setState(prev => ({ ...prev, isPaused: true }));
  };

  const resumeRecognition = () => {
    visionAdapterRef.current.resume();
    setState(prev => ({ ...prev, isPaused: false }));
  };

  const toggleFlipCamera = () => {
    visionAdapterRef.current.flipCamera();
    setIsCameraFlipped(visionAdapterRef.current.isFlipped);
  };

  const setFusionWeights = (weights: Partial<FusionWeights>) => {
    intelligenceAdapterRef.current.setWeights(weights);
    setState(prev => ({
      ...prev,
      fusion: {
        ...prev.fusion,
        weights: intelligenceAdapterRef.current.getWeights(),
      },
    }));
  };

  const toggleDemoMode = (enable?: boolean) => {
    const target = enable !== undefined ? enable : !isDemoMode;
    isDemoModeRef.current = target;
    setIsDemoMode(target);
    if (target) {
      visionAdapterRef.current.stop();
      vocabAdapterRef.current.reset();
      setInterpreterEvents(DETERMINISTIC_DEMO_EVENTS);
      setSessionMetrics(DETERMINISTIC_DEMO_SESSION_METRICS);
      loadDemoScenario('QUESTION');
    } else {
      setActiveDemoScenario(null);
      visionAdapterRef.current.stop();
      vocabAdapterRef.current.reset();
      setInterpreterEvents([]);
      setSessionMetrics(INITIAL_EMPTY_SESSION_METRICS);
      setState(buildInitialStandbyState());
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const updateEventStatus = (id: string, status: 'CORRECT' | 'DISMISSED' | 'REVIEWED') => {
    setInterpreterEvents(prev =>
      prev.map(evt => (evt.id === id ? { ...evt, status } : evt))
    );
  };

  const clearEvents = () => {
    setInterpreterEvents([]);
  };

  // Web Speech API
  const speakCurrentSentence = useCallback(() => {
    if ('speechSynthesis' in window && state.reconstruction.finalTranslation) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(state.reconstruction.finalTranslation);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }, [state.reconstruction.finalTranslation]);

  // Clean cleanup on unmount
  useEffect(() => {
    const vision = visionAdapterRef.current;
    const vocab = vocabAdapterRef.current;
    return () => {
      vision.dispose();
      vocab.dispose();
    };
  }, []);

  return (
    <RecognitionContext.Provider
      value={{
        state,
        videoRef,
        canvasRef,
        overlayOptions,
        setOverlayOptions,
        startCamera,
        stopCamera,
        pauseRecognition,
        resumeRecognition,
        toggleFlipCamera,
        isCameraFlipped,
        setFusionWeights,
        loadDemoScenario,
        toggleDemoMode,
        activeDemoScenario,
        interpreterEvents,
        updateEventStatus,
        clearEvents,
        sessionMetrics,
        speakCurrentSentence,
        currentFrame,
        vocabularyPrediction,
        glossBuffer,
        isGlossBufferPaused,
        clearGlossBuffer,
        undoGlossBuffer,
        togglePauseGlossBuffer,
      }}
    >
      {children}
    </RecognitionContext.Provider>
  );
};

export const useRecognition = (): RecognitionContextType => {
  const context = useContext(RecognitionContext);
  if (!context) {
    throw new Error('useRecognition must be used within a RecognitionProvider');
  }
  return context;
};
