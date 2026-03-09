import json
from decimal import Decimal, InvalidOperation

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from mongoengine.errors import DoesNotExist, ValidationError

from .models import Product


@csrf_exempt
@require_http_methods(["GET", "POST"])
def product_list(request):
    """List all products or create a new product."""
    if request.method == "GET":
        products = Product.objects.all()
        return JsonResponse(
            {"products": [product.to_dict() for product in products]},
            status=200,
        )

    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        name = data.get("name")
        price = data.get("price")

        if not name:
            return JsonResponse({"error": "Name is required"}, status=400)
        if price is None:
            return JsonResponse({"error": "Price is required"}, status=400)

        try:
            price_decimal = Decimal(str(price))
        except (InvalidOperation, ValueError):
            return JsonResponse({"error": "Invalid price value"}, status=400)

        if price_decimal < 0:
            return JsonResponse(
                {"error": "Price must be non-negative"}, status=400
            )

        product = Product(
            name=name,
            description=data.get("description", ""),
            price=price_decimal,
            category=data.get("category", ""),
            in_stock=data.get("in_stock", True),
            image_url=data.get("image_url") or None,
        )

        try:
            product.save()
        except ValidationError as e:
            return JsonResponse({"error": str(e)}, status=400)

        return JsonResponse({"product": product.to_dict()}, status=201)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
@require_http_methods(["GET", "PUT", "DELETE"])
def product_detail(request, product_id):
    """Retrieve, update, or delete a product."""
    try:
        product = Product.objects.get(id=product_id)
    except (DoesNotExist, ValidationError):
        return JsonResponse({"error": "Product not found"}, status=404)

    if request.method == "GET":
        return JsonResponse({"product": product.to_dict()}, status=200)

    if request.method == "PUT":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        if "name" in data:
            product.name = data["name"]
        if "description" in data:
            product.description = data["description"]
        if "price" in data:
            try:
                price_decimal = Decimal(str(data["price"]))
            except (InvalidOperation, ValueError):
                return JsonResponse(
                    {"error": "Invalid price value"}, status=400
                )
            if price_decimal < 0:
                return JsonResponse(
                    {"error": "Price must be non-negative"}, status=400
                )
            product.price = price_decimal
        if "category" in data:
            product.category = data["category"]
        if "in_stock" in data:
            product.in_stock = data["in_stock"]
        if "image_url" in data:
            product.image_url = data["image_url"] or None

        try:
            product.save()
        except ValidationError as e:
            return JsonResponse({"error": str(e)}, status=400)

        return JsonResponse({"product": product.to_dict()}, status=200)

    if request.method == "DELETE":
        product.delete()
        return JsonResponse(
            {"message": "Product deleted successfully"}, status=200
        )

    return JsonResponse({"error": "Method not allowed"}, status=405)
