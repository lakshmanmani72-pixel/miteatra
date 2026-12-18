
import {
  Clock,
  IndianRupee,
  User,
  Package,
} from "lucide-react";

import "./OrderCard.css";

function OrderCard({
  orderId,
  customer,
  items = [],
  amount = 0,
  status = "Pending",
  time,
  token,
}) {
  // Support both string and array formats
  const formattedItems = Array.isArray(items)
    ? items.map((item) => {
        if (typeof item === "string") {
          return item;
        }

        return `${item.quantity || 1}x ${item.name || "Food Item"}`;
      })
    : [items];

  const statusText = String(status || "Pending");
  const statusClass = statusText.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="order-card">
      <div className="order-card-header">
        <div>
          <h3>#{orderId}</h3>

          <p className="order-customer">
            <User size={14} />
            {customer}
          </p>

          {token && (
            <span className="order-token">
              Token: {token}
            </span>
          )}
        </div>

        <span className={`order-status ${statusClass}`}>
          {statusText}
        </span>
      </div>

      <div className="order-items">
        <div className="order-items-heading">
          <Package size={15} />
          <span>Order Items</span>
        </div>

        {formattedItems.length > 0 ? (
          <ul>
            {formattedItems.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>No items available</p>
        )}
      </div>

      <div className="order-card-footer">
        <span className="order-time">
          <Clock size={14} />
          {time || "Time unavailable"}
        </span>

        <strong className="order-amount">
          <IndianRupee size={15} />
          {amount}
        </strong>
      </div>
    </div>
  );
}

export default OrderCard;
