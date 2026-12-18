import { useEffect, useState } from "react";
import {
  Plus,
  ImagePlus,
  X,
  UtensilsCrossed,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import AdminNavbar from "../../components/admin/AdminNavbar";
import { createCategory, createMenuItem, getCategories } from "../../services/menuService";
import "./AddFood.css";

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxSize = 800;
      const scale = Math.min(
        1,
        maxSize / Math.max(image.width, image.height)
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      URL.revokeObjectURL(objectUrl);

      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to process this image."));
    };

    image.src = objectUrl;
  });
}

function AddFood() {
  const [foodName, setFoodName] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [available, setAvailable] = useState(true);

  const [imagePreview, setImagePreview] = useState("");
  const [imageData, setImageData] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await getCategories();
        if (!active) return;
        setCategories(data || []);
        if (data?.length > 0) {
          setCategoryId(String(data[0].id));
        }
      } catch (err) {
        if (active) {
          setMessage(err.message || "Unable to load categories.");
          setMessageType("error");
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    try {
      const compressedImage = await compressImage(file);

      setImageData(compressedImage);
      setImagePreview(compressedImage);
      setMessage("");
      setMessageType("");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }

    e.target.value = "";
  };

  const removeImage = () => {
    setImagePreview("");
    setImageData("");
  };

  const resetForm = () => {
    setFoodName("");
    if (categories.length > 0) {
      setCategoryId(String(categories[0].id));
    }
    setPrice("");
    setDescription("");
    setAvailable(true);
    removeImage();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!foodName.trim()) {
      setMessage("Please enter a food name.");
      setMessageType("error");
      return;
    }

    if (!categoryId && !newCategoryName.trim()) {
      setMessage("Please select or enter a category.");
      setMessageType("error");
      return;
    }

    if (
      price.trim() === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      setMessage("Please enter a valid food price.");
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");
    setMessageType("");

    try {
      let resolvedCategoryId = categoryId;
      if (!resolvedCategoryId && newCategoryName.trim()) {
        const createdCategory = await createCategory(newCategoryName.trim());
        resolvedCategoryId = createdCategory.id;
        setCategories((prev) => [...prev, createdCategory]);
        setCategoryId(String(createdCategory.id));
        setNewCategoryName("");
      }

      const payload = {
        name: foodName.trim(),
        category_id: resolvedCategoryId,
        price: Number(price),
        description: description.trim(),
        is_available: available,
      };

      if (imageData) {
        payload.image_url = imageData;
      }

      const created = await createMenuItem(payload);

      setMessage(`${created?.name || foodName.trim()} has been added successfully!`);
      setMessageType("success");
      resetForm();
    } catch (error) {
      console.error("Food saving error:", error);
      setMessage(error.message || "Unable to save food item.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-food-page">
      <AdminNavbar
        title="Add Food Item"
        subtitle="Add a new item to your MITEATRA canteen menu."
      />

      <main className="add-food-content">
        <div className="add-food-heading">
          <div>
            <h2>Food Details</h2>
            <p>Enter the details of the new food item.</p>
          </div>

          <div className="add-food-heading-icon">
            <UtensilsCrossed size={24} />
          </div>
        </div>

        <form className="add-food-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="foodName">Food Name *</label>

            <input
              id="foodName"
              type="text"
              placeholder="Example: Lemon Tea"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              maxLength={60}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="foodCategory">Category *</label>

              {categories.length > 0 ? (
                <select
                  id="foodCategory"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="foodCategory"
                  type="text"
                  placeholder="Enter new category (e.g. Snacks)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  required
                />
              )}
            </div>

            <div className="form-group">
              <label htmlFor="foodPrice">Price (₹) *</label>

              <input
                id="foodPrice"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="foodDescription">Description</label>

            <textarea
              id="foodDescription"
              rows="4"
              maxLength={250}
              placeholder="Describe the food item..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <small>{description.length}/250 characters</small>
          </div>

          <div className="form-group">
            <label>Food Image</label>

            <div className="image-upload-placeholder">
              {imagePreview ? (
                <div className="image-preview-container">
                  <img
                    src={imagePreview}
                    alt="Selected food"
                    className="food-image-preview"
                  />

                  <button
                    type="button"
                    className="remove-image-button"
                    onClick={removeImage}
                    aria-label="Remove image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ) : (
                <label className="image-upload-label">
                  <ImagePlus size={30} />

                  <p>Click to upload food image</p>

                  <span>
                    PNG, JPG or WEBP (Maximum 5 MB)
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              )}
            </div>
          </div>

          <div className="availability-setting">
            <div>
              <strong>Food Availability</strong>
              <p>Is this item currently available?</p>
            </div>

            <label className="availability-switch">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />

              <span>{available ? "Available" : "Unavailable"}</span>
            </label>
          </div>

          {message && (
            <p className={`form-message ${messageType}`} role="status">
              {messageType === "success" ? (
                <CheckCircle size={18} />
              ) : (
                <AlertCircle size={18} />
              )}

              {message}
            </p>
          )}

          <div className="add-food-actions">
            <button
              type="button"
              className="reset-food-button"
              onClick={() => {
                resetForm();
                setMessage("");
                setMessageType("");
              }}
            >
              <X size={17} />
              Reset
            </button>

            <button
              type="submit"
              className="save-food-button"
              disabled={saving}
            >
              <Plus size={17} />
              {saving ? "Saving..." : "Add Food Item"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AddFood;
