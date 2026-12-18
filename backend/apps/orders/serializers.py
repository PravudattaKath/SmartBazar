from rest_framework import serializers
from .documents import PAYMENT_METHODS


class DeliveryAddressSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120)
    phone = serializers.CharField(max_length=20)
    line1 = serializers.CharField(max_length=200)
    city = serializers.CharField(max_length=80)
    state = serializers.CharField(max_length=80)
    pincode = serializers.CharField(max_length=12)


class PlaceOrderSerializer(serializers.Serializer):
    delivery_address = DeliveryAddressSerializer()
    payment_method = serializers.ChoiceField(choices=PAYMENT_METHODS)
    payment_id = serializers.CharField(required=False, allow_blank=True)
