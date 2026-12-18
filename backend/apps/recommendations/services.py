"""
SMART BAZAR recommendation engine — v1 (rule-based / heuristic).

This module is intentionally isolated behind a small function surface
(`recommend_for_search`, `recommend_similar`, `recommend_for_user`, `best_deals`)
so it can be swapped for a real ML model later without touching any views:
just re-implement these functions with the same signatures and return shape.

Signals used in v1:
  1. Text match against name / brand / tags / category   (search relevance)
  2. Same category                                        (co-category)
  3. Popularity score + rating + review_count             (social proof)
  4. Discount size                                         (deal quality)
A weighted score combines these; nothing here is trained, it's a transparent
heuristic that stands in for a model until real interaction data exists.
"""
from apps.products.documents import Product


def _score_text_match(product: Product, query: str) -> float:
    if not query:
        return 0.0
    q = query.lower().strip()
    haystack = " ".join(filter(None, [
        product.name, product.brand, product.category_name, " ".join(product.tags or [])
    ])).lower()
    if q == product.name.lower():
        return 5.0
    if q in product.name.lower():
        return 3.0
    if any(q in tag.lower() for tag in (product.tags or [])):
        return 2.0
    if q in haystack:
        return 1.0
    return 0.0


def _score_popularity(product: Product) -> float:
    return (product.popularity_score or 0) * 0.4 + (product.rating or 0) * 0.6


def _score_deal(product: Product) -> float:
    return (product.discount_percent or 0) / 100.0


def _serialize(products):
    return [p.card_dict() for p in products]


def recommend_for_search(query: str, limit: int = 10):
    """Products matching a search query, ranked by relevance + popularity."""
    if not query:
        return []
    candidates = list(Product.objects(stock__gt=0).limit(500))
    scored = [
        (p, _score_text_match(p, query) * 2 + _score_popularity(p) * 0.3)
        for p in candidates
    ]
    scored = [pair for pair in scored if pair[1] > 0]
    scored.sort(key=lambda pair: pair[1], reverse=True)
    return _serialize([p for p, _ in scored[:limit]])


def recommend_similar(product_id: str, limit: int = 8):
    """'Similar products' + 'Recommended products' shown on a product detail page."""
    try:
        anchor = Product.objects.get(id=product_id)
    except Exception:
        return []
    candidates = Product.objects(category_slug=anchor.category_slug, id__ne=anchor.id, stock__gt=0)
    scored = [(p, _score_popularity(p) + _score_deal(p)) for p in candidates]
    scored.sort(key=lambda pair: pair[1], reverse=True)
    return _serialize([p for p, _ in scored[:limit]])


def recommend_by_category(category_slug: str, limit: int = 10):
    candidates = Product.objects(category_slug=category_slug, stock__gt=0)
    scored = [(p, _score_popularity(p)) for p in candidates]
    scored.sort(key=lambda pair: pair[1], reverse=True)
    return _serialize([p for p, _ in scored[:limit]])


def recommend_for_user(user_id: str | None, limit: int = 10):
    """
    'Recommended For You'. v1 has no persisted browsing history model wired up
    yet, so it falls back to a popularity + freshness blend. Swap this out
    once `apps.users` tracks per-user view/purchase events.
    """
    candidates = list(Product.objects(stock__gt=0).order_by("-popularity_score", "-rating").limit(limit * 3))
    scored = [(p, _score_popularity(p)) for p in candidates]
    scored.sort(key=lambda pair: pair[1], reverse=True)
    return _serialize([p for p, _ in scored[:limit]])


def best_deals(limit: int = 10):
    candidates = Product.objects(discount_percent__gte=15, stock__gt=0).order_by("-discount_percent")
    return _serialize(list(candidates.limit(limit)))
