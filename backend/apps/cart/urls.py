from django.urls import path
from .views import CartView, CartItemView

urlpatterns = [
    path("", CartView.as_view()),
    path("<str:product_id>/", CartItemView.as_view()),
]
