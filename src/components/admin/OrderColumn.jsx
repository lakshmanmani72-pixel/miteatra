
import OrderCard from "./OrderCard";
import "./OrderColumn.css";

function OrderColumn({
  title,
  orders = [],
  color = "orange",
}) {
  return (
    <div className="order-column">
      <div className="order-column-header">
        <div className="order-column-title">
          <span className={`column-dot ${color}`}></span>
          <h3>{title}</h3>
        </div>

        <span className="order-count">
          {orders.length}
        </span>
      </div>

      <div className="order-column-list">
        {orders.length > 0 ? (
          orders.map((order, index) => (
            <OrderCard
              key={order.id || order.orderId || index}
              orderId={order.orderId}
              customer={order.customer}
              items={order.items}
              amount={order.amount}
              status={order.status}
              time={order.time}
              token={order.token}
            />
          ))
        ) : (
          <p className="empty-orders">
            No orders available
          </p>
        )}
      </div>
    </div>
  );
}

export default OrderColumn;
