import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Award } from "lucide-react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import StatCard from "../../components/admin/StatCard";
import AnalyticsChart from "../../components/admin/AnalyticsChart";
import { getAllOrders } from "../../services/adminService";
import { getAllMenuItems } from "../../services/menuService";
import { subscribeToAllOrders } from "../../services/realtimeService";

import "./Analytics.css";

function Analytics() {
  const [period, setPeriod] = useState("week");
  const [rawOrders, setRawOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      const [ordersData, menuData] = await Promise.all([
        getAllOrders(),
        getAllMenuItems().catch(() => []),
      ]);
      setRawOrders(ordersData || []);
      setMenuItems(menuData || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  const [referenceNow] = useState(() => new Date());

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await loadAnalytics();
    }

    init();

    const unsubscribe = subscribeToAllOrders(() => {
      loadAnalytics();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadAnalytics]);

  const menuById = useMemo(() => {
    const map = new Map();
    menuItems.forEach((item) => map.set(item.id, item));
    return map;
  }, [menuItems]);

  const validOrders = useMemo(
    () =>
      rawOrders.filter(
        (order) => String(order.status || "").toUpperCase() !== "CANCELLED"
      ),
    [rawOrders]
  );

  const selectedData = useMemo(() => {
    const startOfToday = new Date(
      referenceNow.getFullYear(),
      referenceNow.getMonth(),
      referenceNow.getDate()
    );

    if (period === "today") {
      const buckets = new Map();
      for (let hour = 8; hour <= 20; hour += 1) {
        const label =
          hour === 12
            ? "12 PM"
            : hour > 12
            ? `${hour - 12} PM`
            : `${hour} AM`;
        buckets.set(hour, { day: label, revenue: 0, orders: 0 });
      }

      validOrders.forEach((order) => {
        const created = new Date(order.created_at);
        if (created >= startOfToday) {
          const hour = created.getHours();
          const entry = buckets.get(hour) || {
            day: `${hour}:00`,
            revenue: 0,
            orders: 0,
          };
          entry.revenue += Number(order.total_amount ?? order.total ?? 0);
          entry.orders += 1;
          buckets.set(hour, entry);
        }
      });

      const list = Array.from(buckets.values());
      return { revenue: list, orders: list };
    }

    if (period === "week") {
      const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weekAgo = new Date(startOfToday);
      weekAgo.setDate(weekAgo.getDate() - 6);

      const buckets = [];
      for (let i = 0; i < 7; i += 1) {
        const d = new Date(weekAgo);
        d.setDate(weekAgo.getDate() + i);
        buckets.push({
          key: d.toLocaleDateString("en-CA"),
          day: dayLabels[d.getDay()],
          revenue: 0,
          orders: 0,
        });
      }

      const byKey = new Map(buckets.map((b) => [b.key, b]));
      validOrders.forEach((order) => {
        const key = new Date(order.created_at).toLocaleDateString("en-CA");
        const entry = byKey.get(key);
        if (entry) {
          entry.revenue += Number(order.total_amount ?? order.total ?? 0);
          entry.orders += 1;
        }
      });

      return { revenue: buckets, orders: buckets };
    }

    // month (last 4 weeks)
    const monthBuckets = [
      { day: "Week 1", revenue: 0, orders: 0 },
      { day: "Week 2", revenue: 0, orders: 0 },
      { day: "Week 3", revenue: 0, orders: 0 },
      { day: "Week 4", revenue: 0, orders: 0 },
    ];

    const monthStart = new Date(startOfToday);
    monthStart.setDate(monthStart.getDate() - 27);

    validOrders.forEach((order) => {
      const created = new Date(order.created_at);
      if (created >= monthStart) {
        const diffDays = Math.floor(
          (created - monthStart) / (1000 * 60 * 60 * 24)
        );
        const weekIndex = Math.min(3, Math.max(0, Math.floor(diffDays / 7)));
        monthBuckets[weekIndex].revenue += Number(
          order.total_amount ?? order.total ?? 0
        );
        monthBuckets[weekIndex].orders += 1;
      }
    });

    return { revenue: monthBuckets, orders: monthBuckets };
  }, [period, validOrders, referenceNow]);

  const totalRevenue = selectedData.revenue.reduce(
    (total, item) => total + item.revenue,
    0
  );

  const totalOrders = selectedData.orders.reduce(
    (total, item) => total + item.orders,
    0
  );

  const averageOrderValue =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const popularItems = useMemo(() => {
    const counts = new Map();
    validOrders.forEach((order) => {
      (order.order_items || []).forEach((item) => {
        const menu = menuById.get(item.menu_item_id);
        const name = item.item_name || item.name || menu?.name || "Food Item";
        counts.set(name, (counts.get(name) || 0) + Number(item.quantity || 1));
      });
    });

    return Array.from(counts.entries())
      .map(([name, sales]) => ({ name, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [validOrders, menuById]);

  const highestSales =
    popularItems.length > 0
      ? Math.max(...popularItems.map((item) => item.sales))
      : 1;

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
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="analytics-heading">
          <div>
            <h2>Performance Overview</h2>
            <p>
              Here&apos;s how your canteen is performing during{" "}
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

        <section className="analytics-stats">
          <StatCard
            title="Total Revenue"
            value={loading ? "..." : formatCurrency(totalRevenue)}
            change="Live data"
            icon="revenue"
            color="orange"
            period={periodLabel}
            changeLabel="From canteen orders"
          />

          <StatCard
            title="Total Orders"
            value={loading ? "..." : totalOrders}
            change="Live data"
            icon="orders"
            color="blue"
            period={periodLabel}
            changeLabel="From canteen orders"
          />

          <StatCard
            title="Average Order Value"
            value={loading ? "..." : formatCurrency(averageOrderValue)}
            change="Per order"
            icon="completed"
            color="green"
            period={periodLabel}
            changeLabel="Calculated value"
          />
        </section>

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

        <section className="analytics-popular-section">
          <div className="analytics-section-heading">
            <div>
              <h2>Top Selling Items</h2>
              <p>Popular food items based on live order volume.</p>
            </div>

            <Award size={22} />
          </div>

          <div className="analytics-popular-list">
            {popularItems.length > 0 ? (
              popularItems.map((item, index) => (
                <div className="analytics-popular-item" key={item.name}>
                  <div className="analytics-popular-info">
                    <span className="analytics-item-rank">
                      #{index + 1}
                    </span>

                    <div>
                      <h4>{item.name}</h4>
                      <p>{item.sales} ordered</p>
                    </div>
                  </div>

                  <div className="analytics-sales-bar">
                    <div
                      className="analytics-sales-progress"
                      style={{
                        width: `${(item.sales / highestSales) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#8B7774]">No sales data available yet.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Analytics;
