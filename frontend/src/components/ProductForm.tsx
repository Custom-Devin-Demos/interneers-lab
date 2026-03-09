import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8001";

export default function ProductForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    in_stock: true,
    image_url: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      setError("Please enter a valid non-negative price");
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/products/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: price,
          category: formData.category,
          in_stock: formData.in_stock,
          image_url: formData.image_url || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      navigate("/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Add New Product</h2>
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/products">Back to Products</Link>
      </div>
      {error && (
        <div style={{ color: "red", marginBottom: "1rem" }}>{error}</div>
      )}
      <form onSubmit={handleSubmit} style={{ maxWidth: "500px" }}>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="product-name"
            style={{ display: "block", marginBottom: "4px" }}
          >
            Name *
          </label>
          <input
            id="product-name"
            data-testid="product-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="product-description"
            style={{ display: "block", marginBottom: "4px" }}
          >
            Description
          </label>
          <textarea
            id="product-description"
            data-testid="product-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="product-price"
            style={{ display: "block", marginBottom: "4px" }}
          >
            Price *
          </label>
          <input
            id="product-price"
            data-testid="product-price"
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="product-category"
            style={{ display: "block", marginBottom: "4px" }}
          >
            Category
          </label>
          <input
            id="product-category"
            data-testid="product-category"
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              name="in_stock"
              checked={formData.in_stock}
              onChange={handleChange}
            />
            In Stock
          </label>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="product-image-url"
            style={{ display: "block", marginBottom: "4px" }}
          >
            Image URL
          </label>
          <input
            id="product-image-url"
            data-testid="product-image-url"
            type="url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <button
          type="submit"
          data-testid="submit-button"
          disabled={submitting}
          style={{ padding: "8px 16px" }}
        >
          {submitting ? "Creating..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}
