import { useEffect, useState } from 'react';
import { FairnessVerifier } from '@/lib/fairnessVerifier';

interface HeaderProps {
  currentRound: number;
  isConnected: boolean;
  alertsActive: boolean;
}

export function Header({ currentRound, isConnected, alertsActive }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const nigeriaTime = FairnessVerifier.getNigeriaTime();
      setCurrentTime(FairnessVerifier.formatTime(nigeriaTime));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-secondary border-b border-accent p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <h1 className="text-2xl font-bold text-white">
            <i className="fas fa-chart-line text-warning mr-2"></i>
            Crash Predictor Pro
          </h1>
          <div className="bg-accent px-4 py-2 rounded-lg">
            <span className="text-sm text-muted">Round</span>
            <span className="text-lg font-bold text-white ml-2">N{currentRound}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Nigeria Time Display */}
          <div className="bg-accent px-4 py-2 rounded-lg text-center">
            <div className="text-xs text-muted">Nigeria Time (WAT)</div>
            <div className="text-lg font-bold text-white">
              {currentTime}
            </div>
          </div>
          
          {/* Connection Status */}
          <div className={`px-3 py-2 rounded-lg flex items-center ${
            isConnected ? 'bg-success' : 'bg-danger'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              isConnected ? 'bg-white' : 'bg-gray-300'
            }`}></div>
            <span className="text-sm font-medium">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          
          {/* Alert Status */}
          <div className={`px-3 py-2 rounded-lg flex items-center ${
            alertsActive ? 'bg-success' : 'bg-muted'
          }`}>
            <i className="fas fa-bell text-white mr-2"></i>
            <span className="text-sm font-medium">
              {alertsActive ? 'Alerts Active' : 'Alerts Off'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
