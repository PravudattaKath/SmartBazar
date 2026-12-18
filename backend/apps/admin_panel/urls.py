from django.urls import path
from .views import (
    AdminLoginView, DashboardStatsView,
    AdminUserListView, AdminUserDetailView,
    AdminProductListView, AdminProductDetailView,
    AdminOrderListView, AdminOrderDetailView,
    AdminSalesView, AdminRecommendationAnalyticsView,
)

urlpatterns = [
    path("login/", AdminLoginView.as_view()),
    path("dashboard/", DashboardStatsView.as_view()),
    path("users/", AdminUserListView.as_view()),
    path("users/<str:user_id>/", AdminUserDetailView.as_view()),
    path("products/", AdminProductListView.as_view()),
    path("products/<str:product_id>/", AdminProductDetailView.as_view()),
    path("orders/", AdminOrderListView.as_view()),
    path("orders/<str:order_id>/", AdminOrderDetailView.as_view()),
    path("sales/", AdminSalesView.as_view()),
    path("recommendations/", AdminRecommendationAnalyticsView.as_view()),
]
