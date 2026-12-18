import re
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.users.documents import User
from apps.users.tokens import make_token_pair
from apps.users.permissions import IsAdminUser
from apps.products.documents import Product
from apps.orders.documents import Order

from . import services
from .serializers import (
    AdminLoginSerializer, ProductAdminSerializer, UserAdminUpdateSerializer, OrderStatusUpdateSerializer,
)


class AdminLoginView(APIView):
    """POST /api/admin/login/  { username, password } -> tokens (admin-only)."""

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        username = serializer.validated_data["username"]
        password = serializer.validated_data["password"]

        user = User.objects(username=username, is_admin=True).first()
        if not user or not user.check_password(password):
            return Response({"success": False, "message": "Invalid admin credentials."}, status=401)
        if not user.is_active:
            return Response({"success": False, "message": "This admin account has been disabled."}, status=403)

        tokens = make_token_pair(str(user.id))
        return Response({"success": True, "user": user.public_dict(), "tokens": tokens})


class DashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({"success": True, "stats": services.dashboard_stats()})


class AdminUserListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        search = request.query_params.get("search", "").strip()
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))

        qs = User.objects(is_admin=False)
        if search:
            pattern = re.compile(re.escape(search), re.IGNORECASE)
            qs = qs.filter(__raw__={"$or": [{"full_name": pattern}, {"email": pattern}]})

        total = qs.count()
        users = qs.order_by("-created_at").skip((page - 1) * page_size).limit(page_size)

        order_counts, spend_totals = {}, {}
        for order in Order.objects.only("user_id", "total"):
            order_counts[order.user_id] = order_counts.get(order.user_id, 0) + 1
            spend_totals[order.user_id] = spend_totals.get(order.user_id, 0) + order.total

        results = []
        for u in users:
            uid = str(u.id)
            results.append({
                **u.public_dict(),
                "created_at": u.created_at.isoformat(),
                "order_count": order_counts.get(uid, 0),
                "total_spending": round(spend_totals.get(uid, 0), 2),
            })

        return Response({
            "success": True, "users": results,
            "pagination": {"page": page, "page_size": page_size, "total": total,
                           "total_pages": (total + page_size - 1) // page_size or 1},
        })


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, user_id):
        serializer = UserAdminUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        try:
            user = User.objects.get(id=user_id, is_admin=False)
        except Exception:
            return Response({"success": False, "message": "User not found."}, status=404)
        for field, value in serializer.validated_data.items():
            setattr(user, field, value)
        user.save()
        return Response({"success": True, "user": user.public_dict()})

    def delete(self, request, user_id):
        User.objects(id=user_id, is_admin=False).delete()
        return Response({"success": True})


class AdminProductListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        search = request.query_params.get("search", "").strip()
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))

        qs = Product.objects()
        if search:
            pattern = re.compile(re.escape(search), re.IGNORECASE)
            qs = qs.filter(__raw__={"$or": [{"name": pattern}, {"brand": pattern}, {"category_name": pattern}]})

        total = qs.count()
        items = qs.order_by("-created_at").skip((page - 1) * page_size).limit(page_size)

        return Response({
            "success": True,
            "products": [p.public_dict() for p in items],
            "pagination": {"page": page, "page_size": page_size, "total": total,
                           "total_pages": (total + page_size - 1) // page_size or 1},
        })

    def post(self, request):
        serializer = ProductAdminSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        product = Product(
            **data,
            category_name=data.get("category_name") or data["category_slug"].split("-")[-1].title(),
            is_deal=data.get("discount_percent", 0) >= 25,
        ).save()
        return Response({"success": True, "product": product.public_dict()}, status=201)


class AdminProductDetailView(APIView):
    permission_classes = [IsAdminUser]

    def _get(self, product_id):
        return Product.objects.get(id=product_id)

    def put(self, request, product_id):
        serializer = ProductAdminSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        try:
            product = self._get(product_id)
        except Exception:
            return Response({"success": False, "message": "Product not found."}, status=404)
        for field, value in serializer.validated_data.items():
            setattr(product, field, value)
        if "discount_percent" in serializer.validated_data:
            product.is_deal = serializer.validated_data["discount_percent"] >= 25
        product.save()
        return Response({"success": True, "product": product.public_dict()})

    def delete(self, request, product_id):
        Product.objects(id=product_id).delete()
        return Response({"success": True})


class AdminOrderListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        status_filter = request.query_params.get("status")
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("page_size", 20))

        qs = Order.objects()
        if status_filter:
            qs = qs.filter(status=status_filter)

        total = qs.count()
        orders = qs.order_by("-created_at").skip((page - 1) * page_size).limit(page_size)

        user_names = {str(u.id): u.full_name for u in User.objects.only("full_name")}
        results = []
        for o in orders:
            d = o.public_dict()
            d["customer_name"] = user_names.get(o.user_id, "Unknown")
            results.append(d)

        return Response({
            "success": True, "orders": results,
            "pagination": {"page": page, "page_size": page_size, "total": total,
                           "total_pages": (total + page_size - 1) // page_size or 1},
        })


class AdminOrderDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, order_id):
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            order = Order.objects.get(id=order_id)
        except Exception:
            return Response({"success": False, "message": "Order not found."}, status=404)
        order.status = serializer.validated_data["status"]
        order.save()
        return Response({"success": True, "order": order.public_dict()})


class AdminSalesView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        range_key = request.query_params.get("range", "30d")
        return Response({
            "success": True,
            "overview": services.sales_overview(),
            "series": services.sales_series(range_key),
            "category_sales": services.category_sales(),
        })


class AdminRecommendationAnalyticsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({"success": True, "data": services.recommendation_analytics()})
