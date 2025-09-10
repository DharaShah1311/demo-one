import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface ChartData {
  type: 'bar' | 'line' | 'pie';
  data: any[];
  title: string;
  xKey?: string;
  yKey?: string;
  nameKey?: string;
  valueKey?: string;
}

interface ChatChartProps {
  chartData: ChartData;
  "data-testid"?: string;
}

// Vibrant color palette for charts
const COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald  
  '#8b5cf6', // Purple
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#f97316'  // Orange
];

export default function ChatChart({ chartData, "data-testid": testId }: ChatChartProps) {
  const { type, data, title, xKey, yKey, nameKey, valueKey } = chartData;

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart 
              data={data} 
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.7} />
              <XAxis 
                dataKey={xKey || 'name'} 
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#374151'
                }}
                cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                formatter={(value: any, name: string) => {
                  if (name === 'value' && typeof value === 'number') {
                    if (value > 1000000000) {
                      return [`$${(value / 1000000000).toFixed(1)}B`, 'Revenue'];
                    } else if (value > 1000000) {
                      return [`$${(value / 1000000).toFixed(1)}M`, 'Revenue'];
                    } else {
                      return [value, name];
                    }
                  }
                  return [value, name];
                }}
              />
              <Bar 
                dataKey={yKey || 'value'} 
                fill="url(#barGradient)"
                radius={[6, 6, 0, 0]}
                stroke="#3b82f6"
                strokeWidth={0}
                onMouseEnter={(data, index) => {
                  // Add subtle animation on hover
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.7} />
              <XAxis 
                dataKey={xKey || 'name'} 
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#374151'
                }}
                cursor={{ stroke: '#10b981', strokeWidth: 2, strokeDasharray: '5 5' }}
              />
              <Line 
                type="monotone" 
                dataKey={yKey || 'value'} 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 5, stroke: '#ffffff' }}
                activeDot={{ r: 7, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={90}
                innerRadius={30}
                fill="#8884d8"
                dataKey={valueKey || 'value'}
                nameKey={nameKey || 'name'}
                paddingAngle={2}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[index % COLORS.length]}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#374151'
                }}
                formatter={(value: any, name: string) => {
                  if (typeof value === 'number') {
                    return [`${value}%`, name];
                  }
                  return [value, name];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-5 my-4 shadow-lg hover:shadow-xl transition-shadow duration-300" data-testid={testId}>
      <h4 className="text-lg font-semibold text-gray-800 mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent" data-testid={`${testId}-title`}>
        📊 {title}
      </h4>
      <div className="bg-white rounded-lg p-3 border border-gray-100 shadow-sm" data-testid={`${testId}-chart`}>
        {renderChart()}
      </div>
    </div>
  );
}