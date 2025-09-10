import {
  type BusinessMetric,
  type InsertBusinessMetric,
  type ChatMessage,
  type InsertChatMessage,
  type AiResponse,
  type InsertAiResponse,
  type RegionalPerformance,
  type InsertRegionalPerformance,
  type ProductionData,
  type InsertProductionData,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Business Metrics
  getBusinessMetrics(): Promise<BusinessMetric[]>;
  getBusinessMetricsByType(type: string): Promise<BusinessMetric[]>;
  createBusinessMetric(metric: InsertBusinessMetric): Promise<BusinessMetric>;

  // Chat Messages
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // AI Responses
  getAiResponses(): Promise<AiResponse[]>;
  createAiResponse(response: InsertAiResponse): Promise<AiResponse>;

  // Regional Performance
  getRegionalPerformance(): Promise<RegionalPerformance[]>;
  createRegionalPerformance(performance: InsertRegionalPerformance): Promise<RegionalPerformance>;

  // Production Data
  getProductionData(): Promise<ProductionData[]>;
  getProductionDataByDateRange(startDate: Date, endDate: Date): Promise<ProductionData[]>;
  createProductionData(data: InsertProductionData): Promise<ProductionData>;
}

export class MemStorage implements IStorage {
  private businessMetrics: Map<string, BusinessMetric>;
  private chatMessages: Map<string, ChatMessage>;
  private aiResponses: Map<string, AiResponse>;
  private regionalPerformance: Map<string, RegionalPerformance>;
  private productionData: Map<string, ProductionData>;

  constructor() {
    this.businessMetrics = new Map();
    this.chatMessages = new Map();
    this.aiResponses = new Map();
    this.regionalPerformance = new Map();
    this.productionData = new Map();
    
    // Initialize with current Aramco business data
    this.initializeData();
  }

  private initializeData() {
    // Current business metrics
    const currentMetrics: InsertBusinessMetric[] = [
      {
        metricType: 'revenue',
        value: 2800000000,
        unit: 'USD',
        period: 'Q4_2024',
        region: 'Global',
        department: null,
      },
      {
        metricType: 'production',
        value: 12.3,
        unit: 'Million bpd',
        period: 'Nov_2024',
        region: 'Global',
        department: 'Operations',
      },
      {
        metricType: 'efficiency',
        value: 96.7,
        unit: '%',
        period: 'Nov_2024',
        region: 'Global',
        department: 'Operations',
      },
      {
        metricType: 'workforce',
        value: 76445,
        unit: 'employees',
        period: 'Nov_2024',
        region: 'Global',
        department: 'HR',
      },
    ];

    // Regional performance data
    const regions: InsertRegionalPerformance[] = [
      {
        region: 'Middle East',
        revenue: 1200000000,
        production: 7.2,
        efficiency: 97.5,
        growthRate: 15.0,
        period: 'Q4_2024',
      },
      {
        region: 'Asia Pacific',
        revenue: 950000000,
        production: 3.1,
        efficiency: 96.8,
        growthRate: 8.0,
        period: 'Q4_2024',
      },
      {
        region: 'Europe',
        revenue: 420000000,
        production: 1.5,
        efficiency: 95.9,
        growthRate: 12.0,
        period: 'Q4_2024',
      },
      {
        region: 'Americas',
        revenue: 230000000,
        production: 0.5,
        efficiency: 96.2,
        growthRate: 5.0,
        period: 'Q4_2024',
      },
    ];

    // Initialize metrics
    currentMetrics.forEach(metric => {
      this.createBusinessMetric(metric);
    });

    // Initialize regional data
    regions.forEach(region => {
      this.createRegionalPerformance(region);
    });
  }

  // Business Metrics
  async getBusinessMetrics(): Promise<BusinessMetric[]> {
    return Array.from(this.businessMetrics.values());
  }

  async getBusinessMetricsByType(type: string): Promise<BusinessMetric[]> {
    return Array.from(this.businessMetrics.values()).filter(
      metric => metric.metricType === type
    );
  }

  async createBusinessMetric(insertMetric: InsertBusinessMetric): Promise<BusinessMetric> {
    const id = randomUUID();
    const metric: BusinessMetric = {
      ...insertMetric,
      id,
      region: insertMetric.region || null,
      department: insertMetric.department || null,
      createdAt: new Date(),
    };
    this.businessMetrics.set(id, metric);
    return metric;
  }

  // Chat Messages
  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values()).filter(
      message => message.sessionId === sessionId
    ).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      chartData: insertMessage.chartData || null,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }

  // AI Responses
  async getAiResponses(): Promise<AiResponse[]> {
    return Array.from(this.aiResponses.values());
  }

  async createAiResponse(insertResponse: InsertAiResponse): Promise<AiResponse> {
    const id = randomUUID();
    const response: AiResponse = {
      ...insertResponse,
      id,
      data: insertResponse.data || null,
      createdAt: new Date(),
    };
    this.aiResponses.set(id, response);
    return response;
  }

  // Regional Performance
  async getRegionalPerformance(): Promise<RegionalPerformance[]> {
    return Array.from(this.regionalPerformance.values());
  }

  async createRegionalPerformance(insertPerformance: InsertRegionalPerformance): Promise<RegionalPerformance> {
    const id = randomUUID();
    const performance: RegionalPerformance = {
      ...insertPerformance,
      id,
      createdAt: new Date(),
    };
    this.regionalPerformance.set(id, performance);
    return performance;
  }

  // Production Data
  async getProductionData(): Promise<ProductionData[]> {
    return Array.from(this.productionData.values());
  }

  async getProductionDataByDateRange(startDate: Date, endDate: Date): Promise<ProductionData[]> {
    return Array.from(this.productionData.values()).filter(
      data => data.date >= startDate && data.date <= endDate
    );
  }

  async createProductionData(insertData: InsertProductionData): Promise<ProductionData> {
    const id = randomUUID();
    const data: ProductionData = {
      ...insertData,
      id,
      efficiency: insertData.efficiency || null,
      createdAt: new Date(),
    };
    this.productionData.set(id, data);
    return data;
  }
}

export const storage = new MemStorage();
