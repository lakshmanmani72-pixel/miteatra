
import { useState } from "react";
import {
  Search,
  Filter,
  ClipboardList,
  Clock,
  ChefHat,
  CheckCircle,
  PackageCheck,
  Trash2,
  ArrowRight,
} from "lucide-react";

import OrderCard from "../../components/admin/OrderCard";
import AdminNavbar from "../../components/admin/AdminNavbar";
import "./OrderManagement.css";

function OrderManagement() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Temporary MITEATRA student orders
  const [orders, setOrders] = useState([
    {
      orderId: "ORD101",
      token: "101",
      customer: "Arun Kumar",
      items: "2x Lemon Tea, 1x Veg Cutlet",
      amount: 90,
      status: "Pending",
      time: "10:15 AM",
    },
    {
      orderId: "ORD102",
      token: "102",
      customer: "Priya",
      items: "1x Chicken Cutlet, 2x Coffee",
      amount: 120,
      status: "Preparing",
      time: "10:20 AM",
    },
    {
      orderId: "ORD103",
      token: "103",
      customer: "Rahul",
      items: "2x Samosa, 1x Hot Chocolate",
      amount: 100,
      status: "Ready",
      time: "10:25 AM",
    },
    {
      orderId: "ORD104",
      token: "104",
      customer: "Sneha",
      items: "1x Egg Puffs, 1x Black Forest Pastry",
      amount: 110,
      status: "Completed",
      time: "10:30 AM",
    },
    {
      orderId: "ORD105",
      token: "105",
      customer: "Karthik",
      items: "1x Vanilla Ice Cream, 1x Honey Bun",
      amount: 100,
      status: "Pending",
      time: "10:35 AM",
    },
    {
      orderId: "ORD106",
      token: "106",
      customer: "Divya",
      items: "2x Veg Puff, 1x Butterscotch Ice Cream",
      amount: 130,
      status: "Preparing",
      time: "10:40 AM",
    },
    {
      orderId: "ORD107",
      token: "107",
      customer: "Vijay",
      items: "1x Jam Bun, 1x Coffee",
      amount: 70,
      status: "Completed",
      time: "10:45 AM",
    },
  ]);

  // Update order status
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  // Delete order
  const deleteOrder = (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this order?"
    );

    if (!confirmDelete) return;

    setOrders((prev) =>
      prev.filter((order) => order.orderId !== orderId)
    );
  };

  // Search and filter
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      order.customer.toLowerCase().includes(searchText) ||
      order.orderId.toLowerCase().includes(searchText) ||
      order.token.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Order summary counts
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;
  const preparingOrders = orders.filter(
    (order) => order.status === "Preparing"
  ).length;
  const readyOrders = orders.filter(
    (order) => order.status === "Ready"
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "Completed"
  ).length;

  // Next status in the order workflow
  const getNextStatus = (status) => {
    const statusFlow = {
      Pending: "Preparing",
      Preparing: "Ready",
      Ready: "Completed",
    };

    return statusFlow[status] || null;
  };

  return (
    <div className="order-management">
      <AdminNavbar
        title="Order Management"
        subtitle="View and manage all MITEATRA canteen orders."
      />

      <main className="order-management-content">
        {/* Heading */}
        <div className="order-management-heading">
          <div>
            <h2>All Orders</h2>
            <p>Manage student orders and track their progress.</p>
          </div>

          <span className="total-order-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        {/* Order Summary */}
        <div className="order-summary-grid">
          <div className="order-summary-card">
            <ClipboardList size={23} />
            <div>
              <span>Total Orders</span>
              <h3>{totalOrders}</h3>
            </div>
          </div>

          <div className="order-summary-card">
            <Clock size={23} />
            <div>
              <span>Pending</span>
              <h3>{pendingOrders}</h3>
            </div>
          </div>

          <div className="order-summary-card">
            <ChefHat size={23} />
            <div>
              <span>Preparing</span>
              <h3>{preparingOrders}</h3>
            </div>
          </div>

          <div className="order-summary-card">
            <PackageCheck size={23} />
            <div>
              <span>Ready</span>
              <h3>{readyOrders}</h3>
            </div>
          </div>

          <div className="order-summary-card">
            <CheckCircle size={23} />
            <div>
              <span>Completed</span>
              <h3>{completedOrders}</h3>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="order-toolbar">
          <div className="order-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by order ID, token or student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="order-filter">
            <Filter size={17} />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Orders</option>
              <option value="Pending">Pending</option>
              <option value="Preparing">Preparing</option>
              <option value="Ready">Ready</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Orders List */}
        <div className="all-orders-list">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => {
              const nextStatus = getNextStatus(order.status);

              return (
                <div className="managed-order" key={order.orderId}>
                  <OrderCard {...order} />

                  <div className="managed-order-actions">
                    {nextStatus && (
                      <button
                        type="button"
                        className="update-order-button"
                        onClick={() =>
                          updateOrderStatus(order.orderId, nextStatus)
                        }
                      >
                        {`Move to ${nextStatus}`}
                        <ArrowRight size={16} />
                      </button>
                    )}

                    <button
                      type="button"
                      className="delete-order-button"
                      title="Delete order"
                      onClick={() => deleteOrder(order.orderId)}
                    >
                      <Trash2 size={17} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-orders">
              No matching orders found.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrderManagement;
