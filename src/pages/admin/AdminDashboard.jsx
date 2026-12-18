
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

import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  // Redirect after successful Supabase logout
  const handleLogout = () => {
    navigate("/login", { replace: true });
  };

  // Temporary MITEATRA order data
  const orders = [
    {
      orderId: "ORD101",
      customer: "Arun Kumar",
      items: "2x Lemon Tea, 1x Veg Cutlet",
      amount: "90",
      status: "Pending",
      time: "10:15 AM",
    },
    {
      orderId: "ORD102",
      customer: "Priya",
      items: "1x Chicken Cutlet, 2x Coffee",
      amount: "120",
      status: "Preparing",
      time: "10:20 AM",
    },
    {
      orderId: "ORD103",
      customer: "Rahul",
      items: "2x Samosa, 1x Hot Chocolate",
      amount: "100",
      status: "Ready",
      time: "10:25 AM",
    },
    {
      orderId: "ORD104",
      customer: "Sneha",
      items: "1x Egg Puffs, 1x Black Forest Pastry",
      amount: "110",
      status: "Completed",
      time: "10:30 AM",
    },
    {
      orderId: "ORD105",
      customer: "Karthik",
      items: "1x Vanilla Ice Cream, 1x Honey Bun",
      amount: "100",
      status: "Pending",
      time: "10:35 AM",
    },
    {
      orderId: "ORD106",
      customer: "Divya",
      items: "2x Veg Puff, 1x Butterscotch Ice Cream",
      amount: "130",
      status: "Preparing",
      time: "10:40 AM",
    },
    {
      orderId: "ORD107",
      customer: "Vijay",
      items: "1x Jam Bun, 1x Coffee",
      amount: "70",
      status: "Completed",
      time: "10:45 AM",
    },
  ];

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  );

  const preparingOrders = orders.filter(
    (order) => order.status === "Preparing"
  );

  const readyOrders = orders.filter(
    (order) => order.status === "Ready"
  );

  const completedOrders = orders.filter(
    (order) => order.status === "Completed"
  );

  const totalRevenue = orders
    .filter((order) => order.status === "Completed")
    .reduce((total, order) => total + Number(order.amount), 0);

  const popularItems = [
    { name: "Coffee", category: "Beverages", sold: 18 },
    { name: "Samosa", category: "Snacks", sold: 15 },
    { name: "Veg Puff", category: "Snacks", sold: 12 },
    { name: "Lemon Tea", category: "Beverages", sold: 10 },
    { name: "Black Forest Pastry", category: "Bakery & Desserts", sold: 8 },
  ];

  const activities = [
    {
      id: 1,
      message: "Order ORD107 was completed.",
      time: "10:45 AM",
      type: "completed",
    },
    {
      id: 2,
      message: "New order ORD106 is being prepared.",
      time: "10:40 AM",
      type: "preparing",
    },
    {
      id: 3,
      message: "New order ORD105 was received.",
      time: "10:35 AM",
      type: "pending",
    },
    {
      id: 4,
      message: "Order ORD104 was completed.",
      time: "10:30 AM",
      type: "completed",
    },
  ];

  return (
    <div className="admin-dashboard">

      <AdminNavbar
        title="Dashboard"
        subtitle="Welcome to your MITEATRA canteen dashboard."
        onLogout={handleLogout}
      />

      <main className="dashboard-content">

        <section className="dashboard-stats">
          <StatCard title="Total Orders" value={String(totalOrders)} change="Today's orders" icon="orders" color="orange" />

          <StatCard title="Pending Orders" value={String(pendingOrders.length)} change="Waiting for preparation" icon="pending" color="blue" />

          <StatCard title="Preparing Orders" value={String(preparingOrders.length)} change="Currently in kitchen" icon="preparing" color="purple" />

          <StatCard title="Completed Orders" value={String(completedOrders.length)} change="Successfully completed" icon="completed" color="green" />

          <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} change="From completed orders" icon="revenue" color="orange" />
        </section>

        <section className="dashboard-overview">
          <div className="section-heading">
            <div>
              <h2>Order Overview</h2>
              <p>Current status of MITEATRA canteen orders.</p>
            </div>
          </div>

          <div className="overview-grid">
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
              <p>Track the latest canteen orders.</p>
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
              <p>Sample sales overview of canteen favourites.</p>
            </div>
          </div>

          <div className="popular-food-list">
            {popularItems.map((item) => (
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
            ))}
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
            {activities.map((activity) => (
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
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
