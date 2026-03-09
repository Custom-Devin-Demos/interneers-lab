import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8001";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  in_stock: boolean;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/api/products/${id}/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setProduct(data.product);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/api/products/${id}/`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      navigate("/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product");
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div>
      <h2>{product.name}</h2>
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/products">Back to Products</Link>
      </div>
      <dl>
        <dt>
          <strong>Description</strong>
        </dt>
        <dd>{product.description || "No description"}</dd>
        <dt>
          <strong>Price</strong>
        </dt>
        <dd>${product.price.toFixed(2)}</dd>
        <dt>
          <strong>Category</strong>
        </dt>
        <dd>{product.category || "Uncategorized"}</dd>
        <dt>
          <strong>In Stock</strong>
        </dt>
        <dd>{product.in_stock ? "Yes" : "No"}</dd>
        {product.image_url && (
          <>
            <dt>
              <strong>Image</strong>
            </dt>
            <dd>
              <img
                src={product.image_url}
                alt={product.name}
                style={{ maxWidth: "300px" }}
              />
            </dd>
          </>
        )}
        <dt>
          <strong>Created</strong>
        </dt>
        <dd>{new Date(product.created_at).toLocaleString()}</dd>
        <dt>
          <strong>Updated</strong>
        </dt>
        <dd>{new Date(product.updated_at).toLocaleString()}</dd>
      </dl>
      <div style={{ marginTop: "1rem" }}>
        <button onClick={handleDelete} style={{ color: "red" }}>
          Delete Product
        </button>
      </div>
    </div>
  );
}
