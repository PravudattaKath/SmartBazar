from django.http import JsonResponse
from django.urls import path, include
from mongoengine import get_db


def health_check(request):
    try:
        get_db().command("ping")
        return JsonResponse({"status": "ok", "database": "connected"})
    except Exception:
        return JsonResponse({"status": "error", "database": "unavailable"}, status=503)

urlpatterns = [
    path("api/health/", health_check),
    path("api/auth/", include("apps.users.urls")),
    path("api/products/", include("apps.products.urls")),
    path("api/categories/", include("apps.products.category_urls")),
    path("api/cart/", include("apps.cart.urls")),
    path("api/orders/", include("apps.orders.urls")),
    path("api/wishlist/", include("apps.wishlist.urls")),
    path("api/payments/", include("apps.payments.urls")),
    path("api/recommendations/", include("apps.recommendations.urls")),
    path("api/chat/", include("apps.chatbot.urls")),
    path("api/admin/", include("apps.admin_panel.urls")),
]
