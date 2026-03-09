from django.utils import timezone
from mongoengine import Document, fields


class Product(Document):
    name = fields.StringField(required=True, max_length=200)
    description = fields.StringField()
    price = fields.DecimalField(required=True, precision=2)
    category = fields.StringField()
    in_stock = fields.BooleanField(default=True)
    image_url = fields.URLField()
    created_at = fields.DateTimeField(default=timezone.now)
    updated_at = fields.DateTimeField(default=timezone.now)

    meta = {"collection": "products", "ordering": ["-created_at"]}

    def save(self, *args, **kwargs):
        self.updated_at = timezone.now()
        return super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "description": self.description or "",
            "price": float(self.price) if self.price is not None else None,
            "category": self.category or "",
            "in_stock": self.in_stock,
            "image_url": self.image_url or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
