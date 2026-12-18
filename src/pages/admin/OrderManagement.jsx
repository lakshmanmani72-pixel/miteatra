import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  ClipboardList,
  Clock,
  ChefHat,
  CheckCircle,
  PackageCheck,
  XCircle,
  ArrowRight,
  Timer,
  RefreshCw,
  BellRing,
} from "lucide-react";

import OrderCard from "../../components/admin/OrderCard";
import AdminNavbar from "../../components/admin/AdminNavbar";
import {
  getAllOrders,
  updateEstimatedWait,
  updateOrderStatus,
} from "../../services/adminService";
import { getAllMenuItems } from "../../services/menuService";
import { subscribeToAllOrders } from "../../services/realtimeService";
import { useLiveQueue } from "../../hooks/useLiveQueue";
import {
  getNextDbStatus,
  getNextStatusLabel,
  mapOrderForDisplay,
} from "../../utils/orderFormatters";
import "./OrderManagement.css";

function OrderManagement() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Active");
  const { ready, preparing, waiting, nextToken, activeCount, refreshQueue } =
    useLiveQueue();
  const [rawOrders, setRawOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [waitInputs, setWaitInputs] = useState({});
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
      setError(err.message || "Unable to load orders.");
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
    () => rawOrders.map((order) => mapOrderForDisplay(order, menuById)),
    [rawOrders, menuById]
  );

  const handleStatusUpdate = async (orderId, nextDbStatus) => {
    if (!nextDbStatus || busyId) return;
    setBusyId(orderId);
    setError("");
    try {
      const updated = await updateOrderStatus(orderId, nextDbStatus);
      setRawOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, ...updated } : order))
      );
      refreshQueue();
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    } finally {
      setBusyId(null);
    }
  };

  const nextWaitingOrder = useMemo(() => {
    return orders
      .filter((o) => o.status === "Pending")
      .sort((a, b) => (Number(a.token) || 0) - (Number(b.token) || 0))[0];
  }, [orders]);

  const nextReadyOrder = useMemo(() => {
    return orders
      .filter((o) => o.status === "Preparing")
      .sort((a, b) => (Number(a.token) || 0) - (Number(b.token) || 0))[0];
  }, [orders]);

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );
    if (!confirmCancel) return;
    await handleStatusUpdate(orderId, "CANCELLED");
  };

  const handleWaitSave = async (orderId, currentWait) => {
    const rawValue = waitInputs[orderId] ?? String(currentWait ?? "");
    const minutes = Number(rawValue);
    if (!Number.isInteger(minutes) || minutes < 0) {
      setError("Please enter a valid whole number of minutes.");
      return;
    }

    setBusyId(orderId);
    setError("");
    try {
      const updated = await updateEstimatedWait(orderId, minutes);
      setRawOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, ...updated } : order))
      );
    } catch (err) {
      setError(err.message || "Failed to update estimated wait time.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredOrders = orders
    .filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        order.customer.toLowerCase().includes(searchText) ||
        order.orderId.toLowerCase().includes(searchText) ||
        order.token.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" ||
        (filter === "Active"
          ? order.rawStatus !== "COMPLETED" && order.rawStatus !== "CANCELLED"
          : order.status === filter);

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (filter === "Active") {
        const tokenA = Number(a.token);
        const tokenB = Number(b.token);
        if (Number.isFinite(tokenA) && Number.isFinite(tokenB) && tokenA !== tokenB) {
          return tokenA - tokenB;
        }
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return 0;
    });

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((order) => order.status === "Pending").length;
  const preparingOrders = orders.filter((order) => order.status === "Preparing").length;
  const readyOrders = orders.filter((order) => order.status === "Ready").length;
  const completedOrders = orders.filter((order) => order.status === "Completed").length;

  return (
    <div className="order-management">
      <AdminNavbar
        title="Order Management"
        subtitle="View and manage all MITEATRA canteen orders."
        onSearch={setSearch}
      />

      <main className="order-management-content">
        <div className="order-management-heading">
          <div>
            <h2>All Orders</h2>
            <p>Manage student orders, prep time, and live status updates.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="total-order-count">
              Active Queue: {activeCount}
            </span>
            <span className="total-order-count">
              Next Token: #{nextToken}
            </span>
            <span className="total-order-count">
              {filteredOrders.length} Orders
            </span>
            <button
              type="button"
              onClick={() => {
                loadOrders();
                refreshQueue();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8D0] bg-white px-3.5 py-2 text-xs font-bold text-[#702632] hover:bg-[#F7F0EA]"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </div>

        {/* Live Queue Quick Actions */}
        <div className="mb-6 rounded-2xl border border-[#E8D8D0] bg-[#FFF9F2] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-green-800">
              <BellRing size={15} />
              <span>Ready:</span>
              <span>
                {ready.length > 0
                  ? ready.map((t) => `#${t.token_number}`).join(", ")
                  : "None"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-[#702632]">
              <ChefHat size={15} />
              <span>Preparing:</span>
              <span>
                {preparing.length > 0
                  ? preparing.map((t) => `#${t.token_number}`).join(", ")
                  : "None"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <Clock size={15} />
              <span>Waiting:</span>
              <span>
                {waiting.length > 0
                  ? waiting.map((t) => `#${t.token_number}`).join(", ")
                  : "None"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nextWaitingOrder && (
              <button
                type="button"
                disabled={busyId === nextWaitingOrder.id}
                onClick={() => handleStatusUpdate(nextWaitingOrder.id, "PREPARING")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#702632] px-4 py-2 text-xs font-bold text-white hover:bg-[#8E3A46] disabled:opacity-50"
              >
                <ChefHat size={14} />
                Start Next (#{nextWaitingOrder.token})
              </button>
            )}
            {nextReadyOrder && (
              <button
                type="button"
                disabled={busyId === nextReadyOrder.id}
                onClick={() => handleStatusUpdate(nextReadyOrder.id, "READY")}
                className="inline-flex items-center gap-1.5 rounded-full bg-green-700 px-4 py-2 text-xs font-bold text-white hover:bg-green-800 disabled:opacity-50"
              >
                <CheckCircle size={14} />
                Mark Ready (#{nextReadyOrder.token})
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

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
              <option value="Active">Active Queue (FIFO)</option>
              <option value="All">All Orders</option>
              <option value="Pending">Pending</option>
              <option value="Preparing">Preparing</option>
              <option value="Ready">Ready</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="all-orders-list">
          {loading ? (
            <p className="no-orders">Loading orders...</p>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => {
              const nextDbStatus = getNextDbStatus(order.rawStatus);
              const nextLabel = getNextStatusLabel(order.rawStatus);
              const waitValue =
                waitInputs[order.id] !== undefined
                  ? waitInputs[order.id]
                  : order.estimatedWait;

              return (
                <div className="managed-order" key={order.id}>
                  <OrderCard
                    orderId={order.orderId}
                    token={order.token}
                    customer={order.customer}
                    items={order.items}
                    amount={order.amount}
                    status={order.status}
                    time={order.time}
                  />

                  <div className="managed-order-actions">
                    {order.rawStatus !== "COMPLETED" &&
                      order.rawStatus !== "CANCELLED" && (
                        <div className="flex items-center gap-2 rounded-lg border border-[#E8D8D0] bg-[#FAF7F4] px-2.5 py-1.5">
                          <Timer size={15} className="text-[#8F3043]" />
                          <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="Min"
                            aria-label={`Estimated prep time in minutes for order ${order.orderId}`}
                            value={waitValue}
                            onChange={(e) =>
                              setWaitInputs((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            className="w-16 bg-transparent text-xs font-semibold text-[#3A111B] outline-none"
                          />
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleWaitSave(order.id, order.estimatedWait)}
                            className="rounded bg-[#3A111B] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#702632] disabled:opacity-50"
                          >
                            Set ETA
                          </button>
                        </div>
                      )}

                    {nextDbStatus && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        className="update-order-button"
                        onClick={() =>
                          handleStatusUpdate(order.id, nextDbStatus)
                        }
                      >
                        {`Move to ${nextLabel}`}
                        <ArrowRight size={16} />
                      </button>
                    )}

                    {order.rawStatus !== "COMPLETED" &&
                      order.rawStatus !== "CANCELLED" && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          className="delete-order-button"
                          title="Cancel order"
                          onClick={() => handleCancelOrder(order.id)}
                        >
                          <XCircle size={17} />
                          Cancel
                        </button>
                      )}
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
