import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Header } from '@/components/Header';
import { PredictionPanel } from '@/components/PredictionPanel';
import { SidePanel } from '@/components/SidePanel';
import { NotificationToast } from '@/components/NotificationToast';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useNotifications } from '@/hooks/useNotifications';
import { apiRequest } from '@/lib/queryClient';

interface PredictionData {
  multiplier: number;
  roundNumber: number;
  riskLevel: string;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  hash: string;
  isBigOdds: boolean;
}

interface SystemStats {
  successRate: number;
  avgMultiplier: number;
  bigOddsCount: number;
  currentTrend: string;
  aiConfidence: number;
}

interface AlertSettings {
  phoneNotifications: boolean;
  soundAlerts: boolean;
  minAlertMultiplier: number;
  maxAlertMultiplier: number;
}

export default function Dashboard() {
  const [currentPrediction, setCurrentPrediction] = useState<PredictionData | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [refreshCountdown, setRefreshCountdown] = useState(12.59);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMultiplier, setNotificationMultiplier] = useState(0);

  const queryClient = useQueryClient();
  const { isConnected, lastMessage } = useWebSocket();
  const { showNotification: showBrowserNotification, playSound } = useNotifications();

  // Fetch alert settings
  const { data: alertSettings } = useQuery<AlertSettings>({
    queryKey: ['/api/settings/alerts'],
    enabled: true,
  });

  // Fetch recent predictions
  const { data: recentPredictions = [] } = useQuery<any[]>({
    queryKey: ['/api/predictions/recent'],
    enabled: true,
  });

  // Fetch current round
  const { data: currentRoundData } = useQuery<{roundNumber: number}>({
    queryKey: ['/api/round/current'],
    enabled: true,
  });

  // Update alert settings mutation
  const updateAlertSettingsMutation = useMutation({
    mutationFn: async (settings: Partial<AlertSettings>) => {
      const response = await apiRequest('PUT', '/api/settings/alerts', settings);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/alerts'] });
    },
  });

  // Handle WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    switch (lastMessage.type) {
      case 'prediction':
        const { prediction, stats } = lastMessage.data;
        setCurrentPrediction(prediction);
        setSystemStats(stats);
        setRefreshCountdown(12.59);

        // Check for big odds alert
        if (prediction.isBigOdds && alertSettings) {
          if (alertSettings.phoneNotifications) {
            showBrowserNotification({
              title: 'Big Odds Alert!',
              body: `Predicted: ${prediction.multiplier}x`,
              tag: 'bigOdds',
            });
          }

          if (alertSettings.soundAlerts) {
            playSound(800, 200);
          }

          setNotificationMultiplier(prediction.multiplier);
          setShowNotification(true);
        }

        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/predictions/recent'] });
        break;

      case 'bigOddsAlert':
        const { multiplier } = lastMessage.data;
        if (alertSettings?.phoneNotifications) {
          showBrowserNotification({
            title: 'Big Odds Alert!',
            body: `Predicted: ${multiplier}x`,
            tag: 'bigOdds',
          });
        }

        if (alertSettings?.soundAlerts) {
          playSound(800, 200);
        }

        setNotificationMultiplier(multiplier);
        setShowNotification(true);
        break;
    }
  }, [lastMessage, alertSettings, showBrowserNotification, playSound, queryClient]);

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshCountdown(prev => Math.max(0, prev - 0.1));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const handleUpdateAlertSettings = useCallback((settings: Partial<AlertSettings>) => {
    updateAlertSettingsMutation.mutate(settings);
  }, [updateAlertSettingsMutation]);

  const handleDismissNotification = useCallback(() => {
    setShowNotification(false);
  }, []);

  return (
    <div className="bg-primary font-inter text-gray-100 min-h-screen">
      <Header
        currentRound={currentRoundData?.roundNumber || 5253018}
        isConnected={isConnected}
        alertsActive={!!(alertSettings?.phoneNotifications || alertSettings?.soundAlerts)}
      />

      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <PredictionPanel
            prediction={currentPrediction}
            stats={systemStats}
            recentPredictions={recentPredictions}
            refreshCountdown={refreshCountdown}
          />

          <SidePanel
            alertSettings={alertSettings || null}
            patternAnalysis={systemStats ? {
              currentTrend: systemStats.currentTrend,
              aiConfidence: systemStats.aiConfidence,
            } : null}
            currentPrediction={currentPrediction}
            isConnected={isConnected}
            onUpdateAlertSettings={handleUpdateAlertSettings}
          />
        </div>
      </div>

      <NotificationToast
        isVisible={showNotification}
        multiplier={notificationMultiplier}
        onDismiss={handleDismissNotification}
      />
    </div>
  );
}
