from rest_framework.views import APIView
from rest_framework.response import Response

from apps.users.permissions import IsAuthenticated
from apps.products.documents import Product
from .documents import Wishlist


class WishlistView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_or_create(self, user_id):
        wl = Wishlist.objects(user_id=user_id).first()
        return wl or Wishlist(user_id=user_id, product_ids=[]).save()

    def get(self, request):
        wl = self._get_or_create(str(request.user.id))
        products = Product.objects(id__in=wl.product_ids)
        return Response({"success": True, "items": [p.card_dict() for p in products]})

    def post(self, request):
        product_id = request.data.get("product_id")
        if not product_id:
            return Response({"success": False, "message": "product_id is required."}, status=400)
        wl = self._get_or_create(str(request.user.id))
        if product_id not in wl.product_ids:
            wl.product_ids.append(product_id)
            wl.save()
        return Response({"success": True, "product_ids": wl.product_ids})


class WishlistItemView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, product_id):
        wl = Wishlist.objects(user_id=str(request.user.id)).first()
        if wl and product_id in wl.product_ids:
            wl.product_ids.remove(product_id)
            wl.save()
        return Response({"success": True})
