from django.urls import path
from .views import WishlistView, WishlistItemView

urlpatterns = [
    path("", WishlistView.as_view()),
    path("<str:product_id>/", WishlistItemView.as_view()),
]
