'use client';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

type ChartType = 'line' | 'bar' | 'pie';

interface RevenueChartProps {
  /** Chart data */
  data: Array<Record<string, string | number>>;
  /** Type of chart */
  type: ChartType;
  /** Key for X-axis (line/bar charts) */
  xAxisKey?: string;
  /** Key for Y-axis values */
  dataKey: string;
  /** Additional data keys for multi-series charts */
  additionalDataKeys?: Array<{ key: string; color: string; label: string }>;
  /** Chart title */
  title?: string;
  /** Chart height in pixels */
  height?: number;
  /** Custom colors for pie chart */
  colors?: string[];
  /** Format function for values */
  valueFormatter?: (value: number) => string;
  /** Show grid */
  showGrid?: boolean;
  /** Show legend */
  showLegend?: boolean;
  /** Custom className */
  className?: string;
}

const DEFAULT_COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#14B8A6', // teal
  '#F97316', // orange
];

/**
 * RevenueChart Component
 *
 * Flexible chart component for displaying revenue and analytics data
 * Supports line, bar, and pie charts
 *
 * @example
 * ```tsx
 * // Line chart
 * <RevenueChart
 *   data={revenueData}
 *   type="line"
 *   xAxisKey="date"
 *   dataKey="revenue"
 *   title="Daily Revenue"
 * />
 *
 * // Bar chart with multiple series
 * <RevenueChart
 *   data={ordersData}
 *   type="bar"
 *   xAxisKey="status"
 *   dataKey="count"
 *   additionalDataKeys={[
 *     { key: 'revenue', color: '#10B981', label: 'Revenue' }
 *   ]}
 * />
 *
 * // Pie chart
 * <RevenueChart
 *   data={categoryData}
 *   type="pie"
 *   dataKey="value"
 * />
 * ```
 */
export function RevenueChart({
  data,
  type,
  xAxisKey = 'name',
  dataKey,
  additionalDataKeys = [],
  title,
  height = 300,
  colors = DEFAULT_COLORS,
  valueFormatter = (value) => `$${value.toLocaleString()}`,
  showGrid = true,
  showLegend = true,
  className = '',
}: RevenueChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200 ${className}`}
        style={{ height }}
      >
        <div className="text-center p-6">
          <svg
            className="w-12 h-12 text-gray-400 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-gray-600 text-sm">No data available</p>
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          {type === 'pie' ? (
            <>
              <p className="font-semibold text-gray-900">{payload[0].name}</p>
              <p className="text-sm text-gray-600">
                {valueFormatter(payload[0].value)}
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-gray-900 mb-2">
                {payload[0].payload[xAxisKey]}
              </p>
              {payload.map((entry: any, index: number) => (
                <p key={index} className="text-sm" style={{ color: entry.color }}>
                  {entry.name}: {valueFormatter(entry.value)}
                </p>
              ))}
            </>
          )}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
              <XAxis
                dataKey={xAxisKey}
                stroke="#6B7280"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#6B7280"
                fontSize={12}
                tickLine={false}
                tickFormatter={(value) => valueFormatter(value)}
              />
              <Tooltip content={<CustomTooltip />} />
              {showLegend && <Legend />}
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={colors[0]}
                strokeWidth={2}
                dot={{ fill: colors[0], r: 4 }}
                activeDot={{ r: 6 }}
              />
              {additionalDataKeys.map((item, index) => (
                <Line
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  stroke={item.color}
                  strokeWidth={2}
                  dot={{ fill: item.color, r: 4 }}
                  activeDot={{ r: 6 }}
                  name={item.label}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
              <XAxis
                dataKey={xAxisKey}
                stroke="#6B7280"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#6B7280"
                fontSize={12}
                tickLine={false}
                tickFormatter={(value) => valueFormatter(value)}
              />
              <Tooltip content={<CustomTooltip />} />
              {showLegend && <Legend />}
              <Bar dataKey={dataKey} fill={colors[0]} radius={[8, 8, 0, 0]} />
              {additionalDataKeys.map((item, index) => (
                <Bar
                  key={item.key}
                  dataKey={item.key}
                  fill={item.color}
                  radius={[8, 8, 0, 0]}
                  name={item.label}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey={dataKey}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              {showLegend && <Legend />}
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
      {renderChart()}
    </div>
  );
}
