
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  UtensilsCrossed,
  Pencil,
  Trash2,
  Power,
  ShoppingBag,
  CheckCircle,
  Ban,
} from "lucide-react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import "./MenuManagement.css";

const STORAGE_KEY = "miteatraMenuItems";

// Default images for the original menu items
const FOOD_IMAGES = {
  "Lemon Tea":
    "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80",
  Coffee:
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
  "Hot Chocolate":
    "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&q=80",
  "Veg Cutlet":
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80",
  Samosa:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80",
  "Egg Puffs":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
  "Veg Puff":
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
  "Chicken Cutlet":
    "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80",
  "Vanilla Ice Cream":
    "https://images.unsplash.com/photo-1501446529957-6226bd447c46?w=600&q=80",
  "Chocolate Ice Cream":
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80",
  "Butterscotch Ice Cream":
    "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80",
  "Black Forest Pastry":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=80",
  "Honey Bun":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
  "Jam Bun":
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
};

const initialMenuItems = [
  { id: 1, name: "Lemon Tea", category: "Beverages", price: null, available: true },
  { id: 2, name: "Coffee", category: "Beverages", price: null, available: true },
  { id: 3, name: "Hot Chocolate", category: "Beverages", price: null, available: true },
  { id: 4, name: "Veg Cutlet", category: "Snacks", price: null, available: true },
  { id: 5, name: "Samosa", category: "Snacks", price: null, available: true },
  { id: 6, name: "Egg Puffs", category: "Snacks", price: null, available: true },
  { id: 7, name: "Veg Puff", category: "Snacks", price: null, available: true },
  { id: 8, name: "Chicken Cutlet", category: "Snacks", price: null, available: true },
  { id: 9, name: "Vanilla Ice Cream", category: "Ice Cream", price: null, available: true },
  { id: 10, name: "Chocolate Ice Cream", category: "Ice Cream", price: null, available: true },
  { id: 11, name: "Butterscotch Ice Cream", category: "Ice Cream", price: null, available: true },
  { id: 12, name: "Black Forest Pastry", category: "Bakery & Desserts", price: null, available: true },
  { id: 13, name: "Honey Bun", category: "Bakery & Desserts", price: null, available: true },
  { id: 14, name: "Jam Bun", category: "Bakery & Desserts", price: null, available: true },
];

function getInitialMenu() {
  try {
    const savedItems = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(savedItems)) {
      return initialMenuItems;
    }

    const mergedItems = [...initialMenuItems];

    savedItems.forEach((savedItem) => {
      if (!savedItem || !savedItem.name) return;

      const existingIndex = mergedItems.findIndex(
        (item) =>
          item.name.toLowerCase() ===
          savedItem.name.toLowerCase()
      );

      if (existingIndex !== -1) {
        mergedItems[existingIndex] = {
          ...mergedItems[existingIndex],
          ...savedItem,
        };
      } else {
        mergedItems.push(savedItem);
      }
    });

    return mergedItems;
  } catch (error) {
    console.error("Unable to load menu:", error);
    return initialMenuItems;
  }
}

function MenuManagement() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [menuItems, setMenuItems] = useState(getInitialMenu);

  const [editingId, setEditingId] = useState(null);
  const [editingPrice, setEditingPrice] = useState("");

  const categories = [
    "All",
    "Beverages",
    "Snacks",
    "Ice Cream",
    "Bakery & Desserts",
  ];

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(menuItems)
      );
    } catch (error) {
      console.error("Unable to save menu:", error);
    }
  }, [menuItems]);

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  const availableCount = menuItems.filter(
    (item) => item.available
  ).length;

  const unavailableCount =
    menuItems.length - availableCount;

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditingPrice(item.price ?? "");
  };

  const savePrice = (id) => {
    const numericPrice = Number(editingPrice);

    if (
      editingPrice.trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      alert("Please enter a valid price.");
      return;
    }

    setMenuItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? { ...item, price: numericPrice }
          : item
      )
    );

    setEditingId(null);
    setEditingPrice("");
  };

  const toggleAvailability = (id) => {
    setMenuItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? { ...item, available: !item.available }
          : item
      )
    );
  };

  const deleteItem = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmDelete) return;

    setMenuItems((previousItems) =>
      previousItems.filter((item) => item.id !== id)
    );
  };

  const addMenuItem = () => {
    window.location.href = "/src/admin-preview.html";
  };

  return (
    <div className="menu-management-page">
      <AdminNavbar
        title="Menu Management"
        subtitle="Manage your canteen food items and availability."
      />

      <main className="menu-management-content">
        <div className="menu-page-heading">
          <div>
            <h2>Food Menu</h2>
            <p>Manage all available food items.</p>
          </div>

          <button
            className="add-menu-button"
            onClick={addMenuItem}
          >
            <Plus size={18} />
            Add Food Item
          </button>
        </div>

        <div className="menu-stats">
          <div className="menu-stat-card">
            <ShoppingBag size={23} />
            <div>
              <span>Total Items</span>
              <h3>{menuItems.length}</h3>
            </div>
          </div>

          <div className="menu-stat-card">
            <CheckCircle size={23} />
            <div>
              <span>Available</span>
              <h3>{availableCount}</h3>
            </div>
          </div>

          <div className="menu-stat-card">
            <Ban size={23} />
            <div>
              <span>Unavailable</span>
              <h3>{unavailableCount}</h3>
            </div>
          </div>
        </div>

        <div className="menu-toolbar">
          <div className="menu-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search food items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="menu-category-filter">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="menu-items-grid">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div className="menu-item-card" key={item.id}>
                <div className="food-icon">
                  <span className="food-image-fallback">
                    <UtensilsCrossed size={25} />
                  </span>

                  <img
                    src={item.image || FOOD_IMAGES[item.name]}
                    alt={item.name}
                    className="menu-food-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>

                <div className="menu-item-details">
                  <div className="menu-item-title-row">
                    <h3>{item.name}</h3>

                    <span
                      className={
                        item.available
                          ? "available-badge"
                          : "unavailable-badge"
                      }
                    >
                      {item.available
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </div>

                  <p className="menu-item-category">
                    {item.category}
                  </p>

                  {item.description && (
                    <p className="menu-item-description">
                      {item.description}
                    </p>
                  )}

                  <div className="menu-item-bottom">
                    {editingId === item.id ? (
                      <div className="edit-price-area">
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={editingPrice}
                          onChange={(e) =>
                            setEditingPrice(e.target.value)
                          }
                          placeholder="Price"
                        />

                        <button
                          onClick={() => savePrice(item.id)}
                        >
                          Save
                        </button>

                        <button
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <strong className="menu-item-price">
                        {item.price != null
                          ? `₹${item.price}`
                          : "Price not set"}
                      </strong>
                    )}

                    <div className="menu-item-actions">
                      <button
                        title="Edit price"
                        onClick={() => startEditing(item)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Toggle availability"
                        onClick={() =>
                          toggleAvailability(item.id)
                        }
                      >
                        <Power size={16} />
                      </button>

                      <button
                        title="Delete item"
                        onClick={() => deleteItem(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-menu">
              <UtensilsCrossed size={35} />
              <h3>No food items found</h3>
              <p>Try another search or category.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MenuManagement;
