import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aramcoAiService } from "./services/openai";
import { insertChatMessageSchema, insertAiResponseSchema } from "@shared/schema";
import { z } from "zod";

const chatQuerySchema = z.object({
  query: z.string().min(1),
  sessionId: z.string().min(1),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get business metrics
  app.get("/api/metrics", async (req, res) => {
    try {
      const metrics = await storage.getBusinessMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // Get metrics by type
  app.get("/api/metrics/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const metrics = await storage.getBusinessMetricsByType(type);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch metrics by type" });
    }
  });

  // Get regional performance
  app.get("/api/regional-performance", async (req, res) => {
    try {
      const performance = await storage.getRegionalPerformance();
      res.json(performance);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch regional performance" });
    }
  });

  // Get production data
  app.get("/api/production", async (req, res) => {
    try {
      const production = await storage.getProductionData();
      res.json(production);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch production data" });
    }
  });

  // Get chat messages for a session
  app.get("/api/chat/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getChatMessages(sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // Process AI chat query
  app.post("/api/chat", async (req, res) => {
    try {
      const { query, sessionId } = chatQuerySchema.parse(req.body);

      // Save user message
      await storage.createChatMessage({
        sessionId,
        content: query,
        isUser: 1,
      });

      // Process query with AI
      const aiResult = await aramcoAiService.processQuery(query);

      // Save AI response message with chart data
      const aiMessage = await storage.createChatMessage({
        sessionId,
        content: aiResult.response,
        isUser: 0,
        chartData: aiResult.chartData,
      });

      // Save AI response for analytics
      await storage.createAiResponse({
        query,
        response: aiResult.response,
        queryType: aiResult.queryType,
        data: aiResult.data || aiResult.chartData,
      });

      res.json({
        response: aiResult.response,
        queryType: aiResult.queryType,
        confidence: aiResult.confidence,
        chartData: aiResult.chartData,
        messageId: aiMessage.id,
      });
    } catch (error) {
      console.error('Chat processing error:', error);
      res.status(500).json({ message: "Failed to process chat query" });
    }
  });

  // Generate insights for specific metric type
  app.post("/api/insights/:metricType", async (req, res) => {
    try {
      const { metricType } = req.params;
      const metrics = await storage.getBusinessMetricsByType(metricType);
      
      if (metrics.length === 0) {
        return res.status(404).json({ message: "No data found for this metric type" });
      }

      const insights = await aramcoAiService.generateInsights(metricType, metrics);
      res.json({ insights, metricType });
    } catch (error) {
      console.error('Insights generation error:', error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  // Get AI response analytics
  app.get("/api/analytics/queries", async (req, res) => {
    try {
      const responses = await storage.getAiResponses();
      res.json(responses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch query analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
