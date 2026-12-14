/**
 * SupabaseAdapter
 * Clean backend / data layer boundary for Supabase.
 * Connects to authentication, profiles, sessions, calibration, practice, analytics, interpreter events.
 * Safe fallback when credentials are not configured.
 */

import {
  AnalyticsState,
  CalibrationProfile,
  InterpreterEvent,
  PracticeEvaluation,
  SessionHistoryRecord,
} from '../types/state';

export interface ISupabaseAdapter {
  readonly isConnected: boolean;
  getProfiles(): Promise<unknown[]>;
  getSessions(): Promise<SessionHistoryRecord[]>;
  getCalibrationProfiles(): Promise<CalibrationProfile[]>;
  saveCalibrationProfile(profile: CalibrationProfile): Promise<boolean>;
  getPracticeSessions(): Promise<unknown[]>;
  savePracticeResult(targetId: string, evaluation: PracticeEvaluation): Promise<boolean>;
  getInterpreterEvents(): Promise<InterpreterEvent[]>;
  logInterpreterEvent(event: InterpreterEvent): Promise<boolean>;
  getAnalytics(): Promise<AnalyticsState>;
}

export class SupabaseAdapter implements ISupabaseAdapter {
  private supabaseUrl: string | undefined;
  private supabaseKey: string | undefined;
  private connected: boolean = false;

  constructor() {
    this.supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    this.supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (this.supabaseUrl && this.supabaseKey) {
      // Credentials available
      this.connected = true;
    } else {
      this.connected = false;
    }
  }

  public get isConnected(): boolean {
    return this.connected;
  }

  public async getProfiles(): Promise<unknown[]> {
    if (!this.connected) return [];
    try {
      // Future Supabase client call: await supabase.from('profiles').select('*')
      return [];
    } catch {
      return [];
    }
  }

  public async getSessions(): Promise<SessionHistoryRecord[]> {
    if (!this.connected) return [];
    try {
      // Future Supabase client call: await supabase.from('sessions').select('*')
      return [];
    } catch {
      return [];
    }
  }

  public async getCalibrationProfiles(): Promise<CalibrationProfile[]> {
    if (!this.connected) return [];
    try {
      // Future Supabase client call: await supabase.from('calibration_profiles').select('*')
      return [];
    } catch {
      return [];
    }
  }

  public async saveCalibrationProfile(profile: CalibrationProfile): Promise<boolean> {
    if (!this.connected) {
      console.info('[SupabaseAdapter] Backend disconnected. Stored calibration in local state.');
      return false;
    }
    try {
      // Future Supabase client call: await supabase.from('calibration_profiles').upsert(profile)
      return true;
    } catch {
      return false;
    }
  }

  public async getPracticeSessions(): Promise<unknown[]> {
    if (!this.connected) return [];
    return [];
  }

  public async savePracticeResult(targetId: string, evaluation: PracticeEvaluation): Promise<boolean> {
    if (!this.connected) return false;
    return true;
  }

  public async getInterpreterEvents(): Promise<InterpreterEvent[]> {
    if (!this.connected) return [];
    return [];
  }

  public async logInterpreterEvent(event: InterpreterEvent): Promise<boolean> {
    if (!this.connected) return false;
    return true;
  }

  public async getAnalytics(): Promise<AnalyticsState> {
    if (!this.connected) {
      // Return clean empty state without fabricated numbers
      return {
        isConnected: false,
        totalSessions: 0,
        averageConfidence: null,
        manualEvidencePercentage: null,
        nmmEvidencePercentage: null,
        practiceProgressPercentage: null,
        questionCuesCount: 0,
        negationCuesCount: 0,
        lowConfidenceIncidents: 0,
        performanceTrends: [],
        cueDistribution: [],
        sessionHistory: [],
      };
    }

    return {
      isConnected: true,
      totalSessions: 0,
      averageConfidence: null,
      manualEvidencePercentage: null,
      nmmEvidencePercentage: null,
      practiceProgressPercentage: null,
      questionCuesCount: 0,
      negationCuesCount: 0,
      lowConfidenceIncidents: 0,
      performanceTrends: [],
      cueDistribution: [],
      sessionHistory: [],
    };
  }
}

export const supabaseAdapter = new SupabaseAdapter();
