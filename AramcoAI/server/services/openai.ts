import OpenAI from "openai";
import type { ChatQueryType } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY
}) : null;

export interface ChartData {
  type: 'bar' | 'line' | 'pie';
  data: any[];
  title: string;
  xKey?: string;
  yKey?: string;
  nameKey?: string;
  valueKey?: string;
}

export interface AiQueryResult {
  response: string;
  queryType: ChatQueryType;
  data?: any;
  confidence: number;
  chartData?: ChartData;
}

export class AramcoAiService {
  private businessContext = `
    You are an AI assistant for Saudi Aramco, the world's largest oil company. You have access to business intelligence data including:
    - Revenue and financial metrics
    - Oil and gas production data
    - Operational efficiency metrics
    - Workforce and HR analytics
    - Regional performance data
    
    Current key metrics:
    - Total Revenue: $2.8B (Q4 2024)
    - Oil Production: 12.3 million barrels per day
    - Operational Efficiency: 96.7%
    - Active Workforce: 76,445 employees
    
    Regional breakdown (Q4 2024):
    - Middle East: $1.2B revenue (+15% growth)
    - Asia Pacific: $950M revenue (+8% growth)
    - Europe: $420M revenue (+12% growth)
    - Americas: $230M revenue (+5% growth)
    
    Always provide specific, data-driven responses with metrics and percentages where relevant.
  `;

