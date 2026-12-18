from rest_framework import serializers


class ProductQuerySerializer(serializers.Serializer):
    q = serializers.CharField(required=False, allow_blank=True)
    category = serializers.CharField(required=False, allow_blank=True)
    group = serializers.CharField(required=False, allow_blank=True)
    brand = serializers.CharField(required=False, allow_blank=True)
    min_price = serializers.FloatField(required=False)
    max_price = serializers.FloatField(required=False)
    min_rating = serializers.FloatField(required=False)
    min_discount = serializers.IntegerField(required=False)
    in_stock = serializers.BooleanField(required=False)
    sort = serializers.ChoiceField(
        required=False,
        choices=["relevance", "price_asc", "price_desc", "rating", "newest", "popularity"],
    )
    page = serializers.IntegerField(required=False, min_value=1, default=1)
    page_size = serializers.IntegerField(required=False, min_value=1, max_value=60, default=20)
