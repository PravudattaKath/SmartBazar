import re
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .documents import Product, Category, SearchLog
from .serializers import ProductQuerySerializer

SORT_MAP = {
    "price_asc": "price",
    "price_desc": "-price",
    "rating": "-rating",
    "newest": "-created_at",
    "popularity": "-popularity_score",
}


class ProductListView(APIView):
    def get(self, request):
        serializer = ProductQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        f = serializer.validated_data

        qs = Product.objects()

        query_text = f.get("q", "").strip()
        if query_text:
            SearchLog(query=query_text, user_id=str(request.user.id) if request.user else None).save()
            pattern = re.compile(re.escape(query_text), re.IGNORECASE)
            qs = qs.filter(
                __raw__={
                    "$or": [
                        {"name": pattern},
                        {"brand": pattern},
                        {"category_name": pattern},
                        {"tags": pattern},
                    ]
                }
            )

        if f.get("category"):
            qs = qs.filter(category_slug=f["category"])
        if f.get("group"):
            qs = qs.filter(group=f["group"])
        if f.get("brand"):
            qs = qs.filter(brand__iexact=f["brand"])
        if f.get("min_price") is not None:
            qs = qs.filter(price__gte=f["min_price"])
        if f.get("max_price") is not None:
            qs = qs.filter(price__lte=f["max_price"])
        if f.get("min_rating") is not None:
            qs = qs.filter(rating__gte=f["min_rating"])
        if f.get("min_discount") is not None:
            qs = qs.filter(discount_percent__gte=f["min_discount"])
        if f.get("in_stock"):
            qs = qs.filter(stock__gt=0)

        total = qs.count()
        sort = f.get("sort", "relevance")
        if sort in SORT_MAP:
            qs = qs.order_by(SORT_MAP[sort])
        else:
            qs = qs.order_by("-popularity_score")

        page, page_size = f["page"], f["page_size"]
        items = qs.skip((page - 1) * page_size).limit(page_size)

        return Response({
            "success": True,
            "results": [p.card_dict() for p in items],
            "pagination": {
                "page": page, "page_size": page_size, "total": total,
                "total_pages": (total + page_size - 1) // page_size or 1,
            },
        })


class ProductAutocompleteView(APIView):
    def get(self, request):
        q = request.query_params.get("q", "").strip()
        if not q or len(q) < 2:
            return Response({"success": True, "suggestions": []})
        pattern = re.compile("^" + re.escape(q), re.IGNORECASE)
        names = Product.objects(name=pattern).only("name").limit(8)
        suggestions = sorted({p.name for p in names})
        return Response({"success": True, "suggestions": suggestions})


class ProductDetailView(APIView):
    def get(self, request, product_id):
        try:
            product = Product.objects.get(id=product_id)
        except Exception:
            return Response(
                {"success": False, "message": "This product could not be found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response({"success": True, "product": product.public_dict()})


class CategoryListView(APIView):
    def get(self, request):
        categories = Category.objects()
        tree = {}
        for c in categories:
            tree.setdefault(c.group, []).append({"name": c.name, "slug": c.slug})
        return Response({"success": True, "categories": tree})
