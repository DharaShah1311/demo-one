interface MetricCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  growth?: string;
  period?: string;
  "data-testid"?: string;
}

export default function MetricCard({ title, value, icon, growth, period, "data-testid": testId }: MetricCardProps) {
  const isPositiveGrowth = growth?.startsWith("+");
  
  // Get dynamic colors based on metric type
  const getCardColors = (title: string) => {
    switch (title.toLowerCase()) {
      case 'total revenue':
        return {
          gradient: 'from-emerald-400 to-green-600',
          iconBg: 'bg-emerald-100',
          iconColor: 'text-emerald-600',
          border: 'border-emerald-200',
          glow: 'shadow-emerald-100'
        };
      case 'oil production':
        return {
          gradient: 'from-blue-400 to-blue-600',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          border: 'border-blue-200',
          glow: 'shadow-blue-100'
        };
      case 'operational efficiency':
        return {
          gradient: 'from-purple-400 to-purple-600',
          iconBg: 'bg-purple-100',
          iconColor: 'text-purple-600',
          border: 'border-purple-200',
          glow: 'shadow-purple-100'
        };
      case 'active workforce':
        return {
          gradient: 'from-orange-400 to-red-500',
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          border: 'border-orange-200',
          glow: 'shadow-orange-100'
        };
      default:
        return {
          gradient: 'from-gray-400 to-gray-600',
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
          border: 'border-gray-200',
          glow: 'shadow-gray-100'
        };
    }
  };

  const colors = getCardColors(title);
  
  return (
    <div 
      className={`
        metric-card relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl 
        ${colors.border} ${colors.glow} border-2 shadow-lg
        bg-gradient-to-br from-white to-gray-50 p-6 rounded-lg
        group cursor-pointer
      `} 
      data-testid={testId}
    >
      {/* Animated background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-r ${colors.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
      
      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors mb-2" data-testid={`${testId}-title`}>
            {title}
          </p>
          <p className="text-3xl font-bold text-gray-900 group-hover:text-gray-800 transition-colors" data-testid={`${testId}-value`}>
            {value}
          </p>
        </div>
        {icon && (
          <div className={`
            w-14 h-14 ${colors.iconBg} ${colors.iconColor} rounded-lg 
            flex items-center justify-center
            group-hover:scale-110 transition-transform duration-200
            shadow-sm
          `} data-testid={`${testId}-icon`}>
            {icon}
          </div>
        )}
      </div>
      
      {growth && (
        <div className="mt-4 flex items-center justify-between relative z-10">
          <div className="flex items-center space-x-2">
            <span 
              className={`
                text-sm font-semibold px-3 py-1 rounded-full
                ${isPositiveGrowth 
                  ? 'bg-green-100 text-green-700 border border-green-200' 
                  : 'bg-red-100 text-red-700 border border-red-200'
                }
              `}
              data-testid={`${testId}-growth`}
            >
              {growth}
            </span>
            {period && (
              <span className="text-sm text-gray-500" data-testid={`${testId}-period`}>
                {period}
              </span>
            )}
          </div>
          
          {/* Trend indicator */}
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isPositiveGrowth ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isPositiveGrowth ? (
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
            )}
          </div>
        </div>
      )}
      
      {/* Progress bar indicator */}
      <div className="mt-3 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden relative z-10">
        <div 
          className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full transition-all duration-1000 ease-out`}
          style={{ 
            width: title.includes('Efficiency') ? '96.7%' : 
                   title.includes('Revenue') ? '87%' : 
                   title.includes('Production') ? '82%' : '75%' 
          }}
        ></div>
      </div>
    </div>
  );
}
