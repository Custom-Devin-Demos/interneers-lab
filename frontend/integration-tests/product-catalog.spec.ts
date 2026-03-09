import { test, expect } from "@playwright/test";

test.describe("Product Catalog", () => {
  test("should display product list page", async ({ page }) => {
    await page.goto("http://localhost:3000/products");
    await expect(page.getByText("Product Catalog")).toBeVisible();
  });

  test("should navigate to new product form", async ({ page }) => {
    await page.goto("http://localhost:3000/products");
    await page.click("text=Add New Product");
    await expect(page.getByText("Add New Product")).toBeVisible();
    await expect(page.locator('[data-testid="product-name"]')).toBeVisible();
    await expect(page.locator('[data-testid="product-price"]')).toBeVisible();
  });

  test("should create new product", async ({ page }) => {
    await page.goto("http://localhost:3000/products/new");
    await page.fill('[data-testid="product-name"]', "Test Product");
    await page.fill('[data-testid="product-price"]', "99.99");
    await page.fill('[data-testid="product-category"]', "Electronics");
    await page.click('[data-testid="submit-button"]');
    // After successful creation, should redirect to products list
    await expect(page).toHaveURL(/\/products$/);
  });

  test("should navigate between pages using nav links", async ({ page }) => {
    await page.goto("http://localhost:3000/");
    await page.click("text=Products");
    await expect(page.getByText("Product Catalog")).toBeVisible();
  });
});
