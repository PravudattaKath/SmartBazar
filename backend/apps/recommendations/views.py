from rest_framework.views import APIView
from rest_framework.response import Response
from . import services


class RecommendationsView(APIView):
    """
    GET /api/recommendations/?search_query=laptop
    GET /api/recommendations/?product_id=<id>
    GET /api/recommendations/?category=electronics
    GET /api/recommendations/               -> personalized "Recommended For You"
    """

    def get(self, request):
        search_query = request.query_params.get("search_query")
        product_id = request.query_params.get("product_id")
        category = request.query_params.get("category")
        user_id = str(request.user.id) if getattr(request, "user", None) else None

        result = {}
        if search_query:
            result["recommended_for_search"] = services.recommend_for_search(search_query)
        if product_id:
            result["similar_products"] = services.recommend_similar(product_id)
        if category:
            result["category_recommendations"] = services.recommend_by_category(category)
        if not any([search_query, product_id, category]):
            result["recommended_for_you"] = services.recommend_for_user(user_id)

        result["best_deals_for_you"] = services.best_deals()
        return Response({"success": True, "data": result})
