
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "./AnalyticsChart.css";

function AnalyticsChart({
  title,
  data = [],
  dataKey,
  color = "#8F3043",
}) {
  const isRevenueChart = dataKey === "revenue";

  const formatValue = (value) =>
    isRevenueChart
      ? `₹${Number(value).toLocaleString("en-IN")}`
      : Number(value).toLocaleString("en-IN");

  return (
    <div className="analytics-chart-card">
      <h3>{title}</h3>

      <div className="analytics-chart">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: 5,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E8D8D0"
              />

              <XAxis
                dataKey="day"
                tick={{ fill: "#8B7774", fontSize: 12 }}
                axisLine={{ stroke: "#E8D8D0" }}
                tickLine={false}
              />

              <YAxis
                tickFormatter={formatValue}
                tick={{ fill: "#8B7774", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  formatValue(value),
                  isRevenueChart ? "Revenue" : "Orders",
                ]}
              />

              <Bar
                dataKey={dataKey}
                fill={color}
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="analytics-chart-empty">
            No chart data available.
          </p>
        )}
      </div>
    </div>
  );
}

export default AnalyticsChart;
