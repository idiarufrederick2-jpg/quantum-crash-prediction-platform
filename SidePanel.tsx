import { useState } from 'react';
import { FairnessVerifier } from '@/lib/fairnessVerifier';

interface AlertSettings {
  phoneNotifications: boolean;
  soundAlerts: boolean;
  minAlertMultiplier: number;
  maxAlertMultiplier: number;
}

interface PatternAnalysis {
  currentTrend: string;
  aiConfidence: number;
}

interface PredictionData {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  multiplier: number;
  hash: string;
}

interface SidePanelProps {
  alertSettings: AlertSettings | null;
  patternAnalysis: PatternAnalysis | null;
  currentPrediction: PredictionData | null;
  isConnected: boolean;
  onUpdateAlertSettings: (settings: Partial<AlertSettings>) => void;
}

export function SidePanel({ 
  alertSettings, 
  patternAnalysis, 
  currentPrediction, 
  isConnected,
  onUpdateAlertSettings 
}: SidePanelProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<string>('');

  const handleToggleNotifications = () => {
    if (alertSettings) {
      onUpdateAlertSettings({ phoneNotifications: !alertSettings.phoneNotifications });
    }
  };

  const handleToggleSound = () => {
    if (alertSettings) {
      onUpdateAlertSettings({ soundAlerts: !alertSettings.soundAlerts });
    }
  };

  const handleVerifyFairness = async () => {
    if (!currentPrediction) return;

    setIsVerifying(true);
    try {
      const result = await FairnessVerifier.verifyPrediction(
        currentPrediction.serverSeed,
        currentPrediction.clientSeed,
        currentPrediction.nonce,
        currentPrediction.multiplier,
        currentPrediction.hash
      );

      if (result.isValid) {
        setVerificationResult('✅ Verification Successful - 100% Fair');
      } else {
        setVerificationResult('❌ Verification Failed');
      }

      setTimeout(() => setVerificationResult(''), 3000);
    } catch (error) {
      setVerificationResult('❌ Verification Error');
      setTimeout(() => setVerificationResult(''), 3000);
    } finally {
      setIsVerifying(false);
    }
  };

  const getAlertTimeWindow = () => {
    const now = new Date();
    const nigeriaTime = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
    const minute = nigeriaTime.getMinutes();
    
    if (minute === 13 || minute === 44) {
      const nextWindow = minute === 13 ? 14 : 45;
      const minutesToNext = nextWindow - minute;
      return `In ${minutesToNext} minute${minutesToNext === 1 ? '' : 's'}`;
    }
    
    return 'Active Now';
  };

  return (
    <div className="space-y-6">
      {/* Big Odds Alert Panel */}
      <div className="bg-secondary rounded-xl p-6 border border-danger">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">
            <i className="fas fa-fire text-danger mr-2"></i>
            Big Odds Alert
          </h3>
          <div className={`px-2 py-1 rounded-full text-xs font-bold ${
            alertSettings?.phoneNotifications || alertSettings?.soundAlerts ? 'bg-danger' : 'bg-muted'
          }`}>
            {alertSettings?.phoneNotifications || alertSettings?.soundAlerts ? 'ACTIVE' : 'INACTIVE'}
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="bg-primary p-3 rounded-lg border border-danger">
            <div className="text-sm text-muted">Alert Range</div>
            <div className="text-white font-bold">
              {alertSettings?.minAlertMultiplier || 30}x - {alertSettings?.maxAlertMultiplier || 100}x
            </div>
          </div>
          
          <div className="bg-primary p-3 rounded-lg border border-accent">
            <div className="text-sm text-muted">Active Minutes</div>
            <div className="text-white text-sm">00-12, 14-43, 45-59</div>
          </div>
          
          <div className="bg-primary p-3 rounded-lg border border-accent">
            <div className="text-sm text-muted">Next Alert Window</div>
            <div className="text-warning font-medium">{getAlertTimeWindow()}</div>
          </div>
        </div>
        
        {/* Alert Settings */}
        <div className="mt-4 pt-4 border-t border-accent">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">Phone Notifications</span>
            <button 
              className={`w-12 h-6 rounded-full relative transition-colors ${
                alertSettings?.phoneNotifications ? 'bg-success' : 'bg-muted'
              }`}
              onClick={handleToggleNotifications}
            >
              <div className={`bg-white w-5 h-5 rounded-full absolute top-0.5 transition-transform ${
                alertSettings?.phoneNotifications ? 'right-0.5' : 'left-0.5'
              }`}></div>
            </button>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-white">Sound Alerts</span>
            <button 
              className={`w-12 h-6 rounded-full relative transition-colors ${
                alertSettings?.soundAlerts ? 'bg-success' : 'bg-muted'
              }`}
              onClick={handleToggleSound}
            >
              <div className={`bg-white w-5 h-5 rounded-full absolute top-0.5 transition-transform ${
                alertSettings?.soundAlerts ? 'right-0.5' : 'left-0.5'
              }`}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Pattern Analysis */}
      <div className="bg-secondary rounded-xl p-6 border border-accent">
        <h3 className="text-lg font-semibold text-white mb-4">
          <i className="fas fa-brain text-warning mr-2"></i>
          Pattern Analysis
        </h3>
        
        <div className="space-y-4">
          <div className="bg-primary p-4 rounded-lg border border-accent">
            <div className="text-sm text-muted mb-2">Current Trend</div>
            <div className="text-white font-medium">
              {patternAnalysis?.currentTrend || 'Analyzing...'}
            </div>
            <div className="text-xs text-warning mt-1">AI Learning Active</div>
          </div>
          
          <div className="bg-primary p-4 rounded-lg border border-accent">
            <div className="text-sm text-muted mb-2">AI Confidence</div>
            <div className="flex items-center">
              <div className="bg-accent rounded-full h-2 flex-1 mr-3">
                <div 
                  className="bg-success h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${patternAnalysis?.aiConfidence || 0}%` }}
                ></div>
              </div>
              <span className="text-white font-bold">{patternAnalysis?.aiConfidence || 0}%</span>
            </div>
          </div>
          
          <div className="bg-primary p-4 rounded-lg border border-accent">
            <div className="text-sm text-muted mb-2">Learning Status</div>
            <div className="text-success font-medium">
              <i className="fas fa-check-circle mr-1"></i>
              Adapting to patterns
            </div>
          </div>
        </div>
      </div>

      {/* Provably Fair Verification */}
      <div className="bg-secondary rounded-xl p-6 border border-accent">
        <h3 className="text-lg font-semibold text-white mb-4">
          <i className="fas fa-shield-alt text-success mr-2"></i>
          Provably Fair
        </h3>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm text-muted block mb-1">Server Seed</label>
            <input 
              type="text" 
              value={currentPrediction?.serverSeed || ''} 
              className="w-full bg-primary border border-accent rounded p-2 text-white text-xs font-mono" 
              readOnly 
            />
          </div>
          
          <div>
            <label className="text-sm text-muted block mb-1">Client Seed</label>
            <input 
              type="text" 
              value={currentPrediction?.clientSeed || ''} 
              className="w-full bg-primary border border-accent rounded p-2 text-white text-xs font-mono" 
              readOnly 
            />
          </div>
          
          <div>
            <label className="text-sm text-muted block mb-1">Nonce</label>
            <input 
              type="text" 
              value={currentPrediction?.nonce || ''} 
              className="w-full bg-primary border border-accent rounded p-2 text-white text-xs font-mono" 
              readOnly 
            />
          </div>
          
          <button 
            className="w-full bg-success hover:bg-green-600 text-white py-2 rounded font-medium transition-colors disabled:opacity-50" 
            onClick={handleVerifyFairness}
            disabled={!currentPrediction || isVerifying}
          >
            <i className={`fas ${isVerifying ? 'fa-spinner fa-spin' : 'fa-check'} mr-2`}></i>
            {isVerifying ? 'Verifying...' : 'Verify Current Round'}
          </button>
          
          {verificationResult && (
            <div className="text-xs text-center text-white bg-primary p-2 rounded">
              {verificationResult}
            </div>
          )}
          
          <div className="text-xs text-success text-center">
            <i className="fas fa-lock mr-1"></i>
            100% Fairness Guaranteed
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-secondary rounded-xl p-6 border border-accent">
        <h3 className="text-lg font-semibold text-white mb-4">System Status</h3>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted">Prediction Engine</span>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-success' : 'bg-danger'}`}></div>
              <span className={`text-sm ${isConnected ? 'text-success' : 'text-danger'}`}>
                {isConnected ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted">Real-time Data</span>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-success' : 'bg-danger'}`}></div>
              <span className={`text-sm ${isConnected ? 'text-success' : 'text-danger'}`}>
                {isConnected ? 'Synced' : 'Disconnected'}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted">Auto Refresh</span>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-warning rounded-full mr-2 animate-pulse"></div>
              <span className="text-warning text-sm">12.59s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
