# ISLENSE — Indian Sign Language Intelligence & Accessibility Platform

> **"See Beyond the Sign."**  
> ISLENSE combines manual hand signals with facial and head cues to provide confidence-aware assistance for Indian Sign Language communication.

---

## 1. Overview & Problem

Traditional sign language recognition often focuses solely on manual hand shape. However, in **Indian Sign Language (ISL)**, grammatical meaning fundamentally depends on non-manual markers (NMM):
- **Facial expressions** & Action Units
- **Eyebrow raises and furrows** (e.g., questions vs. declarative statements)
- **Head kinematics** (e.g., yaw rotation for negation, downward nod for imperative emphasis)
- **Temporal motion envelopes & vocabulary context**

**ISLENSE** introduces a multi-modal fusion architecture that evaluates hands, face, head pose, and temporal context with transparent confidence guardrails.

---

## 2. System Architecture

```
[ Camera Input (Webcam RGB Stream via getUserMedia) ]
                          ↓
[ MediaPipe WebAssembly Pipeline (543 3D Landmarks) ]
  • Left Hand (21 pts)   • Right Hand (21 pts)   • Face Mesh (468 pts)   • Upper Pose (33 pts)
                          ↓
[ Feature Extraction & Normalization ]
  • Finger Flexion / Orientation   • Head Roll/Yaw Angles   • Eyebrow Displacement Ratio
                          ↓
[ ISL Multi-Signal Fusion Matrix ]
  • Manual Kinematics (50%) + NMM (30%) + Temporal (10%) + Context (10%)
                          ↓
[ Confidence Guardrail Safety Engine ]
  • HIGH (≥90%)   • MEDIUM (70–89%)   • LOW (<70% Suppress Guessing)   • INSUFFICIENT EVIDENCE
                          ↓
[ AI Sentence Reconstruction + Web Speech API TTS ]
  • Natural Spoken English Translation matching grammatical syntax
```

### Module Boundaries

1. **Frontend (This Repository)**:  
   React 18 + TypeScript + Vite + Tailwind CSS dashboard delivering 9 accessible, responsive pages, strict types, and clean adapter boundaries.

2. **Codex (Computer Vision Engine)**:  
   Browser computer vision streaming webcam frames into MediaPipe landmark point clouds, emitted via `VisionEngineAdapter` as `VisionFrameState`.

3. **Claude (ISL Intelligence Engine)**:  
   Consumes `VisionFrameState` to evaluate manual gestures, NMM action units, temporal stability, fusion confidence, and reconstructed sentence syntax, returned via `ISLIntelligenceAdapter` as `RecognitionState`.

4. **Supabase (Backend / Data Layer)**:  
   Handles profiles, sessions, regional calibration profiles, practice results, and analytics via `SupabaseAdapter`.

---

## 3. Frontend Setup & Installation

### Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### Quick Start
```bash
# Clone the repository
cd islense

# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Build for production
npm run build
```

---

## 4. Environment Variables

Create a `.env` file in the root directory (refer to `.env.example`):

```bash
# Supabase Configuration (Publishable/Anon key only)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-anon-key
```

> **Security Note:** Never expose secret or service-role keys in frontend client code. When credentials are not configured, the app gracefully falls back to local and preview states without crashing.

---

## 5. Vision Engine Integration (`VisionEngineAdapter`)

The frontend interacts with the CV engine via `IVisionEngineAdapter` located in `src/adapters/VisionEngineAdapter.ts`:

```typescript
import { VisionFrameState, CameraEngineStatus } from './types/state';

export interface IVisionEngineAdapter {
  status: CameraEngineStatus;
  initialize(
    videoElement: HTMLVideoElement,
    onFrame: (frame: VisionFrameState) => void,
    onStatusChange: (status: CameraEngineStatus, error?: string) => void
  ): Promise<boolean>;
  start(): Promise<boolean>;
  pause(): void;
  resume(): void;
  stop(): Promise<void>;
  flipCamera(): void;
  subscribe(listener: (frame: VisionFrameState) => void): () => void;
  getCurrentFrame(): VisionFrameState | null;
}
```

---

## 6. Intelligence Engine Integration (`ISLIntelligenceAdapter`)

The intelligence layer maps raw vision state to semantic recognition in `src/adapters/ISLIntelligenceAdapter.ts`:

```typescript
import { VisionFrameState, RecognitionState, FusionWeights } from './types/state';

export interface IISLIntelligenceAdapter {
  processFrame(frame: VisionFrameState | null): RecognitionState;
  setWeights(weights: Partial<FusionWeights>): void;
  getWeights(): FusionWeights;
}
```

---

## 7. Deterministic Demo Mode & Judge Walkthrough

To ensure deterministic, reproducible hackathon presentations without relying on live camera conditions, ISLENSE includes an isolated `demo/` module:
- **Zero `Math.random()`**: All scores and coordinates are deterministic benchmarks.
- **Judge Demo Modal**: 10-step guided tour covering the problem, live tracking, manual signals, NMM facial grammar, question syntax, negation syntax, confidence safety, interpreter co-pilot, curriculum learning, and impact.
- **Prominent `DEMO MODE` Watermark**: Ensures transparent presentation without claiming simulated data is live inference.

---

## 8. 9 Product Pages

1. **Landing / Home**: Hero with visual preview, problem comparison, 3 pillars, interactive pipeline, applications, confidence tiers, and final CTA.
2. **Live Recognition**: 60/40 workspace featuring camera feed, landmark HUD overlays (Face, Hands, Pose), manual kinematics, NMM action units, and multi-signal fusion.
3. **Regional Calibration**: 7-step wizard adapting sensitivity to state dialects across Delhi NCR, North, West, South, and East India.
4. **Learn ISL**: Categorized curriculum across 8 domains (Greetings, Questions, Healthcare, Banking, Emergency, etc.) with level filters and lesson inspector.
5. **Practice Studio**: Step-by-step signing drill with 5 distinct phases (Waiting, Ready, Detecting, Evaluating, Completed) and granular scoring diagnostics.
6. **Interpreter Co-Pilot**: Assistive workspace with a live chronological event stream, subtle cue alerting, and verification confirmations.
7. **Analytics**: Longitudinal KPI tracking, accuracy trends over time, cue distribution charts, and session logs with empty-state safety.
8. **Technology Architecture**: Detailed technical specifications, client-side privacy disclosure, and current prototype vs. future model roadmap.
9. **Judge Demo**: Dedicated 10-step interactive presentation modal with keyboard arrow navigation.

---

## 9. Deployment to Vercel

```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

To deploy on Vercel:
1. Connect repository in the Vercel Dashboard.
2. Framework Preset: **Vite**.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Set Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

---

## 10. Technology Transparency Statement

- **Current Prototype (Functional):** Real in-browser WebRTC camera ingestion, simultaneous 543 3D landmark tracking, real mathematical head roll/yaw & eyebrow action unit calculations, rule-based NMM grammar classifiers, and weighted fusion guardrails.
- **Production Roadmap:** Custom trained spatio-temporal continuous ISL Transformer sequence models and fine-tuned Indic conversational LLM.
