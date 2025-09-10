import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Business Metrics
export const businessMetrics = pgTable("business_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metricType: text("metric_type").notNull(), // 'revenue', 'production', 'efficiency', 'workforce'
  value: real("value").notNull(),
  unit: text("unit").notNull(), // 'USD', 'bpd', '%', 'count'
  period: text("period").notNull(), // 'Q4_2024', 'Nov_2024', etc.
  region: text("region"), // 'Middle East', 'Asia Pacific', etc.
  department: text("department"), // 'Engineering', 'Operations', etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Chat Messages
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  content: text("content").notNull(),
  isUser: integer("is_user").notNull(), // 0 for AI, 1 for user
  chartData: jsonb("chart_data").default(null), // For storing chart visualization data
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// AI Query Responses
export const aiResponses = pgTable("ai_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  query: text("query").notNull(),
  response: text("response").notNull(),
  queryType: text("query_type").notNull(), // 'sales', 'operations', 'finance', 'hr'
  data: jsonb("data"), // structured data returned
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Regional Performance
export const regionalPerformance = pgTable("regional_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  region: text("region").notNull(),
  revenue: real("revenue").notNull(),
  production: real("production").notNull(),
  efficiency: real("efficiency").notNull(),
  growthRate: real("growth_rate").notNull(),
  period: text("period").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Production Data
export const productionData = pgTable("production_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  facility: text("facility").notNull(),
  productType: text("product_type").notNull(), // 'crude_oil', 'natural_gas', 'petrochemicals'
  volume: real("volume").notNull(),
  unit: text("unit").notNull(),
  date: timestamp("date").notNull(),
  efficiency: real("efficiency"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Schemas
export const insertBusinessMetricSchema = createInsertSchema(businessMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertAiResponseSchema = createInsertSchema(aiResponses).omit({
  id: true,
  createdAt: true,
});

export const insertRegionalPerformanceSchema = createInsertSchema(regionalPerformance).omit({
  id: true,
  createdAt: true,
});

export const insertProductionDataSchema = createInsertSchema(productionData).omit({
  id: true,
  createdAt: true,
});

// Product Performance (for Sales queries)
export const productPerformance = pgTable("product_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productName: text("product_name").notNull(),
  category: text("category").notNull(), // 'crude_oil', 'petrochemicals', 'natural_gas'
  quarter: text("quarter").notNull(), // 'Q1_2024', 'Q2_2024', etc.
  revenue: real("revenue").notNull(),
  growthRate: real("growth_rate").notNull(),
  volume: real("volume").notNull(),
  unit: text("unit").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Budget vs Expenses (for Finance queries)
export const budgetExpenses = pgTable("budget_expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  department: text("department").notNull(),
  category: text("category").notNull(), // 'operations', 'maintenance', 'technology', etc.
  budgetAmount: real("budget_amount").notNull(),
  actualAmount: real("actual_amount").notNull(),
  variance: real("variance").notNull(),
  period: text("period").notNull(), // 'Q4_2024', 'Nov_2024', etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Delivery Operations (for Operations queries)
export const deliveryOperations = pgTable("delivery_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  region: text("region").notNull(),
  destination: text("destination").notNull(),
  productType: text("product_type").notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  actualDate: timestamp("actual_date"),
  delayDays: integer("delay_days").default(0),
  delayReason: text("delay_reason"),
  status: text("status").notNull(), // 'on_time', 'delayed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// HR Turnover (for HR queries)
export const hrTurnover = pgTable("hr_turnover", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  department: text("department").notNull(),
  totalEmployees: integer("total_employees").notNull(),
  newHires: integer("new_hires").notNull(),
  departures: integer("departures").notNull(),
  turnoverRate: real("turnover_rate").notNull(),
  period: text("period").notNull(), // 'Q4_2024', 'Nov_2024', etc.
  averageTenure: real("average_tenure"), // in years
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Types
export type BusinessMetric = typeof businessMetrics.$inferSelect;
export type InsertBusinessMetric = z.infer<typeof insertBusinessMetricSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type AiResponse = typeof aiResponses.$inferSelect;
export type InsertAiResponse = z.infer<typeof insertAiResponseSchema>;
export type RegionalPerformance = typeof regionalPerformance.$inferSelect;
export type InsertRegionalPerformance = z.infer<typeof insertRegionalPerformanceSchema>;
export type ProductionData = typeof productionData.$inferSelect;
export type InsertProductionData = z.infer<typeof insertProductionDataSchema>;
export type ProductPerformance = typeof productPerformance.$inferSelect;
export type BudgetExpenses = typeof budgetExpenses.$inferSelect;
export type DeliveryOperations = typeof deliveryOperations.$inferSelect;
export type HrTurnover = typeof hrTurnover.$inferSelect;

// Chat Query Types
export const ChatQueryType = z.enum(['sales', 'operations', 'finance', 'hr', 'general']);
export type ChatQueryType = z.infer<typeof ChatQueryType>;
