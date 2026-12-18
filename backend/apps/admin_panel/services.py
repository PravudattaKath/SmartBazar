"""
Aggregation logic for the admin dashboard. Runs in-process over mongoengine
querysets rather than a Mongo aggregation pipeline — perfectly fine at demo
scale (hundreds of orders/products); swap for a real `$group` pipeline if
this ever needs to run over a large production dataset.
"""
import datetime
from collections import defaultdict

from apps.users.documents import User
from apps.products.documents import Product, SearchLog
from apps.orders.documents import Order


def dashboard_stats():
    orders = list(Order.objects.only("total", "status", "created_at"))
    today = datetime.datetime.utcnow().date()

    total_revenue = sum(o.total for o in orders)
    todays_sales = sum(o.total for o in orders if o.created_at.date() == today)
    pending_orders = sum(1 for o in orders if o.status == "Pending")

    return {
        "total_users": User.objects.count(),
        "total_products": Product.objects.count(),
        "total_orders": len(orders),
        "total_revenue": round(total_revenue, 2),
        "todays_sales": round(todays_sales, 2),
        "pending_orders": pending_orders,
    }


def sales_series(range_key="30d"):
    orders = list(Order.objects.only("total", "created_at", "items"))
    now = datetime.datetime.utcnow()

    if range_key == "7d":
        buckets = [(now - datetime.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
        keyfn = lambda o: o.created_at.strftime("%Y-%m-%d")
    elif range_key == "year":
        buckets = [(now - datetime.timedelta(days=30 * i)).strftime("%Y-%m") for i in range(11, -1, -1)]
        keyfn = lambda o: o.created_at.strftime("%Y-%m")
    else:  # "30d" / "month" default
        buckets = [(now - datetime.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(29, -1, -1)]
        keyfn = lambda o: o.created_at.strftime("%Y-%m-%d")

    totals = defaultdict(float)
    counts = defaultdict(int)
    for o in orders:
        k = keyfn(o)
        totals[k] += o.total
        counts[k] += 1

    return {
        "labels": buckets,
        "revenue": [round(totals.get(b, 0), 2) for b in buckets],
        "order_count": [counts.get(b, 0) for b in buckets],
    }


def best_selling_products(limit=5):
    counts = defaultdict(int)
    revenue = defaultdict(float)
    for order in Order.objects.only("items"):
        for item in order.items:
            counts[item.name] += item.quantity
            revenue[item.name] += item.price * item.quantity
    ranked = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)[:limit]
    return [{"name": name, "units_sold": qty, "revenue": round(revenue[name], 2)} for name, qty in ranked]


def category_sales():
    product_group = {str(p.id): (p.group, p.category_name) for p in Product.objects.only("group", "category_name")}
    totals = defaultdict(float)
    for order in Order.objects.only("items"):
        for item in order.items:
            group, _ = product_group.get(item.product_id, (None, None))
            if group:
                totals[group] += item.price * item.quantity
    return [{"group": g, "revenue": round(v, 2)} for g, v in sorted(totals.items(), key=lambda p: p[1], reverse=True)]


def sales_overview():
    orders = list(Order.objects.only("total"))
    total_orders = len(orders)
    revenue = sum(o.total for o in orders)
    aov = round(revenue / total_orders, 2) if total_orders else 0
    return {
        "total_sales": round(revenue, 2),
        "number_of_orders": total_orders,
        "average_order_value": aov,
        "best_selling_products": best_selling_products(5),
        "best_selling_categories": category_sales()[:5],
    }


def recommendation_analytics():
    query_counts = defaultdict(int)
    for log in SearchLog.objects.only("query"):
        if log.query:
            query_counts[log.query.strip().lower()] += 1
    most_searched = [
        {"query": q, "count": c}
        for q, c in sorted(query_counts.items(), key=lambda p: p[1], reverse=True)[:5]
    ]

    return {
        "most_searched": most_searched,
        "most_purchased": best_selling_products(5),
        "popular_categories": category_sales()[:5],
        # No click-tracking is wired up yet in this MVP, so this is illustrative
        # dummy data per the spec's "use dummy analytics data initially" note —
        # replace with a real computation once recommendation impressions/clicks
        # are logged per user.
        "recommendation_click_rate_percent": 32.4,
    }