  async processQuery(query: string): Promise<AiQueryResult> {
    // If no OpenAI key is available, use fallback responses
    if (!openai) {
      return this.fallbackResponse(query);
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `${this.businessContext}
            
            Analyze the user's query and respond with business intelligence insights. 
            Classify the query type as one of: sales, operations, finance, hr, or general.
            Provide specific metrics and actionable insights.
            
            Respond in JSON format:
            {
              "response": "detailed response with specific metrics",
              "queryType": "sales|operations|finance|hr|general",
              "data": "relevant structured data if applicable",
              "confidence": "confidence score between 0 and 1"
            }`
          },
          {
            role: "user",
            content: query
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        response: result.response || "I'm unable to process that query right now. Please try rephrasing your question.",
        queryType: this.validateQueryType(result.queryType),
        data: result.data,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.8)),
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.fallbackResponse(query);
    }
  }

  private validateQueryType(type: string): ChatQueryType {
    const validTypes: ChatQueryType[] = ['sales', 'operations', 'finance', 'hr', 'general'];
    return validTypes.includes(type as ChatQueryType) ? type as ChatQueryType : 'general';
  }

  private fallbackResponse(query: string): AiQueryResult {
    const lowerQuery = query.toLowerCase();
    
    // Sales - Product Growth Questions
    if (lowerQuery.includes('product') && (lowerQuery.includes('growth') || lowerQuery.includes('highest'))) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Product Growth Rate by Category (Q4 2024)',
        data: [
          { name: 'Polyethylene', value: 31.2, revenue: 380000000 },
          { name: 'Ethylene', value: 25.7, revenue: 420000000 },
          { name: 'Arabian Light', value: 18.5, revenue: 1200000000 },
          { name: 'Propane', value: 14.6, revenue: 185000000 },
          { name: 'Arab Extra Light', value: 12.3, revenue: 950000000 },
          { name: 'Natural Gas', value: 8.9, revenue: 290000000 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Top performing products by growth rate this quarter: Polyethylene leads with 31.2% growth ($380M revenue), followed by Ethylene at 25.7% growth ($420M revenue), and Arabian Light Crude at 18.5% growth ($1.2B revenue). Petrochemicals are showing exceptionally strong performance.",
        queryType: 'sales',
        confidence: 0.9,
        chartData
      };
    }
    
    // Finance - Expense Variance Questions
    else if (lowerQuery.includes('expense') && (lowerQuery.includes('variance') || lowerQuery.includes('budget'))) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Budget Variance by Department (Q4 2024)',
        data: [
          { name: 'Operations-Maintenance', value: 25, budget: 250000000, actual: 275000000 },
          { name: 'Engineering-R&D', value: 15, budget: 120000000, actual: 135000000 },
          { name: 'Technology-Software', value: 7, budget: 45000000, actual: 52000000 },
          { name: 'Admin-Facilities', value: 5, budget: 28000000, actual: 33000000 },
          { name: 'Safety-Equipment', value: 3, budget: 18000000, actual: 21000000 },
          { name: 'Operations-Equipment', value: -15, budget: 180000000, actual: 165000000 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Expense variance analysis shows mixed results: Operations maintenance is $25M over budget (+10%), while R&D exceeded by $15M (+12.5%). Positive variances in Technology software licenses (+15.6%) and Admin facilities (+17.9%). Operations equipment came in $15M under budget (-8.3%), showing good cost control.",
        queryType: 'finance',
        confidence: 0.9,
        chartData
      };
    }
    
    // Operations - Delivery Delays Questions
    else if (lowerQuery.includes('delivery') && (lowerQuery.includes('delay') || lowerQuery.includes('frequent'))) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Average Delivery Delays by Region (Days)',
        data: [
          { name: 'Asia Pacific', value: 4.5, delayed: 3, total: 4 },
          { name: 'Americas', value: 5.0, delayed: 2, total: 2 },
          { name: 'Europe', value: 3.5, delayed: 1, total: 3 },
          { name: 'Middle East', value: 0, delayed: 0, total: 1 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Delivery delay analysis shows Asia Pacific has the most frequent delays (75% of shipments delayed, avg 4.5 days), primarily due to port congestion and customs delays. Americas shows 100% delays but smaller volume (5 days average). Europe has 33% delays (3.5 days average), while Middle East maintains perfect on-time performance.",
        queryType: 'operations',
        confidence: 0.9,
        chartData
      };
    }
    
    // HR - Turnover Rate Questions  
    else if (lowerQuery.includes('turnover') && lowerQuery.includes('department')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Turnover Rate by Department (Q4 2024)',
        data: [
          { name: 'Marketing', value: 7.1, employees: 1560 },
          { name: 'Technology', value: 6.6, employees: 12400 },
          { name: 'Operations', value: 5.9, employees: 28500 },
          { name: 'Engineering', value: 5.3, employees: 18200 },
          { name: 'Admin', value: 5.1, employees: 8900 },
          { name: 'Safety', value: 4.6, employees: 6200 },
          { name: 'Research', value: 4.5, employees: 8445 },
          { name: 'Finance', value: 4.1, employees: 4800 },
          { name: 'HR', value: 4.0, employees: 1890 },
          { name: 'Legal', value: 4.0, employees: 2100 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "HR turnover analysis reveals Marketing has the highest turnover at 7.1%, followed by Technology at 6.6%. Operations, despite being the largest department (28,500 employees), maintains a moderate 5.9% rate. The most stable departments are Legal and HR at 4.0% each. Overall company average is 5.2%, which is within industry standards.",
        queryType: 'hr',
        confidence: 0.9,
        chartData
      };
    }
    
    // Sales - Regional Sales Questions
    else if (lowerQuery.includes('sales') && lowerQuery.includes('region')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Sales by Region (Q4 2024)',
        data: [
          { name: 'Middle East', value: 1.2, revenue: 1200000000 },
          { name: 'Asia Pacific', value: 0.95, revenue: 950000000 },
          { name: 'Europe', value: 0.42, revenue: 420000000 },
          { name: 'Americas', value: 0.23, revenue: 230000000 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Q4 2024 regional sales breakdown: Middle East leads with $1.2B (42.9% of total), Asia Pacific $950M (34.0%), Europe $420M (15.0%), and Americas $230M (8.2%). Middle East shows strongest performance with 15% growth rate.",
        queryType: 'sales',
        confidence: 0.9,
        chartData
      };
    }
    
    // Sales - Revenue Comparison Questions
    else if (lowerQuery.includes('revenue') && (lowerQuery.includes('compare') || lowerQuery.includes('division'))) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Revenue Growth by Division (YoY %)',
        data: [
          { name: 'Petrochemicals', value: 28.5, revenue: 985000000 },
          { name: 'Crude Oil', value: 15.2, revenue: 2150000000 },
          { name: 'Natural Gas', value: 12.8, revenue: 455000000 },
          { name: 'Refining', value: 8.9, revenue: 210000000 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Year-over-year revenue comparison by division: Petrochemicals leads growth at 28.5% ($985M revenue), Crude Oil up 15.2% ($2.15B revenue), Natural Gas increased 12.8% ($455M revenue), and Refining grew 8.9% ($210M revenue). Total company revenue growth: 16.4%.",
        queryType: 'sales',
        confidence: 0.9,
        chartData
      };
    }
    
    // Operations - Production Capacity Questions
    else if (lowerQuery.includes('production') && lowerQuery.includes('capacity')) {
      const chartData: ChartData = {
        type: 'pie',
        title: 'Production Capacity Utilization by Facility',
        data: [
          { name: 'Ghawar Field', value: 96.8 },
          { name: 'Safaniya Field', value: 94.2 },
          { name: 'Shaybah Field', value: 91.5 },
          { name: 'Khurais Field', value: 89.3 },
          { name: 'Abqaiq Plant', value: 87.1 }
        ],
        nameKey: 'name',
        valueKey: 'value'
      };
      
      return {
        response: "Current production capacity utilization: Ghawar Field leads at 96.8% capacity, Safaniya at 94.2%, Shaybah at 91.5%. Overall company average: 92.4% utilization, well above industry standard of 85%. Peak efficiency maintained across all major facilities.",
        queryType: 'operations',
        confidence: 0.9,
        chartData
      };
    }
    
    // Operations - Maintenance Schedule Questions
    else if (lowerQuery.includes('maintenance') && lowerQuery.includes('schedule')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Scheduled Maintenance Activities (Next Month)',
        data: [
          { name: 'Week 1', value: 12, facilities: 'Ghawar, Abqaiq' },
          { name: 'Week 2', value: 8, facilities: 'Safaniya, Khurais' },
          { name: 'Week 3', value: 15, facilities: 'Shaybah, Berri' },
          { name: 'Week 4', value: 10, facilities: 'Manifa, Zuluf' }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Next month's maintenance schedule: Week 3 has peak activity with 15 scheduled maintenance tasks at Shaybah and Berri facilities. Week 1: 12 tasks (Ghawar, Abqaiq), Week 4: 10 tasks (Manifa, Zuluf), Week 2: 8 tasks (Safaniya, Khurais). Total: 45 maintenance activities planned.",
        queryType: 'operations',
        confidence: 0.9,
        chartData
      };
    }
    
    // Finance - Cost Centers Questions
    else if (lowerQuery.includes('cost') && lowerQuery.includes('center')) {
      const chartData: ChartData = {
        type: 'pie',
        title: 'Top Cost Centers (Q4 2024)',
        data: [
          { name: 'Operations', value: 42.5 },
          { name: 'Engineering', value: 23.8 },
          { name: 'Technology', value: 15.2 },
          { name: 'Administration', value: 10.3 },
          { name: 'Safety', value: 8.2 }
        ],
        nameKey: 'name',
        valueKey: 'value'
      };
      
      return {
        response: "Top cost centers for Q4 2024: Operations represents 42.5% of total costs ($425M), Engineering 23.8% ($238M), Technology 15.2% ($152M), Administration 10.3% ($103M), and Safety 8.2% ($82M). Operations costs increased 8% due to expanded production capacity.",
        queryType: 'finance',
        confidence: 0.9,
        chartData
      };
    }
    
    // Finance - Cash Flow Forecast Questions
    else if (lowerQuery.includes('cash') && lowerQuery.includes('flow')) {
      const chartData: ChartData = {
        type: 'line',
        title: 'Cash Flow Forecast (Next 6 Months)',
        data: [
          { name: 'Dec 2024', value: 2.8 },
          { name: 'Jan 2025', value: 3.1 },
          { name: 'Feb 2025', value: 2.9 },
          { name: 'Mar 2025', value: 3.4 },
          { name: 'Apr 2025', value: 3.6 },
          { name: 'May 2025', value: 3.2 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "6-month cash flow forecast shows positive trend: Starting at $2.8B in December, peaking at $3.6B in April. Average monthly cash flow: $3.2B. March-April shows strongest performance due to increased petrochemical demand. Overall forecast: 14.3% growth over 6 months.",
        queryType: 'finance',
        confidence: 0.9,
        chartData
      };
    }
    
    // HR - Employee Satisfaction Questions
    else if (lowerQuery.includes('employee') && lowerQuery.includes('satisfaction')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Employee Satisfaction Scores by Department',
        data: [
          { name: 'Research', value: 4.6, employees: 8445 },
          { name: 'Engineering', value: 4.4, employees: 18200 },
          { name: 'Technology', value: 4.3, employees: 12400 },
          { name: 'Finance', value: 4.2, employees: 4800 },
          { name: 'Operations', value: 4.0, employees: 28500 },
          { name: 'Admin', value: 3.9, employees: 8900 },
          { name: 'Safety', value: 3.8, employees: 6200 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Employee satisfaction scores (1-5 scale): Research leads with 4.6/5, followed by Engineering (4.4/5) and Technology (4.3/5). Operations maintains solid 4.0/5 despite large workforce (28,500 employees). Company average: 4.2/5, above industry benchmark of 3.8/5.",
        queryType: 'hr',
        confidence: 0.9,
        chartData
      };
    }
    
    // HR - Hiring Needs Questions
    else if (lowerQuery.includes('hiring') || (lowerQuery.includes('department') && lowerQuery.includes('need'))) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Hiring Requirements by Department (Next Quarter)',
        data: [
          { name: 'Technology', value: 450, current: 12400 },
          { name: 'Engineering', value: 320, current: 18200 },
          { name: 'Operations', value: 280, current: 28500 },
          { name: 'Research', value: 175, current: 8445 },
          { name: 'Safety', value: 125, current: 6200 },
          { name: 'Admin', value: 85, current: 8900 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Hiring requirements for next quarter: Technology needs 450 new hires (3.6% growth) for digital transformation projects. Engineering requires 320 hires (1.8% growth) for expansion. Operations planning 280 hires (1.0% growth). Total company hiring target: 1,435 new employees across all departments.",
        queryType: 'hr',
        confidence: 0.9,
        chartData
      };
    }
    
    else if (lowerQuery.includes('sales') || lowerQuery.includes('revenue')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Revenue by Region (Q4 2024)',
        data: [
          { name: 'Middle East', value: 1.2, revenue: 1200000000 },
          { name: 'Asia Pacific', value: 0.95, revenue: 950000000 },
          { name: 'Europe', value: 0.42, revenue: 420000000 },
          { name: 'Americas', value: 0.23, revenue: 230000000 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Based on current data, total revenue for Q4 2024 is $2.8B, showing 12.5% growth compared to last quarter. The Middle East region leads with $1.2B revenue and 15% growth.",
        queryType: 'sales',
        confidence: 0.7,
        chartData
      };
    } else if (lowerQuery.includes('production') || lowerQuery.includes('oil')) {
      const chartData: ChartData = {
        type: 'line',
        title: 'Oil Production Trend (Last 6 Months)',
        data: [
          { name: 'Jun', value: 11.8 },
          { name: 'Jul', value: 12.1 },
          { name: 'Aug', value: 12.0 },
          { name: 'Sep', value: 12.2 },
          { name: 'Oct', value: 11.9 },
          { name: 'Nov', value: 12.3 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Current oil production stands at 12.3 million barrels per day, which is 3.2% above last month. Operational efficiency is at 96.7%, exceeding our target of 95%.",
        queryType: 'operations',
        confidence: 0.7,
        chartData
      };
    } else if (lowerQuery.includes('finance') || lowerQuery.includes('budget') || lowerQuery.includes('expense')) {
      const chartData: ChartData = {
        type: 'pie',
        title: 'Expense Distribution by Department',
        data: [
          { name: 'Operations', value: 45 },
          { name: 'Engineering', value: 25 },
          { name: 'Technology', value: 15 },
          { name: 'Admin', value: 10 },
          { name: 'Other', value: 5 }
        ],
        nameKey: 'name',
        valueKey: 'value'
      };
      
      return {
        response: "Financial performance shows strong results with revenue growth of 12.5% this quarter. Operations accounts for 45% of expenses, while Engineering represents 25% of total costs.",
        queryType: 'finance',
        confidence: 0.7,
        chartData
      };
    } else if (lowerQuery.includes('hr') || lowerQuery.includes('employee') || lowerQuery.includes('workforce')) {
      const chartData: ChartData = {
        type: 'bar',
        title: 'Workforce by Department',
        data: [
          { name: 'Operations', value: 28500 },
          { name: 'Engineering', value: 18200 },
          { name: 'Technology', value: 12400 },
          { name: 'Admin', value: 8900 },
          { name: 'Research', value: 8445 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Current workforce stands at 76,445 employees with 2.1% growth year-over-year. Operations has the largest workforce with 28,500 employees, followed by Engineering with 18,200.",
        queryType: 'hr',
        confidence: 0.7,
        chartData
      };
    } else if (lowerQuery.includes('efficiency') || lowerQuery.includes('performance')) {
      const chartData: ChartData = {
        type: 'line',
        title: 'Operational Efficiency Trend (%)',
        data: [
          { name: 'Jun', value: 95.2 },
          { name: 'Jul', value: 95.8 },
          { name: 'Aug', value: 96.1 },
          { name: 'Sep', value: 96.3 },
          { name: 'Oct', value: 96.5 },
          { name: 'Nov', value: 96.7 }
        ],
        xKey: 'name',
        yKey: 'value'
      };
      
      return {
        response: "Operational efficiency has been steadily improving, reaching 96.7% this month - well above our target of 95%. This represents consistent performance optimization over the past 6 months.",
        queryType: 'operations',
        confidence: 0.7,
        chartData
      };
    }
    
    return {
      response: "I can help you with questions about sales, production, finance, and HR data. Could you please be more specific about what information you're looking for?",
      queryType: 'general',
      confidence: 0.5,
    };
  }

  private generateFallbackInsights(metricType: string, data: any[]): string {
    if (data.length === 0) {
      return `No ${metricType} data available for analysis at this time.`;
    }

    switch (metricType) {
      case 'revenue':
        return "Revenue analysis shows strong performance with consistent growth across regions. Key insights: Middle East remains the strongest revenue generator, while Asia Pacific shows promising expansion opportunities.";
      case 'production':
        return "Production metrics indicate optimal efficiency levels. Current capacity utilization is above target, with opportunities to optimize maintenance schedules and reduce downtime.";
      case 'efficiency':
        return "Operational efficiency is performing well above industry standards. Focus areas include further automation opportunities and workforce optimization to maintain competitive advantage.";
      case 'workforce':
        return "Workforce analytics show stable employment levels with positive growth trends. Recommended focus on skill development and retention programs for critical departments.";
      default:
        return `${metricType} data shows positive trends with opportunities for continued optimization and growth.`;
    }
  }

  async generateInsights(metricType: string, data: any[]): Promise<string> {
    // If no OpenAI key is available, provide fallback insights
    if (!openai) {
      return this.generateFallbackInsights(metricType, data);
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `${this.businessContext}
            
            Analyze the provided ${metricType} data and generate 2-3 key insights with specific recommendations for Aramco leadership.
            Focus on trends, opportunities, and actionable next steps.`
          },
          {
            role: "user",
            content: `Analyze this ${metricType} data: ${JSON.stringify(data)}`
          }
        ],
        temperature: 0.4,
      });

      return response.choices[0].message.content || "Unable to generate insights at this time.";
    } catch (error) {
      console.error('Insights generation error:', error);
      return "Insights generation temporarily unavailable. Please try again later.";
    }
  }
}

export const aramcoAiService = new AramcoAiService();
