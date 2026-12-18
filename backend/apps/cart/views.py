from rest_framework.views import APIView
from rest_framework.response import Response

from apps.users.permissions import IsAuthenticated
from apps.products.documents import Product
from .documents import Cart, CartItem

DELIVERY_CHARGE = 49.0
FREE_DELIVERY_THRESHOLD = 999.0


def _build_cart_response(cart: Cart):
    active_items, saved_items = [], []
    subtotal, discount_total = 0.0, 0.0

    for item in cart.items:
        try:
            product = Product.objects.get(id=item.product_id)
        except Exception:
            continue  # product removed/deleted since it was added

        line = {
            "product": product.card_dict(),
            "quantity": item.quantity,
            "line_total": round(product.final_price * item.quantity, 2),
            "saved_for_later": item.saved_for_later,
        }
        if item.saved_for_later:
            saved_items.append(line)
        else:
            active_items.append(line)
            subtotal += product.price * item.quantity
            discount_total += (product.price - product.final_price) * item.quantity

    delivery = 0.0 if (subtotal - discount_total) >= FREE_DELIVERY_THRESHOLD or not active_items else DELIVERY_CHARGE
    total = round(subtotal - discount_total + delivery, 2)

    return {
        "items": active_items,
        "saved_for_later": saved_items,
        "summary": {
            "subtotal": round(subtotal, 2),
            "discount": round(discount_total, 2),
            "delivery": delivery,
            "total": total,
        },
    }


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_or_create_cart(self, user_id):
        cart = Cart.objects(user_id=user_id).first()
        if not cart:
            cart = Cart(user_id=user_id, items=[]).save()
        return cart

    def get(self, request):
        cart = self._get_or_create_cart(str(request.user.id))
        return Response({"success": True, **_build_cart_response(cart)})

    def post(self, request):
        product_id = request.data.get("product_id")
        quantity = int(request.data.get("quantity", 1))
        if not product_id:
            return Response({"success": False, "message": "product_id is required."}, status=400)
        try:
            Product.objects.get(id=product_id)
        except Exception:
            return Response({"success": False, "message": "This product is not available."}, status=404)

        cart = self._get_or_create_cart(str(request.user.id))
        existing = next((i for i in cart.items if i.product_id == product_id and not i.saved_for_later), None)
        if existing:
            existing.quantity += quantity
        else:
            cart.items.append(CartItem(product_id=product_id, quantity=quantity))
        cart.save()
        return Response({"success": True, **_build_cart_response(cart)})


class CartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, product_id):
        cart = Cart.objects(user_id=str(request.user.id)).first()
        if not cart:
            return Response({"success": False, "message": "Cart is empty."}, status=404)
        item = next((i for i in cart.items if i.product_id == product_id), None)
        if not item:
            return Response({"success": False, "message": "Item not found in cart."}, status=404)

        if "quantity" in request.data:
            item.quantity = max(1, int(request.data["quantity"]))
        if "saved_for_later" in request.data:
            item.saved_for_later = bool(request.data["saved_for_later"])
        cart.save()
        return Response({"success": True, **_build_cart_response(cart)})

    def delete(self, request, product_id):
        cart = Cart.objects(user_id=str(request.user.id)).first()
        if cart:
            cart.items = [i for i in cart.items if i.product_id != product_id]
            cart.save()
            return Response({"success": True, **_build_cart_response(cart)})
        return Response({"success": False, "message": "Cart is empty."}, status=404)
