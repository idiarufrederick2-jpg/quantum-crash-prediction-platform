import { useState, useEffect } from 'react';
import { CrashChart } from './CrashChart';

interface PredictionData {
  multiplier: number;
  roundNumber: number;
  riskLevel: string;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  hash: string;
}

interface Stats {
  successRate: number;
  avgMultiplier: number;
  bigOddsCount: number;
}

interface RecentPrediction {
  id: string;
  roundNumber: number;
  multiplier: number;
  isHit: boolean | null;
  timestamp: Date;
}

interface PredictionPanelProps {
  prediction: PredictionData | null;
  stats: Stats | null;
  recentPredictions: RecentPrediction[];
  refreshCountdown: number;
}

export function PredictionPanel({ 
  prediction, 
  stats, 
  recentPredictions, 
  refreshCountdown 
}: PredictionPanelProps) {
  const [chartData, setChartData] = useState<number[]>([]);
  const [chartLabels, setChartLabels] = useState<string[]>([]);

  useEffect(() => {
    if (recentPredictions.length > 0) {
      const data = recentPredictions.slice(-10).reverse().map(p => p.multiplier);
      const labels = recentPredictions.slice(-10).reverse().map((p, i) => `Round ${i + 1}`);
      setChartData(data);
      setChartLabels(labels);
    }
  }, [recentPredictions]);

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'JACKPOT': return 'text-purple-400';
      case 'HIGH': return 'text-danger';
      case 'MODERATE': return 'text-warning';
      default: return 'text-success';
    }
  };

  const getRiskLevelBg = (riskLevel: string) => {
    switch (riskLevel) {
      case 'JACKPOT': return 'bg-purple-600';
      case 'HIGH': return 'bg-danger';
      case 'MODERATE': return 'bg-warning';
      default: return 'bg-success';
    }
  };

  const getRiskLevelText = (riskLevel: string) => {
    switch (riskLevel) {
      case 'JACKPOT': return 'JACKPOT ZONE';
      case 'HIGH': return 'HIGH ODDS ALERT';
      case 'MODERATE': return 'MODERATE RISK';
      default: return 'SAFE ZONE';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 min ago';
    return `${minutes} min ago`;
  };

  return (
    <div className="lg:col-span-2">
      {/* Current Prediction Card */}
      <div className="bg-secondary rounded-xl p-6 mb-6 border border-accent">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-semibold text-white">Current Prediction</h2>
          <div className="flex items-center space-x-2">
            <div className="bg-success px-3 py-1 rounded-full text-xs font-medium">
              <span>{stats?.successRate || 0}% Accuracy</span>
            </div>
            <div className="bg-accent px-3 py-1 rounded-full text-xs font-medium">
              <span>Next: {refreshCountdown.toFixed(1)}s</span>
            </div>
          </div>
        </div>
        
        {/* Main Prediction Display */}
        <div className="text-center py-8 bg-primary rounded-lg border border-accent">
          <div className={`text-6xl font-bold mb-2 ${
            prediction ? getRiskLevelColor(prediction.riskLevel) : 'text-muted'
          }`}>
            {prediction ? `${prediction.multiplier}x` : '--.-x'}
          </div>
          <div className="text-lg text-muted mb-4">Predicted Crash Point</div>
          
          {/* Risk Level Indicator */}
          {prediction && (
            <div className={`inline-flex items-center px-4 py-2 rounded-full ${
              getRiskLevelBg(prediction.riskLevel)
            }`}>
              <i className="fas fa-exclamation-triangle mr-2"></i>
              <span className="font-medium text-white">
                {getRiskLevelText(prediction.riskLevel)}
              </span>
            </div>
          )}
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-primary p-4 rounded-lg text-center border border-accent">
            <div className="text-2xl font-bold text-success">{stats?.successRate || 0}%</div>
            <div className="text-sm text-muted">Success Rate</div>
          </div>
          <div className="bg-primary p-4 rounded-lg text-center border border-accent">
            <div className="text-2xl font-bold text-warning">{stats?.avgMultiplier?.toFixed(1) || '0.0'}x</div>
            <div className="text-sm text-muted">Avg Last 10</div>
          </div>
          <div className="bg-primary p-4 rounded-lg text-center border border-accent">
            <div className="text-2xl font-bold text-danger">{stats?.bigOddsCount || 0}</div>
            <div className="text-sm text-muted">Big Odds Today</div>
          </div>
        </div>
      </div>

      {/* Prediction History Chart */}
      <div className="bg-secondary rounded-xl p-6 border border-accent">
        <h3 className="text-lg font-semibold text-white mb-4">Crash History</h3>
        
        {chartData.length > 0 ? (
          <CrashChart data={chartData} labels={chartLabels} />
        ) : (
          <div className="h-64 flex items-center justify-center bg-primary rounded-lg border border-accent">
            <div className="text-muted">No data available</div>
          </div>
        )}
        
        {/* Recent Predictions List */}
        <div className="mt-6">
          <h4 className="text-md font-medium text-white mb-3">Recent Predictions</h4>
          <div className="space-y-2">
            {recentPredictions.slice(0, 3).map((prediction) => (
              <div key={prediction.id} className="flex justify-between items-center bg-primary p-3 rounded-lg border border-accent">
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-muted">Round N{prediction.roundNumber}</span>
                  <span className="text-white font-medium">{prediction.multiplier}x</span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    prediction.isHit === null ? 'bg-muted text-white' :
                    prediction.isHit ? 'bg-success text-white' : 'bg-danger text-white'
                  }`}>
                    {prediction.isHit === null ? 'Pending' : prediction.isHit ? 'Hit' : 'Miss'}
                  </span>
                </div>
                <span className="text-sm text-muted">{formatTimeAgo(prediction.timestamp)}</span>
              </div>
            ))}
            
            {recentPredictions.length === 0 && (
              <div className="text-center py-4 text-muted">
                No recent predictions available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
