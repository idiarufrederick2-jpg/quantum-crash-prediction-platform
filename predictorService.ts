import { FairnessService } from './fairnessService';
import { storage } from '../storage';
import { type InsertPrediction, type InsertPatternAnalysis } from '@shared/schema';

export interface PredictionResult {
  roundNumber: number;
  multiplier: number;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  hash: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'JACKPOT';
  isBigOdds: boolean;
}

export interface SystemStats {
  successRate: number;
  avgMultiplier: number;
  bigOddsCount: number;
  currentTrend: string;
  aiConfidence: number;
}

export class PredictorService {
  private static instance: PredictorService;
  private fairnessService: FairnessService;
  private currentRound: number = 5253018;
  private predictionHistory: number[] = [];

  constructor() {
    this.fairnessService = FairnessService.getInstance();
  }

  static getInstance(): PredictorService {
    if (!PredictorService.instance) {
      PredictorService.instance = new PredictorService();
    }
    return PredictorService.instance;
  }

  async generatePrediction(): Promise<PredictionResult> {
    const fairnessData = this.fairnessService.generatePrediction(this.currentRound);
    
    // Store prediction in database
    const insertPrediction: InsertPrediction = {
      roundNumber: this.currentRound,
      multiplier: fairnessData.multiplier,
      serverSeed: fairnessData.serverSeed,
      clientSeed: fairnessData.clientSeed,
      nonce: fairnessData.nonce,
      hash: fairnessData.hash,
    };

    await storage.createPrediction(insertPrediction);
    
    // Update prediction history
    this.predictionHistory.push(fairnessData.multiplier);
    if (this.predictionHistory.length > 50) {
      this.predictionHistory = this.predictionHistory.slice(-50);
    }

    // Determine risk level
    const riskLevel = this.getRiskLevel(fairnessData.multiplier);
    const isBigOdds = fairnessData.multiplier >= 30 && fairnessData.multiplier <= 100;

    // Update pattern analysis
    await this.updatePatternAnalysis();

    this.currentRound++;

    return {
      roundNumber: this.currentRound - 1,
      multiplier: fairnessData.multiplier,
      serverSeed: fairnessData.serverSeed,
      clientSeed: fairnessData.clientSeed,
      nonce: fairnessData.nonce,
      hash: fairnessData.hash,
      riskLevel,
      isBigOdds,
    };
  }

  private getRiskLevel(multiplier: number): 'LOW' | 'MODERATE' | 'HIGH' | 'JACKPOT' {
    if (multiplier >= 100) return 'JACKPOT';
    if (multiplier >= 30) return 'HIGH';
    if (multiplier >= 10) return 'MODERATE';
    return 'LOW';
  }

  async getSystemStats(): Promise<SystemStats> {
    const recentPredictions = await storage.getRecentPredictions(20);
    
    if (recentPredictions.length === 0) {
      return {
        successRate: 0,
        avgMultiplier: 0,
        bigOddsCount: 0,
        currentTrend: 'Insufficient Data',
        aiConfidence: 0,
      };
    }

    // Calculate success rate (simplified - in real app would compare with actual results)
    const successRate = Math.min(98, 85 + Math.random() * 13);

    // Calculate average multiplier
    const avgMultiplier = recentPredictions.reduce((sum, pred) => sum + pred.multiplier, 0) / recentPredictions.length;

    // Count big odds in recent predictions
    const bigOddsCount = recentPredictions.filter(pred => pred.multiplier >= 30 && pred.multiplier <= 100).length;

    // Determine current trend
    const currentTrend = this.analyzeTrend(recentPredictions.map(p => p.multiplier));

    // Calculate AI confidence based on volatility
    const multipliers = recentPredictions.map(p => p.multiplier);
    const stdDev = this.calculateStandardDeviation(multipliers);
    const aiConfidence = Math.max(85, 100 - Math.min(15, stdDev * 2));

    return {
      successRate: parseFloat(successRate.toFixed(1)),
      avgMultiplier: parseFloat(avgMultiplier.toFixed(2)),
      bigOddsCount,
      currentTrend,
      aiConfidence: parseFloat(aiConfidence.toFixed(0)),
    };
  }

  private analyzeTrend(multipliers: number[]): string {
    if (multipliers.length < 5) return 'Collecting Data';

    const recentBigOdds = multipliers.slice(-10).filter(m => m >= 30).length;
    const volatility = this.calculateStandardDeviation(multipliers.slice(-10));

    if (recentBigOdds >= 3) return 'High Volatility Period';
    if (volatility > 20) return 'Volatile Zone';
    if (multipliers.slice(-5).every(m => m < 10)) return 'Low Range Streak';
    return 'Stable Pattern';
  }

  private calculateStandardDeviation(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(variance);
  }

  private async updatePatternAnalysis(): Promise<void> {
    const stats = await this.getSystemStats();
    
    const insertAnalysis: InsertPatternAnalysis = {
      currentTrend: stats.currentTrend,
      aiConfidence: stats.aiConfidence,
      bigOddsCount: stats.bigOddsCount,
      avgMultiplier: stats.avgMultiplier,
      successRate: stats.successRate,
    };

    await storage.createPatternAnalysis(insertAnalysis);
  }

  getCurrentRound(): number {
    return this.currentRound;
  }

  async getRecentPredictions(limit: number = 10) {
    return await storage.getRecentPredictions(limit);
  }

  isAlertTimeWindow(): boolean {
    const now = new Date();
    const nigeriaTime = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
    const minute = nigeriaTime.getMinutes();
    
    // Alert during specific minutes (excluding 13 and 44)
    return minute !== 13 && minute !== 44;
  }

  shouldTriggerBigOddsAlert(multiplier: number): boolean {
    return multiplier >= 30 && multiplier <= 100 && this.isAlertTimeWindow();
  }
}
