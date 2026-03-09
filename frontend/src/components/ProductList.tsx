import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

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

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/api/products/`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setProducts(data.products);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load products",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h2>Product Catalog</h2>
      <Link
        to="/products/new"
        style={{ marginBottom: "1rem", display: "inline-block" }}
      >
        + Add New Product
      </Link>
      {products.length === 0 ? (
        <p>No products found. Add one to get started!</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px",
                  borderBottom: "2px solid #ddd",
                }}
              >
                Name
              </th>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px",
                  borderBottom: "2px solid #ddd",
                }}
              >
                Category
              </th>
              <th
                style={{
                  textAlign: "right",
                  padding: "8px",
                  borderBottom: "2px solid #ddd",
                }}
              >
                Price
              </th>
              <th
                style={{
                  textAlign: "center",
                  padding: "8px",
                  borderBottom: "2px solid #ddd",
                }}
              >
                In Stock
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                  <Link to={`/products/${product.id}`}>{product.name}</Link>
                </td>
                <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                  {product.category}
                </td>
                <td
                  style={{
                    padding: "8px",
                    borderBottom: "1px solid #eee",
                    textAlign: "right",
                  }}
                >
                  ${product.price.toFixed(2)}
                </td>
                <td
                  style={{
                    padding: "8px",
                    borderBottom: "1px solid #eee",
                    textAlign: "center",
                  }}
                >
                  {product.in_stock ? "Yes" : "No"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
