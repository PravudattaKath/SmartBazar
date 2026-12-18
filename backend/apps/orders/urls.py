from django.urls import path
from .views import OrderListCreateView, OrderDetailView

urlpatterns = [
    path("", OrderListCreateView.as_view()),
    path("<str:order_id>/", OrderDetailView.as_view()),
]
