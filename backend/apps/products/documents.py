import datetime
import mongoengine as me


class Category(me.Document):
    name = me.StringField(required=True, max_length=80)
    slug = me.StringField(required=True, unique=True, max_length=80)
    parent_slug = me.StringField(max_length=80, null=True)  # e.g. "electronics" for "laptops"
    group = me.StringField(max_length=80)  # top-level nav group: fashion-men, fashion-women, kids, electronics, home, books, games

    meta = {"collection": "categories", "indexes": ["slug", "group"]}


class Product(me.Document):
    name = me.StringField(required=True, max_length=200)
    brand = me.StringField(max_length=80)
    category_slug = me.StringField(required=True)
    category_name = me.StringField()
    group = me.StringField(max_length=80)  # top-level group, mirrors Category.group for fast filtering
    description = me.StringField()
    specifications = me.DictField()
    price = me.FloatField(required=True)
    discount_percent = me.IntField(default=0)
    rating = me.FloatField(default=4.0)
    review_count = me.IntField(default=0)
    stock = me.IntField(default=0)
    images = me.ListField(me.StringField())
    colors = me.ListField(me.StringField())
    sizes = me.ListField(me.StringField())
    tags = me.ListField(me.StringField())  # search keywords
    popularity_score = me.FloatField(default=0)  # used by recommendation engine
    is_deal = me.BooleanField(default=False)
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

    meta = {
        "collection": "products",
        # MongoDB permits one text index per collection; combine searchable
        # fields into a single index instead of declaring two separate ones.
        "indexes": ["category_slug", "group", "brand", {"fields": ["$name", "$tags"]}],
    }

    @property
    def final_price(self):
        return round(self.price * (1 - self.discount_percent / 100), 2)

    def public_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "brand": self.brand,
            "category_slug": self.category_slug,
            "category_name": self.category_name,
            "group": self.group,
            "description": self.description,
            "specifications": self.specifications,
            "price": self.price,
            "discount_percent": self.discount_percent,
            "final_price": self.final_price,
            "rating": self.rating,
            "review_count": self.review_count,
            "stock": self.stock,
            "in_stock": self.stock > 0,
            "images": self.images,
            "colors": self.colors,
            "sizes": self.sizes,
            "tags": self.tags,
            "is_deal": self.is_deal,
        }

    def card_dict(self):
        """Lighter payload for grid/listing views."""
        return {
            "id": str(self.id),
            "name": self.name,
            "brand": self.brand,
            "category_slug": self.category_slug,
            "group": self.group,
            "category_name": self.category_name,
            "price": self.price,
            "discount_percent": self.discount_percent,
            "final_price": self.final_price,
            "rating": self.rating,
            "review_count": self.review_count,
            "in_stock": self.stock > 0,
            "image": self.images[0] if self.images else None,
            "is_deal": self.is_deal,
        }


class SearchLog(me.Document):
    """Used by the recommendation/analytics module."""
    query = me.StringField()
    user_id = me.StringField(null=True)
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)
    meta = {"collection": "search_logs"}
