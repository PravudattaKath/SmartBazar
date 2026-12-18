"""
SMART BAZAR AI Assistant — v1 (rule-based intent matching).

To integrate a real AI API later (e.g. Claude), replace the body of
`get_reply()` with a call to your chosen provider, keeping the same
signature and return shape: {"reply": str, "quick_replies": list[str]}.
Everything upstream (views.py, the React AIChatbot component) is unaware
of how the reply was produced.
"""
import re
from apps.products.documents import Product

INTENTS = [
    (r"\btrack\b|\border status\b|\bwhere is my order\b", "order_status"),
    (r"\breturn\b|\brefund\b|\bexchange\b", "returns"),
    (r"\bpayment\b|\bcard\b|\bupi\b|\bfailed\b", "payment"),
    (r"\baccount\b|\bpassword\b|\blogin\b|\bsign in\b", "account"),
    (r"\bfind\b|\bsearch\b|\blooking for\b|\bshow me\b", "find_product"),
    (r"\bhuman\b|\bagent\b|\bsupport\b|\bcomplaint\b", "escalate"),
]

QUICK_REPLIES_DEFAULT = ["Find a product", "Track my order", "Return an item", "Payment problem", "Contact support"]


def _match_intent(message: str) -> str:
    text = message.lower()
    for pattern, intent in INTENTS:
        if re.search(pattern, text):
            return intent
    return "faq"


def get_reply(message: str) -> dict:
    intent = _match_intent(message)

    if intent == "order_status":
        return {
            "reply": "You can check real-time order status from My Orders in your account. "
                      "Orders move through Pending → Confirmed → Shipped → Out for Delivery → Delivered. "
                      "Do you have an order ID you'd like me to look up?",
            "quick_replies": ["Open My Orders", "Contact support"],
        }

    if intent == "returns":
        return {
            "reply": "Most items can be returned within 7 days of delivery from My Orders \u2192 select the order \u2192 "
                      "Request Return. Refunds are processed to your original payment method within 5-7 business days.",
            "quick_replies": ["Start a return", "Refund status", "Contact support"],
        }

    if intent == "payment":
        return {
            "reply": "Sorry about the trouble. If a payment failed but was deducted, it's usually auto-refunded "
                      "within 3-5 business days. You can also switch to Cash on Delivery at checkout.",
            "quick_replies": ["Retry payment", "Use Cash on Delivery", "Contact support"],
        }

    if intent == "account":
        return {
            "reply": "For account issues I can help with password resets, updating your profile, or address changes "
                      "from Account \u2192 Settings. What would you like to do?",
            "quick_replies": ["Reset password", "Update address", "Contact support"],
        }

    if intent == "find_product":
        keyword = re.sub(r"find|search|looking for|show me|for", "", message, flags=re.I).strip()
        matches = []
        if keyword:
            matches = list(Product.objects(name__icontains=keyword, stock__gt=0).limit(4))
        if matches:
            names = ", ".join(p.name for p in matches)
            return {"reply": f"Here's what I found for '{keyword}': {names}.",
                    "quick_replies": ["See more results", "Filter by price", "Contact support"]}
        return {
            "reply": "Tell me what you're looking for — a product name, brand, or category — "
                      "and I'll pull up matching results.",
            "quick_replies": ["Laptops", "Sarees", "Headphones"],
        }

    if intent == "escalate":
        return {
            "reply": "I'll connect you with our support team. You can reach them at support@smartbazar.example "
                      "or from the Support page, and someone will follow up shortly.",
            "quick_replies": ["Open Support page"],
        }

    return {
        "reply": "I can help with finding products, order tracking, returns, payments, or account issues. "
                  "What do you need help with?",
        "quick_replies": QUICK_REPLIES_DEFAULT,
    }
