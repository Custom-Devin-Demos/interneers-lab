import json
from decimal import Decimal
from unittest.mock import MagicMock, patch

from django.test import RequestFactory, TestCase

from .views import product_detail, product_list


class ProductListViewTest(TestCase):
    """Tests for the product list/create endpoint."""

    def setUp(self):
        self.factory = RequestFactory()

    @patch("products.views.Product")
    def test_list_products_empty(self, MockProduct):
        """GET /api/products/ returns empty list when no products exist."""
        MockProduct.objects.all.return_value = []
        request = self.factory.get("/api/products/")
        response = product_list(request)
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertEqual(data["products"], [])

    @patch("products.views.Product")
    def test_list_products_with_data(self, MockProduct):
        """GET /api/products/ returns product list."""
        mock_product = MagicMock()
        mock_product.to_dict.return_value = {
            "id": "abc123",
            "name": "Test Product",
            "description": "A test product",
            "price": 29.99,
            "category": "Electronics",
            "in_stock": True,
            "image_url": "",
            "created_at": "2026-01-01T00:00:00",
            "updated_at": "2026-01-01T00:00:00",
        }
        MockProduct.objects.all.return_value = [mock_product]
        request = self.factory.get("/api/products/")
        response = product_list(request)
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertEqual(len(data["products"]), 1)
        self.assertEqual(data["products"][0]["name"], "Test Product")

    @patch("products.views.Product")
    def test_create_product_success(self, MockProduct):
        """POST /api/products/ creates a product."""
        mock_instance = MagicMock()
        mock_instance.to_dict.return_value = {
            "id": "abc123",
            "name": "New Product",
            "description": "Description",
            "price": 19.99,
            "category": "Books",
            "in_stock": True,
            "image_url": "",
            "created_at": "2026-01-01T00:00:00",
            "updated_at": "2026-01-01T00:00:00",
        }
        MockProduct.return_value = mock_instance

        request = self.factory.post(
            "/api/products/",
            data=json.dumps(
                {
                    "name": "New Product",
                    "price": 19.99,
                    "description": "Description",
                    "category": "Books",
                }
            ),
            content_type="application/json",
        )
        response = product_list(request)
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.content)
        self.assertEqual(data["product"]["name"], "New Product")

    def test_create_product_missing_name(self):
        """POST /api/products/ without name returns 400."""
        request = self.factory.post(
            "/api/products/",
            data=json.dumps({"price": 19.99}),
            content_type="application/json",
        )
        response = product_list(request)
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertEqual(data["error"], "Name is required")

    def test_create_product_missing_price(self):
        """POST /api/products/ without price returns 400."""
        request = self.factory.post(
            "/api/products/",
            data=json.dumps({"name": "Test"}),
            content_type="application/json",
        )
        response = product_list(request)
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertEqual(data["error"], "Price is required")

    def test_create_product_negative_price(self):
        """POST /api/products/ with negative price returns 400."""
        request = self.factory.post(
            "/api/products/",
            data=json.dumps({"name": "Test", "price": -5.00}),
            content_type="application/json",
        )
        response = product_list(request)
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertEqual(data["error"], "Price must be non-negative")

    def test_create_product_invalid_json(self):
        """POST /api/products/ with invalid JSON returns 400."""
        request = self.factory.post(
            "/api/products/",
            data="not json",
            content_type="application/json",
        )
        response = product_list(request)
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertEqual(data["error"], "Invalid JSON")


class ProductDetailViewTest(TestCase):
    """Tests for the product detail/update/delete endpoint."""

    def setUp(self):
        self.factory = RequestFactory()

    @patch("products.views.Product")
    def test_get_product(self, MockProduct):
        """GET /api/products/<id>/ returns a single product."""
        mock_product = MagicMock()
        mock_product.to_dict.return_value = {
            "id": "abc123",
            "name": "Test Product",
            "description": "",
            "price": 29.99,
            "category": "",
            "in_stock": True,
            "image_url": "",
            "created_at": "2026-01-01T00:00:00",
            "updated_at": "2026-01-01T00:00:00",
        }
        MockProduct.objects.get.return_value = mock_product

        request = self.factory.get("/api/products/abc123/")
        response = product_detail(request, "abc123")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertEqual(data["product"]["name"], "Test Product")

    @patch("products.views.Product")
    def test_get_product_not_found(self, MockProduct):
        """GET /api/products/<id>/ returns 404 for nonexistent product."""
        from mongoengine.errors import DoesNotExist

        MockProduct.objects.get.side_effect = DoesNotExist()

        request = self.factory.get("/api/products/nonexistent/")
        response = product_detail(request, "nonexistent")
        self.assertEqual(response.status_code, 404)

    @patch("products.views.Product")
    def test_update_product(self, MockProduct):
        """PUT /api/products/<id>/ updates a product."""
        mock_product = MagicMock()
        mock_product.to_dict.return_value = {
            "id": "abc123",
            "name": "Updated Product",
            "description": "",
            "price": 39.99,
            "category": "",
            "in_stock": True,
            "image_url": "",
            "created_at": "2026-01-01T00:00:00",
            "updated_at": "2026-01-01T00:00:00",
        }
        MockProduct.objects.get.return_value = mock_product

        request = self.factory.put(
            "/api/products/abc123/",
            data=json.dumps({"name": "Updated Product", "price": 39.99}),
            content_type="application/json",
        )
        response = product_detail(request, "abc123")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertEqual(data["product"]["name"], "Updated Product")

    @patch("products.views.Product")
    def test_delete_product(self, MockProduct):
        """DELETE /api/products/<id>/ deletes a product."""
        mock_product = MagicMock()
        MockProduct.objects.get.return_value = mock_product

        request = self.factory.delete("/api/products/abc123/")
        response = product_detail(request, "abc123")
        self.assertEqual(response.status_code, 200)
        mock_product.delete.assert_called_once()

    def test_update_product_invalid_json(self):
        """PUT /api/products/<id>/ with invalid JSON returns 400."""
        with patch("products.views.Product") as MockProduct:
            mock_product = MagicMock()
            MockProduct.objects.get.return_value = mock_product

            request = self.factory.put(
                "/api/products/abc123/",
                data="not json",
                content_type="application/json",
            )
            response = product_detail(request, "abc123")
            self.assertEqual(response.status_code, 400)

    def test_update_product_negative_price(self):
        """PUT /api/products/<id>/ with negative price returns 400."""
        with patch("products.views.Product") as MockProduct:
            mock_product = MagicMock()
            MockProduct.objects.get.return_value = mock_product

            request = self.factory.put(
                "/api/products/abc123/",
                data=json.dumps({"price": -10}),
                content_type="application/json",
            )
            response = product_detail(request, "abc123")
            self.assertEqual(response.status_code, 400)
            data = json.loads(response.content)
            self.assertEqual(data["error"], "Price must be non-negative")
