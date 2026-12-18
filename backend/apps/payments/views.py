from rest_framework.views import APIView
from rest_framework.response import Response

from apps.users.permissions import IsAuthenticated
from . import gateway
from .documents import Payment
from .serializers import (
    InitiatePaymentSerializer, ConfirmCardSerializer, ConfirmUpiSerializer, ConfirmNetbankingSerializer,
)


class InitiatePaymentView(APIView):
    """
    POST /api/payments/initiate/  { method, amount } -> { payment_id }
    Opens a pending payment record the client then confirms with method-specific details.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = InitiatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        payment = Payment(
            user_id=str(request.user.id), method=data["method"], amount=data["amount"], status="pending",
        ).save()
        return Response({"success": True, "payment_id": str(payment.id)})


class ConfirmPaymentView(APIView):
    """
    POST /api/payments/confirm/  { payment_id, ...method-specific fields } -> { success, payment }
    Runs the sandbox gateway simulation and records the outcome.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        payment_id = request.data.get("payment_id")
        if not payment_id:
            return Response({"success": False, "message": "payment_id is required."}, status=400)

        try:
            payment = Payment.objects.get(id=payment_id, user_id=str(request.user.id))
        except Exception:
            return Response({"success": False, "message": "Payment session not found."}, status=404)

        if payment.status != "pending":
            return Response({"success": False, "message": "This payment has already been processed."}, status=400)

        if payment.method == "Credit/Debit Card":
            serializer = ConfirmCardSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            d = serializer.validated_data
            result = gateway.charge_card(payment.amount, d["card_number"], d["expiry"], d["cvv"], d["name_on_card"])
        elif payment.method == "UPI":
            serializer = ConfirmUpiSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            result = gateway.charge_upi(payment.amount, serializer.validated_data["upi_id"])
        elif payment.method == "Net Banking":
            serializer = ConfirmNetbankingSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            result = gateway.charge_netbanking(payment.amount, serializer.validated_data["bank"])
        else:
            return Response({"success": False, "message": "Unsupported payment method."}, status=400)

        payment.status = result["status"]
        if result["status"] == "success":
            payment.transaction_id = result["transaction_id"]
            payment.details = result.get("details", {})
        else:
            payment.failure_reason = result.get("failure_reason")
        payment.save()

        return Response({"success": result["status"] == "success", "payment": payment.public_dict()})
