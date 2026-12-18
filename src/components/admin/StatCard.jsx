
import {
  ShoppingBag,
  Clock,
  ChefHat,
  CheckCircle,
  IndianRupee,
  TrendingUp,
} from "lucide-react";

import "./StatCard.css";

const iconMap = {
  orders: ShoppingBag,
  pending: Clock,
  preparing: ChefHat,
  completed: CheckCircle,
  revenue: IndianRupee,
};

function StatCard({
  title,
  value,
  change,
  icon = "orders",
  color = "orange",
  period = "Today",
  changeLabel = "vs yesterday",
}) {
  const Icon = iconMap[icon] || ShoppingBag;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon ${color}`}>
          <Icon size={22} />
        </div>

        <span className="stat-period">{period}</span>
      </div>

      <div className="stat-card-content">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>

      {change && (
        <div className="stat-card-footer">
          <TrendingUp size={15} />

          <span>{change}</span>

          <span className="stat-muted">
            {changeLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export default StatCard;
