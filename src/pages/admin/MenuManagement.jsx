import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  deleteMenuItem,
  getAllMenuItems,
  getCategories,
  updateMenuItem,
} from "../../services/menuService";
import { DEFAULT_FOOD_IMAGE, getFoodImage } from "../../utils/foodImages";
import "./MenuManagement.css";

function MenuManagement() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [menuItems, setMenuItems] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editingPrice, setEditingPrice] = useState("");

  const loadMenu = useCallback(async () => {
    try {
      const [cats, items] = await Promise.all([
        getCategories(),
        getAllMenuItems(),
      ]);
      setCategoryList(cats || []);
      setMenuItems(items || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await loadMenu();
    }

    init();

    return () => {
      active = false;
    };
  }, [loadMenu]);

  const categoryNameById = useMemo(() => {
    const map = new Map();
    categoryList.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categoryList]);

  const categories = useMemo(
    () => ["All", ...categoryList.map((c) => c.name).filter(Boolean)],
    [categoryList]
  );

  const normalizedItems = useMemo(
    () =>
      menuItems.map((item) => {
        const categoryName =
          categoryNameById.get(item.category_id) || item.category || "Menu";
        return {
          ...item,
          categoryName,
          available: item.is_available !== false,
          imageSrc: getFoodImage(item, categoryName),
        };
      }),
    [menuItems, categoryNameById]
  );

  const filteredItems = normalizedItems.filter((item) => {
    const matchesSearch = item.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.categoryName === category;

    return matchesSearch && matchesCategory;
  });

  const availableCount = normalizedItems.filter((item) => item.available).length;
  const unavailableCount = normalizedItems.length - availableCount;

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditingPrice(item.price != null ? String(item.price) : "");
  };

  const savePrice = async (id) => {
    const numericPrice = Number(editingPrice);

    if (
      String(editingPrice).trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      setError("Please enter a valid positive price.");
      return;
    }

    setBusyId(id);
    setError("");
    try {
      const updated = await updateMenuItem(id, { price: numericPrice });
      setMenuItems((previousItems) =>
        previousItems.map((item) => (item.id === id ? updated : item))
      );
      setEditingId(null);
      setEditingPrice("");
    } catch (err) {
      setError(err.message || "Unable to update price.");
    } finally {
      setBusyId(null);
    }
  };

  const toggleAvailability = async (item) => {
    setBusyId(item.id);
    setError("");
    try {
      const updated = await updateMenuItem(item.id, {
        is_available: !item.available,
      });
      setMenuItems((previousItems) =>
        previousItems.map((row) => (row.id === item.id ? updated : row))
      );
    } catch (err) {
      setError(err.message || "Unable to update availability.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteItem = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmDelete) return;

    setBusyId(id);
    setError("");
    try {
      await deleteMenuItem(id);
      setMenuItems((previousItems) =>
        previousItems.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete menu item.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="menu-management-page">
      <AdminNavbar
        title="Menu Management"
        subtitle="Manage your canteen food items and availability."
        onSearch={setSearch}
      />

      <main className="menu-management-content">
        <div className="menu-page-heading">
          <div>
            <h2>Food Menu</h2>
            <p>Manage all available food items.</p>
          </div>

          <button
            type="button"
            className="add-menu-button"
            onClick={() => navigate("/admin/add-food")}
          >
            <Plus size={18} />
            Add Food Item
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="menu-stats">
          <div className="menu-stat-card">
            <ShoppingBag size={23} />
            <div>
              <span>Total Items</span>
              <h3>{normalizedItems.length}</h3>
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

        {loading ? (
          <div className="empty-menu">
            <p>Loading menu items...</p>
          </div>
        ) : (
          <div className="menu-items-grid">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div className="menu-item-card" key={item.id}>
                  <div className="food-icon">
                    <span className="food-image-fallback">
                      <UtensilsCrossed size={25} />
                    </span>

                    {item.imageSrc && (
                      <img
                        src={item.imageSrc}
                        alt={item.name}
                        className="menu-food-image"
                        onError={(e) => {
                          if (e.currentTarget.src !== DEFAULT_FOOD_IMAGE) {
                            e.currentTarget.src = DEFAULT_FOOD_IMAGE;
                          } else {
                            e.currentTarget.style.display = "none";
                          }
                        }}
                      />
                    )}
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
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <p className="menu-item-category">{item.categoryName}</p>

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
                            onChange={(e) => setEditingPrice(e.target.value)}
                            placeholder="Price"
                          />

                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => savePrice(item.id)}
                          >
                            Save
                          </button>

                          <button
                            type="button"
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
                          type="button"
                          title="Edit price"
                          onClick={() => startEditing(item)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Toggle availability"
                          disabled={busyId === item.id}
                          onClick={() => toggleAvailability(item)}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete item"
                          disabled={busyId === item.id}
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
        )}
      </main>
    </div>
  );
}

export default MenuManagement;
