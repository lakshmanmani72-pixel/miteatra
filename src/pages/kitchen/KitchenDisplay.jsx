
import { useState } from "react";
import {
  Clock,
  ChefHat,
  CheckCircle,
  UtensilsCrossed,
  Search,
  PackageCheck,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

import "./KitchenDisplay.css";

function KitchenDisplay() {
  const [search, setSearch] = useState("");

  // Temporary MITEATRA kitchen orders
  const [orders, setOrders] = useState([
    {
      id: "ORD101",
      token: "101",
      customer: "Arun Kumar",
      items: [
        "2x Lemon Tea",
        "1x Veg Cutlet",
      ],
      time: "10:15 AM",
      status: "Pending",
    },
    {
      id: "ORD102",
      token: "102",
      customer: "Priya",
      items: [
        "1x Chicken Cutlet",
        "2x Coffee",
      ],
      time: "10:20 AM",
      status: "Preparing",
    },
    {
      id: "ORD103",
      token: "103",
      customer: "Rahul",
      items: [
        "2x Samosa",
        "1x Hot Chocolate",
      ],
      time: "10:25 AM",
      status: "Pending",
    },
    {
      id: "ORD104",
      token: "104",
      customer: "Sneha",
      items: [
        "1x Egg Puffs",
        "1x Black Forest Pastry",
      ],
      time: "10:30 AM",
      status: "Ready",
    },
    {
      id: "ORD105",
      token: "105",
      customer: "Karthik",
      items: [
        "1x Vanilla Ice Cream",
        "1x Honey Bun",
      ],
      time: "10:35 AM",
      status: "Pending",
    },
    {
      id: "ORD106",
      token: "106",
      customer: "Divya",
      items: [
        "2x Veg Puff",
        "1x Butterscotch Ice Cream",
      ],
      time: "10:40 AM",
      status: "Preparing",
    },
    {
      id: "ORD107",
      token: "107",
      customer: "Vijay",
      items: [
        "1x Jam Bun",
        "1x Coffee",
      ],
      time: "10:45 AM",
      status: "Completed",
    },
  ]);

  // Update order status
  const updateOrder = (id, newStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  // Filter orders for search
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      order.customer.toLowerCase().includes(searchText) ||
      order.id.toLowerCase().includes(searchText) ||
      order.token.toLowerCase().includes(searchText) ||
      order.items.some((item) =>
        item.toLowerCase().includes(searchText)
      )
    );
  });

  // Separate orders by status
  const pendingOrders = filteredOrders.filter(
    (order) => order.status === "Pending"
  );

  const preparingOrders = filteredOrders.filter(
    (order) => order.status === "Preparing"
  );

  const readyOrders = filteredOrders.filter(
    (order) => order.status === "Ready"
  );

  const completedOrders = filteredOrders.filter(
    (order) => order.status === "Completed"
  );

  // Reusable order card
  function renderOrder(order) {
    return (
      <div className="kitchen-order-card" key={order.id}>
        <div className="kitchen-order-header">
          <div>
            <h3>Token #{order.token}</h3>
            <p>{order.customer}</p>
            <small>{order.id}</small>
          </div>

          <span
            className={`kitchen-status ${order.status.toLowerCase()}`}
          >
            {order.status}
          </span>
        </div>

        <div className="kitchen-order-time">
          <Clock size={15} />
          <span>Ordered at {order.time}</span>
        </div>

        <div className="kitchen-items">
          <h4>Order Items</h4>

          {order.items.map((item, index) => (
            <p key={index}>
              <UtensilsCrossed size={14} />
              {item}
            </p>
          ))}
        </div>

        <div className="kitchen-order-actions">
          {order.status === "Pending" && (
            <button
              type="button"
              className="start-order-button"
              onClick={() =>
                updateOrder(order.id, "Preparing")
              }
            >
              <ChefHat size={16} />
              Start Preparing
            </button>
          )}

          {order.status === "Preparing" && (
            <button
              type="button"
              className="ready-order-button"
              onClick={() =>
                updateOrder(order.id, "Ready")
              }
            >
              <CheckCircle size={16} />
              Mark as Ready
            </button>
          )}

          {order.status === "Ready" && (
            <button
              type="button"
              className="complete-order-button"
              onClick={() =>
                updateOrder(order.id, "Completed")
              }
            >
              <PackageCheck size={16} />
              Mark as Completed
            </button>
          )}

          {order.status === "Completed" && (
            <div className="ready-message">
              <CheckCircle size={16} />
              Order Completed
            </div>
          )}
        </div>
      </div>
    );
  }

  // Reusable column empty state
  function renderEmpty(message) {
    return (
      <p className="kitchen-empty">
        {message}
      </p>
    );
  }

  return (
    <div className="kitchen-display">
      {/* Header */}
      <header className="kitchen-header">
        <div>
          <h1>Kitchen Display System</h1>
          <p>Manage and prepare incoming MITEATRA food orders.</p>
        </div>

        <div className="kitchen-live-indicator">
          <span></span>
          Kitchen Active
        </div>
      </header>

      <main className="kitchen-content">
        {/* Summary */}
        <section className="kitchen-summary">
          <div>
            <ClipboardList size={22} />
            <span>Pending</span>
            <strong>
              {orders.filter((o) => o.status === "Pending").length}
            </strong>
          </div>

          <div>
            <ChefHat size={22} />
            <span>Preparing</span>
            <strong>
              {orders.filter((o) => o.status === "Preparing").length}
            </strong>
          </div>

          <div>
            <CheckCircle size={22} />
            <span>Ready</span>
            <strong>
              {orders.filter((o) => o.status === "Ready").length}
            </strong>
          </div>

          <div>
            <PackageCheck size={22} />
            <span>Completed</span>
            <strong>
              {orders.filter((o) => o.status === "Completed").length}
            </strong>
          </div>
        </section>

        {/* Search */}
        <section className="kitchen-toolbar">
          <div className="kitchen-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search token, student or food item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        {/* Kitchen Board */}
        <section className="kitchen-board">
          <div className="kitchen-column">
            <h2>
              Pending Orders ({pendingOrders.length})
            </h2>

            {pendingOrders.length > 0
              ? pendingOrders.map(renderOrder)
              : renderEmpty("No pending orders")}
          </div>

          <div className="kitchen-column">
            <h2>
              Preparing Orders ({preparingOrders.length})
            </h2>

            {preparingOrders.length > 0
              ? preparingOrders.map(renderOrder)
              : renderEmpty("No orders being prepared")}
          </div>

          <div className="kitchen-column">
            <h2>
              Ready Orders ({readyOrders.length})
            </h2>

            {readyOrders.length > 0
              ? readyOrders.map(renderOrder)
              : renderEmpty("No ready orders")}
          </div>
        </section>

        {/* Completed Orders */}
        <section className="completed-orders-section">
          <h2>
            <PackageCheck size={21} />
            Completed Orders ({completedOrders.length})
          </h2>

          <div className="completed-orders-list">
            {completedOrders.length > 0 ? (
              completedOrders.map(renderOrder)
            ) : (
              renderEmpty("No completed orders yet")
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default KitchenDisplay;
