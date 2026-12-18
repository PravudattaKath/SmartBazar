from rest_framework import serializers


class AdminLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ProductAdminSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    brand = serializers.CharField(max_length=80, required=False, allow_blank=True)
    category_slug = serializers.CharField(max_length=120)
    category_name = serializers.CharField(max_length=120, required=False, allow_blank=True)
    group = serializers.CharField(max_length=80)
    description = serializers.CharField(required=False, allow_blank=True)
    specifications = serializers.DictField(required=False)
    price = serializers.FloatField(min_value=0)
    discount_percent = serializers.IntegerField(min_value=0, max_value=90, required=False, default=0)
    stock = serializers.IntegerField(min_value=0, required=False, default=0)
    images = serializers.ListField(child=serializers.CharField(), required=False)
    colors = serializers.ListField(child=serializers.CharField(), required=False)
    sizes = serializers.ListField(child=serializers.CharField(), required=False)
    tags = serializers.ListField(child=serializers.CharField(), required=False)
    rating = serializers.FloatField(min_value=0, max_value=5, required=False, default=4.0)


class UserAdminUpdateSerializer(serializers.Serializer):
    is_active = serializers.BooleanField(required=False)


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=["Pending", "Confirmed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"]
    )
