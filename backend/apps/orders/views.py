from rest_framework.views import APIView
from rest_framework.response import Response

from apps.users.permissions import IsAuthenticated
from apps.products.documents import Product
from apps.cart.documents import Cart
from apps.payments.documents import Payment
from .documents import Order, OrderItem
from .serializers import PlaceOrderSerializer

DELIVERY_CHARGE = 49.0
FREE_DELIVERY_THRESHOLD = 999.0
AMOUNT_TOLERANCE = 0.5  # rupees, guards against float rounding when comparing payment.amount to order total


class OrderListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects(user_id=str(request.user.id)).order_by("-created_at")
        return Response({"success": True, "orders": [o.public_dict() for o in orders]})

    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        cart = Cart.objects(user_id=str(request.user.id)).first()
        active_items = [i for i in (cart.items if cart else []) if not i.saved_for_later]
        if not active_items:
            return Response({"success": False, "message": "Your cart is empty."}, status=400)

        # Pass 1: validate stock and compute totals without mutating anything yet —
        # we don't want to decrement stock until payment (if any) is confirmed.
        line_plan, subtotal, discount_total = [], 0.0, 0.0
        for item in active_items:
            try:
                product = Product.objects.get(id=item.product_id)
            except Exception:
                continue
            if product.stock < item.quantity:
                return Response(
                    {"success": False, "message": f"'{product.name}' has only {product.stock} left in stock."},
                    status=400,
                )
            line_plan.append((product, item.quantity))
            subtotal += product.price * item.quantity
            discount_total += (product.price - product.final_price) * item.quantity

        if not line_plan:
            return Response({"success": False, "message": "None of the items in your cart are available."}, status=400)

        payable = subtotal - discount_total
        delivery = 0.0 if payable >= FREE_DELIVERY_THRESHOLD else DELIVERY_CHARGE
        total = round(payable + delivery, 2)

        # Payment verification for online methods. Cash on Delivery skips this entirely.
        payment = None
        payment_reference = None
        if data["payment_method"] != "Cash on Delivery":
            payment_id = data.get("payment_id")
            if not payment_id:
                return Response({"success": False, "message": "Payment is required for this payment method."}, status=400)
            try:
                payment = Payment.objects.get(id=payment_id, user_id=str(request.user.id))
            except Exception:
                return Response({"success": False, "message": "Payment session not found."}, status=404)
            if payment.used:
                return Response({"success": False, "message": "This payment has already been used for another order."}, status=400)
            if payment.status != "success":
                return Response({"success": False, "message": "Payment was not completed successfully."}, status=400)
            if payment.method != data["payment_method"]:
                return Response({"success": False, "message": "Payment method does not match the selected option."}, status=400)
            if abs(payment.amount - total) > AMOUNT_TOLERANCE:
                return Response({"success": False, "message": "Payment amount does not match the order total."}, status=400)
            payment_reference = {"transaction_id": payment.transaction_id, "details": payment.details}

        # Pass 2: payment is good (or COD) — now actually decrement stock and build order items.
        order_items = []
        for product, qty in line_plan:
            order_items.append(OrderItem(
                product_id=str(product.id), name=product.name,
                image=product.images[0] if product.images else None,
                price=product.final_price, quantity=qty,
            ))
            product.stock -= qty
            product.save()

        order = Order(
            user_id=str(request.user.id),
            items=order_items,
            delivery_address=data["delivery_address"],
            payment_method=data["payment_method"],
            subtotal=round(subtotal, 2),
            discount=round(discount_total, 2),
            delivery_charge=delivery,
            total=total,
            status="Confirmed" if data["payment_method"] != "Cash on Delivery" else "Pending",
            payment_reference=payment_reference,
        ).save()

        if payment:
            payment.used = True
            payment.save()

        # clear purchased items from the cart, keep anything saved-for-later
        cart.items = [i for i in cart.items if i.saved_for_later]
        cart.save()

        return Response({"success": True, "order": order.public_dict()}, status=201)


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):
        try:
            order = Order.objects.get(id=order_id, user_id=str(request.user.id))
        except Exception:
            return Response({"success": False, "message": "Order not found."}, status=404)
        return Response({"success": True, "order": order.public_dict()})
