import React from 'react';
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './AreaChart.css';

const AreaChart = React.memo(({ 
  data, 
  title, 
  xAxisKey = 'name',
  areas = [],
  colors = ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b'],
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  valueFormatter,
  gradientFill = true
}) => {
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="area-chart-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }}>
              {entry.name}: {valueFormatter ? valueFormatter(entry.value) : `R$ ${entry.value.toFixed(2)}`}
            </p>
          ))}
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className="area-chart-container">
      {title && <h3 className="area-chart-title">{title}</h3>}
      <div className="area-chart-wrapper">
        <ResponsiveContainer width="100%" height={height}>
          <RechartsAreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              {gradientFill && areas.map((area, index) => (
                <linearGradient key={`gradient-${index}`} id={`gradient-${area.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors[index % colors.length]} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors[index % colors.length]} stopOpacity={0.1}/>
                </linearGradient>
              ))}
            </defs>
            {showGrid && (
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="var(--color-border)" 
                vertical={false} 
              />
            )}
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis 
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            {showTooltip && (
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: 'var(--color-primary)', strokeWidth: 1 }}
              />
            )}
            {showLegend && (
              <Legend 
                wrapperStyle={{ color: 'var(--color-text-secondary)' }} 
              />
            )}
            {areas.map((area, index) => (
              <Area
                key={area.dataKey}
                type="monotone"
                dataKey={area.dataKey}
                stackId={area.stackId || undefined}
                stroke={colors[index % colors.length]}
                fill={gradientFill ? `url(#gradient-${area.dataKey})` : colors[index % colors.length]}
                strokeWidth={2}
                name={area.name || area.dataKey}
              />
            ))}
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

AreaChart.displayName = 'AreaChart';

export default AreaChart;