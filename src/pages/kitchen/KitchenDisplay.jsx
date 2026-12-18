import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Clock,
  ChefHat,
  CheckCircle,
  UtensilsCrossed,
  Search,
  PackageCheck,
  ClipboardList,
} from "lucide-react";

import { getAllOrders, updateOrderStatus } from "../../services/adminService";
import { getAllMenuItems } from "../../services/menuService";
import { subscribeToAllOrders } from "../../services/realtimeService";
import { useLiveQueue } from "../../hooks/useLiveQueue";
import { mapOrderForDisplay } from "../../utils/orderFormatters";
import "./KitchenDisplay.css";

function compareFifoQueue(a, b) {
  const tokenA = Number(a.token);
  const tokenB = Number(b.token);
  if (Number.isFinite(tokenA) && Number.isFinite(tokenB) && tokenA !== tokenB) {
    return tokenA - tokenB;
  }
  return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
}

function KitchenDisplay() {
  const [search, setSearch] = useState("");
  const { nextToken } = useLiveQueue();
  const [rawOrders, setRawOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const [ordersData, menuData] = await Promise.all([
        getAllOrders(),
        getAllMenuItems().catch(() => []),
      ]);
      setRawOrders(ordersData || []);
      setMenuItems(menuData || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load kitchen orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await loadOrders();
    }

    init();

    const unsubscribe = subscribeToAllOrders(() => {
      loadOrders();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadOrders]);

  const menuById = useMemo(() => {
    const map = new Map();
    menuItems.forEach((item) => map.set(item.id, item));
    return map;
  }, [menuItems]);

  const orders = useMemo(
    () =>
      rawOrders
        .map((order) => mapOrderForDisplay(order, menuById))
        .filter((order) => order.rawStatus !== "CANCELLED"),
    [rawOrders, menuById]
  );

  const updateOrder = async (id, nextDbStatus) => {
    if (busyId) return;
    setBusyId(id);
    setError("");
    try {
      const updated = await updateOrderStatus(id, nextDbStatus);
      setRawOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === id ? { ...order, ...updated } : order
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      order.customer.toLowerCase().includes(searchText) ||
      order.orderId.toLowerCase().includes(searchText) ||
      order.token.toLowerCase().includes(searchText) ||
      order.items.some((item) => item.toLowerCase().includes(searchText))
    );
  });

  const pendingOrders = filteredOrders
    .filter((order) => order.status === "Pending")
    .sort(compareFifoQueue);
  const preparingOrders = filteredOrders
    .filter((order) => order.status === "Preparing")
    .sort(compareFifoQueue);
  const readyOrders = filteredOrders
    .filter((order) => order.status === "Ready")
    .sort(compareFifoQueue);
  const completedOrders = filteredOrders.filter((order) => order.status === "Completed");

  function renderOrder(order) {
    return (
      <div className="kitchen-order-card" key={order.id}>
        <div className="kitchen-order-header">
          <div>
            <h3>Token #{order.token}</h3>
            <p>{order.customer}</p>
          </div>

          <div className="kitchen-order-meta">
            <span>#{order.orderId}</span>
            <span>
              <Clock size={14} />
              {order.time}
            </span>
          </div>
        </div>

        <div className="kitchen-order-items">
          {order.items.map((item, index) => (
            <p key={index}>
              <UtensilsCrossed size={14} />
              {item}
            </p>
          ))}
        </div>

        {order.specialInstructions && (
          <p className="mt-2 rounded-lg bg-[#FFF9F2] px-3 py-2 text-xs text-[#702632] border border-[#E8D8D0]">
            Note: {order.specialInstructions}
          </p>
        )}

        <div className="kitchen-order-actions">
          {order.status === "Pending" && (
            <button
              type="button"
              disabled={busyId === order.id}
              className="start-order-button"
              onClick={() => updateOrder(order.id, "PREPARING")}
            >
              <ChefHat size={16} />
              Start Preparing
            </button>
          )}

          {order.status === "Preparing" && (
            <button
              type="button"
              disabled={busyId === order.id}
              className="ready-order-button"
              onClick={() => updateOrder(order.id, "READY")}
            >
              <CheckCircle size={16} />
              Mark as Ready
            </button>
          )}

          {order.status === "Ready" && (
            <button
              type="button"
              disabled={busyId === order.id}
              className="complete-order-button"
              onClick={() => updateOrder(order.id, "COMPLETED")}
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

  function renderEmpty(message) {
    return <p className="kitchen-empty">{message}</p>;
  }

  return (
    <div className="kitchen-display">
      <header className="kitchen-header">
        <div>
          <h1>Kitchen Display System</h1>
          <p>Manage and prepare incoming MITEATRA food orders in real time.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full bg-[#FFF9F2] px-4 py-1.5 text-xs font-extrabold text-[#702632]">
            Next Token: #{nextToken}
          </div>
          <div className="kitchen-live-indicator">
            <span></span>
            Kitchen Active
          </div>
        </div>
      </header>

      <main className="kitchen-content">
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="kitchen-summary">
          <div>
            <ClipboardList size={22} />
            <span>Pending</span>
            <strong>{pendingOrders.length}</strong>
          </div>

          <div>
            <ChefHat size={22} />
            <span>Preparing</span>
            <strong>{preparingOrders.length}</strong>
          </div>

          <div>
            <CheckCircle size={22} />
            <span>Ready</span>
            <strong>{readyOrders.length}</strong>
          </div>

          <div>
            <PackageCheck size={22} />
            <span>Completed</span>
            <strong>{completedOrders.length}</strong>
          </div>
        </section>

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

        {loading ? (
          <p className="kitchen-empty">Loading kitchen queue...</p>
        ) : (
          <>
            <section className="kitchen-board">
              <div className="kitchen-column">
                <h2>Pending Orders ({pendingOrders.length})</h2>
                {pendingOrders.length > 0
                  ? pendingOrders.map(renderOrder)
                  : renderEmpty("No pending orders")}
              </div>

              <div className="kitchen-column">
                <h2>Preparing Orders ({preparingOrders.length})</h2>
                {preparingOrders.length > 0
                  ? preparingOrders.map(renderOrder)
                  : renderEmpty("No orders being prepared")}
              </div>

              <div className="kitchen-column">
                <h2>Ready Orders ({readyOrders.length})</h2>
                {readyOrders.length > 0
                  ? readyOrders.map(renderOrder)
                  : renderEmpty("No ready orders")}
              </div>
            </section>

            <section className="completed-orders-section">
              <h2>
                <PackageCheck size={21} />
                Completed Orders ({completedOrders.length})
              </h2>

              <div className="completed-orders-list">
                {completedOrders.length > 0
                  ? completedOrders.map(renderOrder)
                  : renderEmpty("No completed orders yet")}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default KitchenDisplay;
