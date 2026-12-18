from django.urls import path
from .views import ProductListView, ProductAutocompleteView, ProductDetailView

urlpatterns = [
    path("", ProductListView.as_view()),
    path("autocomplete/", ProductAutocompleteView.as_view()),
    path("<str:product_id>/", ProductDetailView.as_view()),
]
