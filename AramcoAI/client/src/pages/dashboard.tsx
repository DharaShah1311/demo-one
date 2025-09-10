import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MetricCard from "@/components/metric-card";
import ChatInterface from "@/components/chat-interface";
import SampleQueries from "@/components/sample-queries";
import ChartCard from "@/components/chart-card";

export default function Dashboard() {
  const [chatSessionId] = useState(() => `session-${Date.now()}`);

  const { data: metrics = [], isLoading: metricsLoading } = useQuery<any[]>({
    queryKey: ["/api/metrics"],
  });

  const { data: regionalData = [], isLoading: regionalLoading } = useQuery<any[]>({
    queryKey: ["/api/regional-performance"],
  });

  const formatMetricValue = (value: number, unit: string) => {
    if (unit === "USD") {
      return `$${(value / 1000000000).toFixed(1)}B`;
    }
    if (unit === "Million bpd") {
      return `${value}M bpd`;
    }
    if (unit === "%") {
      return `${value}%`;
    }
    if (unit === "employees") {
      return value.toLocaleString();
    }
    return `${value} ${unit}`;
  };

  const getMetricIcon = (type: string) => {
    switch (type) {
      case 'revenue':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-testid="icon-revenue">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
          </svg>
        );
      case 'production':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-testid="icon-production">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
        );
      case 'efficiency':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-testid="icon-efficiency">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        );
      case 'workforce':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" data-testid="icon-workforce">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
        );
      default:
        return null;
    }
  };

  const getMetricLabel = (type: string) => {
    switch (type) {
      case 'revenue':
        return "Total Revenue";
      case 'production':
        return "Oil Production";
      case 'efficiency':
        return "Operational Efficiency";
      case 'workforce':
        return "Active Workforce";
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 border-b border-blue-200 shadow-xl">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30 shadow-lg" data-testid="logo-aramco">
                <span className="text-white font-bold text-xl">A</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white drop-shadow-sm" data-testid="title-main">Aramco AI Digital Assistant</h1>
                <p className="text-blue-100 text-sm" data-testid="subtitle-main">Business Intelligence Dashboard • Real-time Insights</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-blue-100 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-lg" data-testid="status-indicator"></div>
                <span data-testid="status-text">AI Assistant Active</span>
              </div>
              <button 
                className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/30 transition-all duration-200 border border-white/30 shadow-lg"
                data-testid="button-settings"
              >
                Settings
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-81px)]">
        {/* Main Dashboard Area */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">
            {/* Key Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {metricsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-card p-6 rounded-lg border border-border shadow-sm animate-pulse" data-testid={`metric-skeleton-${i}`}>
                    <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                    <div className="h-8 bg-muted rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                ))
              ) : (
                metrics.map((metric: any) => (
                  <MetricCard
                    key={metric.id}
                    title={getMetricLabel(metric.metricType)}
                    value={formatMetricValue(metric.value, metric.unit)}
                    icon={getMetricIcon(metric.metricType)}
                    growth="+12.5%" // This would come from calculation in a real app
                    period="vs last quarter"
                    data-testid={`metric-card-${metric.metricType}`}
                  />
                ))
              )}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard
                title="Production Trends"
                period="Last 12 Months"
                data-testid="chart-production-trends"
              />
              <ChartCard
                title="Regional Performance"
                period="Q4 2024"
                data={regionalData}
                data-testid="chart-regional-performance"
              />
            </div>

            {/* Sample Queries Section */}
            <SampleQueries sessionId={chatSessionId} data-testid="sample-queries-section" />
          </div>
        </div>

        {/* AI Chat Sidebar */}
        <ChatInterface sessionId={chatSessionId} data-testid="chat-interface" />
      </div>
    </div>
  );
}
