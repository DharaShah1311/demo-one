import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

interface ChartCardProps {
  title: string;
  period: string;
  data?: any[];
  "data-testid"?: string;
}

export default function ChartCard({ title, period, data, "data-testid": testId }: ChartCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("12months");

  // Fetch production data for production trends
  const { data: productionData = [] } = useQuery<any[]>({
    queryKey: ["/api/production"],
    enabled: title === "Production Trends"
  });

  // Process production data for trending visualization
  const getProductionTrendsData = () => {
    if (productionData.length === 0) {
      // Fallback sample data with vibrant trends
      return [
        { month: 'Jun', total: 11.8, dhahran: 4.2, ghawar: 3.8, safaniya: 2.8, target: 12.0 },
        { month: 'Jul', total: 12.1, dhahran: 4.1, ghawar: 3.9, safaniya: 2.9, target: 12.0 },
        { month: 'Aug', total: 12.0, dhahran: 4.3, ghawar: 4.0, safaniya: 2.7, target: 12.0 },
        { month: 'Sep', total: 12.2, dhahran: 4.0, ghawar: 3.9, safaniya: 3.0, target: 12.0 },
        { month: 'Oct', total: 11.9, dhahran: 4.2, ghawar: 4.1, safaniya: 2.8, target: 12.0 },
        { month: 'Nov', total: 12.3, dhahran: 4.4, ghawar: 4.0, safaniya: 2.9, target: 12.0 }
      ];
    }

    // Process real production data by month
    const monthlyData: any = {};
    productionData.forEach((item: any) => {
      const month = new Date(item.date).toLocaleDateString('en-US', { month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { month, total: 0, target: 12.0 };
      }
      monthlyData[month].total += item.volume;
      monthlyData[month][item.facility.toLowerCase().replace(' ', '_')] = item.volume;
    });

    return Object.values(monthlyData).slice(-6); // Last 6 months
  };

  // Process regional data for better visualization
  const getRegionalData = () => {
    if (!data || data.length === 0) return [];
    
    return data.map((item: any) => ({
      region: item.region,
      revenue: item.revenue / 1000000000, // Convert to billions
      production: item.production,
      efficiency: item.efficiency,
      growth: item.growthRate,
      revenueFormatted: `$${(item.revenue / 1000000000).toFixed(1)}B`
    }));
  };

  const renderChart = () => {
    if (title === "Production Trends") {
      const chartData = getProductionTrendsData();
      
      return (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="month" 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              domain={['dataMin - 0.5', 'dataMax + 0.5']}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: any, name: string) => [`${value} Million bpd`, name === 'total' ? 'Total Production' : name === 'target' ? 'Target' : name]}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="target"
              stroke="#10b981"
              fillOpacity={1}
              fill="url(#colorTarget)"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Target"
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#colorTotal)"
              strokeWidth={3}
              name="Actual Production"
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    } else if (title === "Regional Performance") {
      const chartData = getRegionalData();
      
      return (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.4}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="region" 
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              interval={0}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: any, name: string) => {
                if (name === 'revenue') return [`$${value.toFixed(1)}B`, 'Revenue'];
                if (name === 'production') return [`${value} Million bpd`, 'Production'];
                if (name === 'growth') return [`+${value}%`, 'Growth Rate'];
                return [value, name];
              }}
            />
            <Legend />
            <Bar 
              dataKey="revenue" 
              fill="url(#colorRevenue)"
              radius={[4, 4, 0, 0]}
              name="Revenue (Billions)"
            />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return (
      <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-4 animate-pulse"></div>
          <p className="text-gray-600 text-sm">Chart Loading...</p>
        </div>
      </div>
    );
  };

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50" data-testid={testId}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent" data-testid={`${testId}-title`}>
            {title}
          </CardTitle>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px] border-gray-200 hover:border-blue-300 transition-colors" data-testid={`${testId}-period-select`}>
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="12months">Last 12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-gray-500 mt-1">{period}</p>
      </CardHeader>
      <CardContent className="pt-2">
        <div data-testid={`${testId}-chart-area`}>
          {renderChart()}
        </div>
        
        {/* Interactive data summary */}
        {data && data.length > 0 && title === "Regional Performance" && (
          <div className="mt-4 grid grid-cols-2 gap-4" data-testid={`${testId}-data-summary`}>
            {data.slice(0, 4).map((item: any, index: number) => (
              <div key={index} className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">{item.region}</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    +{item.growthRate}%
                  </span>
                </div>
                <div className="text-lg font-bold text-gray-900 mt-1">
                  ${(item.revenue / 1000000000).toFixed(1)}B
                </div>
                <div className="text-xs text-gray-500">
                  {item.production}M bpd • {item.efficiency}% efficiency
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
