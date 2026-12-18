
import { useState } from "react";
import { CalendarDays, Award } from "lucide-react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import StatCard from "../../components/admin/StatCard";
import AnalyticsChart from "../../components/admin/AnalyticsChart";

import "./Analytics.css";

function Analytics() {
  const [period, setPeriod] = useState("week");

  const todayRevenue = [
    { day: "9 AM", revenue: 400 },
    { day: "10 AM", revenue: 600 },
    { day: "11 AM", revenue: 500 },
    { day: "12 PM", revenue: 800 },
    { day: "1 PM", revenue: 700 },
    { day: "2 PM", revenue: 900 },
  ];

  const todayOrders = [
    { day: "9 AM", orders: 4 },
    { day: "10 AM", orders: 6 },
    { day: "11 AM", orders: 5 },
    { day: "12 PM", orders: 8 },
    { day: "1 PM", orders: 7 },
    { day: "2 PM", orders: 9 },
  ];

  const weeklyRevenue = [
    { day: "Mon", revenue: 3200 },
    { day: "Tue", revenue: 4500 },
    { day: "Wed", revenue: 3800 },
    { day: "Thu", revenue: 5200 },
    { day: "Fri", revenue: 6100 },
    { day: "Sat", revenue: 4800 },
    { day: "Sun", revenue: 5500 },
  ];

  const weeklyOrders = [
    { day: "Mon", orders: 35 },
    { day: "Tue", orders: 42 },
    { day: "Wed", orders: 38 },
    { day: "Thu", orders: 55 },
    { day: "Fri", orders: 65 },
    { day: "Sat", orders: 48 },
    { day: "Sun", orders: 58 },
  ];

  const monthlyRevenue = [
    { day: "Week 1", revenue: 28000 },
    { day: "Week 2", revenue: 31500 },
    { day: "Week 3", revenue: 34200 },
    { day: "Week 4", revenue: 33100 },
  ];

  const monthlyOrders = [
    { day: "Week 1", orders: 290 },
    { day: "Week 2", orders: 315 },
    { day: "Week 3", orders: 348 },
    { day: "Week 4", orders: 341 },
  ];

  const periodData = {
    today: {
      revenue: todayRevenue,
      orders: todayOrders,
    },
    week: {
      revenue: weeklyRevenue,
      orders: weeklyOrders,
    },
    month: {
      revenue: monthlyRevenue,
      orders: monthlyOrders,
    },
  };

  const selectedData = periodData[period];

  const totalRevenue = selectedData.revenue.reduce(
    (total, item) => total + item.revenue,
    0
  );

  const totalOrders = selectedData.orders.reduce(
    (total, item) => total + item.orders,
    0
  );

  const averageOrderValue =
    totalOrders > 0
      ? Math.round(totalRevenue / totalOrders)
      : 0;

  const popularItems = [
    { name: "Coffee", sales: 85 },
    { name: "Samosa", sales: 72 },
    { name: "Veg Puff", sales: 64 },
    { name: "Lemon Tea", sales: 58 },
    { name: "Chicken Cutlet", sales: 46 },
  ];

  const highestSales = Math.max(
    ...popularItems.map((item) => item.sales)
  );

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const periodLabel = {
    today: "Today",
    week: "This Week",
    month: "This Month",
  }[period];

  return (
    <div className="analytics-page">
      <AdminNavbar
        title="Analytics"
        subtitle="Track your canteen performance and sales."
      />

      <main className="analytics-content">
        <div className="analytics-heading">
          <div>
            <h2>Performance Overview</h2>
            <p>
              Here's how your canteen is performing during{" "}
              {periodLabel.toLowerCase()}.
            </p>
          </div>

          <div className="analytics-period-filter">
            <CalendarDays size={18} />

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Select analytics period"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
        </div>

        {/* Statistics */}
        <section className="analytics-stats">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            change="Sample data"
            icon="revenue"
            color="orange"
            period={periodLabel}
            changeLabel="Demo figures"
          />

          <StatCard
            title="Total Orders"
            value={totalOrders}
            change="Sample data"
            icon="orders"
            color="blue"
            period={periodLabel}
            changeLabel="Demo figures"
          />

          <StatCard
            title="Average Order Value"
            value={formatCurrency(averageOrderValue)}
            change="Per order"
            icon="completed"
            color="green"
            period={periodLabel}
            changeLabel="Calculated value"
          />
        </section>

        {/* Charts */}
        <section className="analytics-charts">
          <AnalyticsChart
            title={`${periodLabel} Revenue (₹)`}
            data={selectedData.revenue}
            dataKey="revenue"
            color="#8F3043"
          />

          <AnalyticsChart
            title={`${periodLabel} Orders`}
            data={selectedData.orders}
            dataKey="orders"
            color="#B77A86"
          />
        </section>

        {/* Top Selling Items */}
        <section className="analytics-popular-section">
          <div className="analytics-section-heading">
            <div>
              <h2>Top Selling Items</h2>
              <p>Popular food items based on sample sales.</p>
            </div>

            <Award size={22} />
          </div>

          <div className="analytics-popular-list">
            {popularItems.map((item, index) => (
              <div
                className="analytics-popular-item"
                key={item.name}
              >
                <div className="analytics-popular-info">
                  <span className="analytics-item-rank">
                    #{index + 1}
                  </span>

                  <div>
                    <h4>{item.name}</h4>
                    <p>{item.sales} orders</p>
                  </div>
                </div>

                <div className="analytics-sales-bar">
                  <div
                    className="analytics-sales-progress"
                    style={{
                      width: `${
                        (item.sales / highestSales) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Analytics;
