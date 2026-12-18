from rest_framework import serializers
from .documents import ONLINE_PAYMENT_METHODS


class InitiatePaymentSerializer(serializers.Serializer):
    method = serializers.ChoiceField(choices=ONLINE_PAYMENT_METHODS)
    amount = serializers.FloatField(min_value=0.01)


class ConfirmCardSerializer(serializers.Serializer):
    card_number = serializers.CharField()
    expiry = serializers.CharField()
    cvv = serializers.CharField()
    name_on_card = serializers.CharField()


class ConfirmUpiSerializer(serializers.Serializer):
    upi_id = serializers.CharField()


class ConfirmNetbankingSerializer(serializers.Serializer):
    bank = serializers.CharField()
