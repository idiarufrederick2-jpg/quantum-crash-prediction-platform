import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { PredictorService } from "./services/predictorService";
import { FairnessService } from "./services/fairnessService";

export async function registerRoutes(app: Express): Promise<Server> {
  const predictorService = PredictorService.getInstance();
  const fairnessService = FairnessService.getInstance();

  // API Routes
  app.get("/api/prediction/current", async (req, res) => {
    try {
      const prediction = await predictorService.generatePrediction();
      const stats = await predictorService.getSystemStats();
      
      res.json({
        prediction,
        stats,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate prediction" });
    }
  });

  app.get("/api/predictions/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const predictions = await predictorService.getRecentPredictions(limit);
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent predictions" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await predictorService.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/settings/alerts", async (req, res) => {
    try {
      const settings = await storage.getAlertSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alert settings" });
    }
  });

  app.put("/api/settings/alerts", async (req, res) => {
    try {
      const settings = await storage.updateAlertSettings(req.body);
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to update alert settings" });
    }
  });

  app.post("/api/verify", async (req, res) => {
    try {
      const { serverSeed, clientSeed, nonce } = req.body;
      const verification = fairnessService.verifyPrediction(serverSeed, clientSeed, nonce);
      res.json(verification);
    } catch (error) {
      res.status(500).json({ error: "Failed to verify prediction" });
    }
  });

  app.get("/api/round/current", async (req, res) => {
    try {
      const currentRound = predictorService.getCurrentRound();
      res.json({ roundNumber: currentRound });
    } catch (error) {
      res.status(500).json({ error: "Failed to get current round" });
    }
  });

  // WebSocket Server
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store connected clients
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    clients.add(ws);
    
    ws.on('close', () => {
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    // Send initial data
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to prediction service'
    }));
  });

  // Broadcast predictions every 12.59 seconds
  setInterval(async () => {
    try {
      const prediction = await predictorService.generatePrediction();
      const stats = await predictorService.getSystemStats();
      
      const message = JSON.stringify({
        type: 'prediction',
        data: {
          prediction,
          stats,
          timestamp: new Date().toISOString(),
        }
      });

      // Broadcast to all connected clients
      clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });

      // Check for big odds alert
      if (predictorService.shouldTriggerBigOddsAlert(prediction.multiplier)) {
        const alertMessage = JSON.stringify({
          type: 'bigOddsAlert',
          data: {
            multiplier: prediction.multiplier,
            roundNumber: prediction.roundNumber,
            timestamp: new Date().toISOString(),
          }
        });

        clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(alertMessage);
          }
        });
      }

    } catch (error) {
      console.error('Error generating prediction:', error);
    }
  }, 12590); // 12.59 seconds

  return httpServer;
}
