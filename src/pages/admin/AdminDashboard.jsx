import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  Clock,
  ChefHat,
  CheckCircle,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import StatCard from "../../components/admin/StatCard";
import OrderColumn from "../../components/admin/OrderColumn";
import LiveQueueStrip from "../../components/student/LiveQueueStrip";
import { getAllOrders } from "../../services/adminService";
import { getAllMenuItems } from "../../services/menuService";
import { subscribeToAllOrders } from "../../services/realtimeService";
import { useLiveQueue } from "../../hooks/useLiveQueue";
import { mapOrderForDisplay } from "../../utils/orderFormatters";

import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const [rawOrders, setRawOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { ready, preparing, waiting, nextToken, loading: queueLoading } = useLiveQueue();

  const loadDashboardData = useCallback(async () => {
    try {
      const [ordersData, menuData] = await Promise.all([
        getAllOrders(),
        getAllMenuItems().catch(() => []),
      ]);
      setRawOrders(ordersData || []);
      setMenuItems(menuData || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true

    async function init() {
      if (active) await loadDashboardData();
    }

    init();

    const unsubscribe = subscribeToAllOrders(() => {
      loadDashboardData();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadDashboardData]);

  const handleLogout = () => {
    navigate("/admin/login", { replace: true });
  };

  const menuById = useMemo(() => {
    const map = new Map();
    menuItems.forEach((item) => map.set(item.id, item));
    return map;
  }, [menuItems]);

  const orders = useMemo(() => {
    const mapped = rawOrders.map((order) => mapOrderForDisplay(order, menuById));
    const q = search.trim().toLowerCase();
    if (!q) return mapped;
    return mapped.filter(
      (order) =>
        order.orderId.toLowerCase().includes(q) ||
        order.token.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q)
    );
  }, [rawOrders, menuById, search]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((order) => order.status === "Pending");
  const preparingOrders = orders.filter((order) => order.status === "Preparing");
  const readyOrders = orders.filter((order) => order.status === "Ready");
  const completedOrders = orders.filter((order) => order.status === "Completed");

  const totalRevenue = orders
    .filter((order) => order.rawStatus !== "CANCELLED")
    .reduce((total, order) => total + Number(order.amount || 0), 0);

  const popularItems = useMemo(() => {
    const counts = new Map();
    rawOrders.forEach((order) => {
      if (String(order.status || "").toUpperCase() === "CANCELLED") return;
      (order.order_items || []).forEach((item) => {
        const menu = menuById.get(item.menu_item_id);
        const name = item.item_name || item.name || menu?.name || "Food Item";
        const prev = counts.get(name) || { name, category: menu?.category || "Menu", sold: 0 };
        prev.sold += Number(item.quantity || 1);
        counts.set(name, prev);
      });
    });
    return Array.from(counts.values())
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
  }, [rawOrders, menuById]);

  const activities = useMemo(() => {
    return orders.slice(0, 5).map((order) => {
      const type =
        order.status === "Completed"
          ? "completed"
          : order.status === "Preparing"
          ? "preparing"
          : "pending";
      return {
        id: order.id,
        message: `Token #${order.token} (#${order.orderId}) is ${order.status.toLowerCase()}.`,
        time: order.time,
        type,
      };
    });
  }, [orders]);

  return (
    <div className="admin-dashboard">

      <AdminNavbar
        title="Dashboard"
        subtitle="Welcome to your MITEATRA canteen dashboard."
        onSearch={setSearch}
        onLogout={handleLogout}
      />

      <main className="dashboard-content">
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="dashboard-stats">
          <StatCard title="Total Orders" value={loading ? "..." : String(totalOrders)} change="Live canteen orders" icon="orders" color="orange" />

          <StatCard title="Pending Orders" value={loading ? "..." : String(pendingOrders.length)} change="Waiting for preparation" icon="pending" color="blue" />

          <StatCard title="Preparing Orders" value={loading ? "..." : String(preparingOrders.length)} change="Currently in kitchen" icon="preparing" color="purple" />

          <StatCard title="Completed Orders" value={loading ? "..." : String(completedOrders.length)} change="Successfully completed" icon="completed" color="green" />

          <StatCard title="Total Revenue" value={loading ? "..." : `₹${totalRevenue.toLocaleString("en-IN")}`} change="Active & completed orders" icon="revenue" color="orange" />
        </section>

        <section className="dashboard-overview">
          <div className="section-heading">
            <div>
              <h2>Order Overview</h2>
              <p>Current status of MITEATRA canteen orders.</p>
            </div>
          </div>

          <LiveQueueStrip
            ready={ready}
            preparing={preparing}
            waiting={waiting}
            nextToken={nextToken}
            loading={queueLoading}
          />

          <div className="overview-grid mt-6">
            <div className="overview-card">
              <ClipboardList size={22} />
              <span>Total Orders</span>
              <strong>{totalOrders}</strong>
            </div>

            <div className="overview-card">
              <Clock size={22} />
              <span>Pending</span>
              <strong>{pendingOrders.length}</strong>
            </div>

            <div className="overview-card">
              <ChefHat size={22} />
              <span>Preparing</span>
              <strong>{preparingOrders.length}</strong>
            </div>

            <div className="overview-card">
              <PackageCheck size={22} />
              <span>Ready</span>
              <strong>{readyOrders.length}</strong>
            </div>

            <div className="overview-card">
              <CheckCircle size={22} />
              <span>Completed</span>
              <strong>{completedOrders.length}</strong>
            </div>
          </div>
        </section>

        <section className="recent-orders">
          <div className="section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Track the latest canteen orders in real time.</p>
            </div>

            <span className="dashboard-order-count">
              {totalOrders} Orders
            </span>
          </div>

          <div className="order-board">
            <OrderColumn title="Pending" color="orange" orders={pendingOrders} />
            <OrderColumn title="Preparing" color="blue" orders={preparingOrders} />
            <OrderColumn title="Ready" color="purple" orders={readyOrders} />
            <OrderColumn title="Completed" color="green" orders={completedOrders} />
          </div>
        </section>

        <section className="popular-food-section">
          <div className="section-heading">
            <div>
              <h2>Popular Food Items</h2>
              <p>Top items based on live order history.</p>
            </div>
          </div>

          <div className="popular-food-list">
            {popularItems.length > 0 ? (
              popularItems.map((item) => (
                <div className="popular-food-item" key={item.name}>
                  <div className="popular-food-icon">
                    <UtensilsCrossed size={20} />
                  </div>

                  <div className="popular-food-details">
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                  </div>

                  <div className="popular-food-sales">
                    <strong>{item.sold}</strong>
                    <span>Sold</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#8B7774]">No item sales recorded yet.</p>
            )}
          </div>
        </section>

        <section className="recent-activity-section">
          <div className="section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest updates from the canteen.</p>
            </div>
          </div>

          <div className="activity-list">
            {activities.length > 0 ? (
              activities.map((activity) => (
                <div className="activity-item" key={activity.id}>
                  <div className={`activity-icon ${activity.type}`}>
                    {activity.type === "completed" ? (
                      <CheckCircle size={18} />
                    ) : activity.type === "preparing" ? (
                      <ChefHat size={18} />
                    ) : (
                      <Clock size={18} />
                    )}
                  </div>

                  <div className="activity-details">
                    <p>{activity.message}</p>
                    <span>{activity.time}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#8B7774]">No recent activity yet.</p>
            )}
          </div>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
