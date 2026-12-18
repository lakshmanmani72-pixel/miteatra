
import {
  UtensilsCrossed,
  Pencil,
  Trash2,
  Power,
  IndianRupee,
} from "lucide-react";

function MenuItemCard({
  id,
  name,
  category,
  price,
  available = true,
  onEdit,
  onDelete,
  onToggleAvailability,
}) {
  return (
    <div className="menu-item-card">
      <div className="menu-item-icon">
        <UtensilsCrossed size={24} />
      </div>

      <div className="menu-item-details">
        <h3>{name}</h3>
        <p>{category}</p>

        <strong className="menu-item-price">
          {price == null ? (
            "Price not set"
          ) : (
            <>
              <IndianRupee size={15} />
              {price}
            </>
          )}
        </strong>

        <span
          className={`menu-item-status ${
            available ? "available" : "unavailable"
          }`}
        >
          {available ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="menu-item-actions">
        <button
          type="button"
          onClick={() => onEdit?.(id)}
          aria-label={`Edit ${name}`}
          title="Edit item"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          onClick={() => onToggleAvailability?.(id)}
          aria-label={`Toggle availability of ${name}`}
          title="Toggle availability"
        >
          <Power size={17} />
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(id)}
          aria-label={`Delete ${name}`}
          title="Delete item"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}

export default MenuItemCard;
