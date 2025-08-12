import { type Prediction, type InsertPrediction, type AlertSettings, type InsertAlertSettings, type PatternAnalysis, type InsertPatternAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Predictions
  getPrediction(id: string): Promise<Prediction | undefined>;
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  getRecentPredictions(limit: number): Promise<Prediction[]>;
  updatePredictionResult(id: string, isHit: boolean, actualMultiplier: number): Promise<void>;
  
  // Alert Settings
  getAlertSettings(): Promise<AlertSettings | undefined>;
  updateAlertSettings(settings: InsertAlertSettings): Promise<AlertSettings>;
  
  // Pattern Analysis
  getLatestPatternAnalysis(): Promise<PatternAnalysis | undefined>;
  createPatternAnalysis(analysis: InsertPatternAnalysis): Promise<PatternAnalysis>;
  getPatternHistory(limit: number): Promise<PatternAnalysis[]>;
}

export class MemStorage implements IStorage {
  private predictions: Map<string, Prediction>;
  private alertSettings: AlertSettings | undefined;
  private patternAnalyses: Map<string, PatternAnalysis>;

  constructor() {
    this.predictions = new Map();
    this.patternAnalyses = new Map();
    
    // Initialize default alert settings
    this.alertSettings = {
      id: randomUUID(),
      phoneNotifications: true,
      soundAlerts: true,
      minAlertMultiplier: 30,
      maxAlertMultiplier: 100,
    };
  }

  async getPrediction(id: string): Promise<Prediction | undefined> {
    return this.predictions.get(id);
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const prediction: Prediction = {
      ...insertPrediction,
      id,
      timestamp: new Date(),
      isHit: null,
      actualMultiplier: null,
    };
    this.predictions.set(id, prediction);
    return prediction;
  }

  async getRecentPredictions(limit: number): Promise<Prediction[]> {
    const allPredictions = Array.from(this.predictions.values());
    return allPredictions
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async updatePredictionResult(id: string, isHit: boolean, actualMultiplier: number): Promise<void> {
    const prediction = this.predictions.get(id);
    if (prediction) {
      prediction.isHit = isHit;
      prediction.actualMultiplier = actualMultiplier;
      this.predictions.set(id, prediction);
    }
  }

  async getAlertSettings(): Promise<AlertSettings | undefined> {
    return this.alertSettings;
  }

  async updateAlertSettings(settings: InsertAlertSettings): Promise<AlertSettings> {
    this.alertSettings = {
      id: this.alertSettings?.id || randomUUID(),
      phoneNotifications: settings.phoneNotifications ?? true,
      soundAlerts: settings.soundAlerts ?? true,
      minAlertMultiplier: settings.minAlertMultiplier ?? 30,
      maxAlertMultiplier: settings.maxAlertMultiplier ?? 100,
    };
    return this.alertSettings;
  }

  async getLatestPatternAnalysis(): Promise<PatternAnalysis | undefined> {
    const analyses = Array.from(this.patternAnalyses.values());
    return analyses
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
  }

  async createPatternAnalysis(insertAnalysis: InsertPatternAnalysis): Promise<PatternAnalysis> {
    const id = randomUUID();
    const analysis: PatternAnalysis = {
      id,
      timestamp: new Date(),
      currentTrend: insertAnalysis.currentTrend,
      aiConfidence: insertAnalysis.aiConfidence,
      bigOddsCount: insertAnalysis.bigOddsCount ?? 0,
      avgMultiplier: insertAnalysis.avgMultiplier,
      successRate: insertAnalysis.successRate,
    };
    this.patternAnalyses.set(id, analysis);
    return analysis;
  }

  async getPatternHistory(limit: number): Promise<PatternAnalysis[]> {
    const allAnalyses = Array.from(this.patternAnalyses.values());
    return allAnalyses
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
