import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProductList from "../components/ProductList";

beforeEach(() => {
  jest.restoreAllMocks();
});

test("renders product catalog heading", async () => {
  jest.spyOn(global, "fetch").mockResolvedValueOnce({
    ok: true,
    json: async () => ({ products: [] }),
  } as Response);

  render(
    <MemoryRouter>
      <ProductList />
    </MemoryRouter>,
  );

  const headingElement = await screen.findByText(/product catalog/i);
  expect(headingElement).toBeInTheDocument();
});

test("renders loading state initially", () => {
  jest.spyOn(global, "fetch").mockReturnValueOnce(new Promise(() => {}));

  render(
    <MemoryRouter>
      <ProductList />
    </MemoryRouter>,
  );

  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

test("renders empty state when no products", async () => {
  jest.spyOn(global, "fetch").mockResolvedValueOnce({
    ok: true,
    json: async () => ({ products: [] }),
  } as Response);

  render(
    <MemoryRouter>
      <ProductList />
    </MemoryRouter>,
  );

  const emptyMessage = await screen.findByText(/no products found/i);
  expect(emptyMessage).toBeInTheDocument();
});

test("renders product list with data", async () => {
  jest.spyOn(global, "fetch").mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      products: [
        {
          id: "abc123",
          name: "Test Product",
          description: "A test product",
          price: 29.99,
          category: "Electronics",
          in_stock: true,
          image_url: "",
          created_at: "2026-01-01T00:00:00",
          updated_at: "2026-01-01T00:00:00",
        },
      ],
    }),
  } as Response);

  render(
    <MemoryRouter>
      <ProductList />
    </MemoryRouter>,
  );

  const productName = await screen.findByText("Test Product");
  expect(productName).toBeInTheDocument();
  expect(screen.getByText("Electronics")).toBeInTheDocument();
  expect(screen.getByText("$29.99")).toBeInTheDocument();
});

test("renders error state on fetch failure", async () => {
  jest.spyOn(global, "fetch").mockRejectedValueOnce(new Error("Network error"));

  render(
    <MemoryRouter>
      <ProductList />
    </MemoryRouter>,
  );

  const errorMessage = await screen.findByText(/error/i);
  expect(errorMessage).toBeInTheDocument();
});
