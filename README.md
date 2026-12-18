# SMART BAZAR — Full-Stack MVP

A working e-commerce MVP: React + Tailwind frontend, Django REST + MongoDB
(via mongoengine) backend, JWT auth, search, filters, cart, checkout, a
rule-based recommendation engine, an AI-style support chatbot, **and a full
admin dashboard** (auth, user/product/order management, sales analytics
charts, recommendation analytics).

**Scope of this build:** the entire shopper-facing flow (browse → search →
product detail → cart → checkout → order history → account) and the admin
side (login → dashboard → users → products → orders → sales → recommendation
analytics) are both complete and working end-to-end. See "Next steps" below
for what's intentionally left for a future pass.

---

## 1. Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB running locally (or a connection string to a hosted instance,
  e.g. MongoDB Atlas)

Install MongoDB locally (Ubuntu/Debian example):
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```
Or run it in Docker:
```bash
docker run -d -p 27017:27017 --name smartbazar-mongo mongo:7
```

## 2. Backend setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # edit values if needed
python manage.py seed_data      # populates ~120 products, categories, 55 dummy users
python manage.py runserver      # http://localhost:8000
```

Demo account details are kept locally in `USER_ADMIN_DETAILS.txt` and are not
shown on the storefront or included in Git. The seed command creates demo-only
accounts for local development.

Re-seed from scratch at any time with `python manage.py seed_data --flush`.
The seed also generates ~180 dummy orders spread over the last 12 months so
the sales/recommendation analytics pages have something to chart.

> **Note on dependencies:** `mongoengine==0.28.2` requires an older
> `pymongo` — newer pymongo releases removed an internal function it relies
> on. `requirements.txt` pins `pymongo==4.7.3` for this reason; if you bump
> mongoengine later, re-check this pin.

## 3. Frontend setup

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

The frontend expects the API at `http://localhost:8000/api` by default.
To point elsewhere, create `frontend/.env` with:
```
VITE_API_URL=http://localhost:8000/api
```

## 4. Testing the flow

1. Open http://localhost:5173
2. Search "laptop" in the header — autocomplete + results + "Recommended
   For You" should appear.
3. Register a new account, or log in with the demo account above.
4. Add a product to the cart, adjust quantity, save one for later.
5. Go to checkout, fill in an address, choose Cash on Delivery, place the
   order — you'll land on the order success page. Or try Credit/Debit Card
   with `4242 4242 4242 4242` (any future expiry, any CVV) for a live
   sandbox payment, then `4242 4242 4242 0002` to see the decline path.
6. Check Account → My Orders to see it listed.
7. Open the chat bubble bottom-right and try "track my order" or "return an
   item" to see the rule-based assistant respond.
8. Toggle dark mode from the header sun/moon icon.
9. Go to `http://localhost:5173/admin/login` and sign in with the local demo
   admin details — you'll land on the admin dashboard with live stats and a
   30-day revenue chart. Try Users (block/unblock/delete), Products (add/
   edit/delete — the storefront reflects changes immediately), Orders
   (change a status and watch it update), Sales (7d/30d/year charts +
   top products + category breakdown), and Recommendations (most searched/
   purchased, popular categories).

Admin auth is completely separate from the customer session (different
token storage, different login endpoint, `is_admin`-gated), so you can be
logged in as a shopper and an admin in the same browser without either
session clobbering the other.

## 5. REST API reference

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/auth/register/` | full_name, email, phone_number, address, password, confirm_password |
| POST | `/api/auth/login/` | email, password → `{user, tokens}` |
| POST | `/api/auth/refresh/` | refresh → `{tokens}` |
| GET/PATCH | `/api/auth/me/` | requires `Authorization: Bearer <access>` |
| POST | `/api/auth/change-password/` | current_password, new_password |
| POST | `/api/auth/forgot-password/` | `{email}` → generic message; logs reset link (dev: also in response) |
| POST | `/api/auth/reset-password/` | `{token, new_password}` |
| GET | `/api/products/` | q, category, group, brand, min_price, max_price, min_rating, min_discount, in_stock, sort, page, page_size |
| GET | `/api/products/autocomplete/?q=` | search-as-you-type suggestions |
| GET | `/api/products/:id/` | full product detail |
| GET | `/api/categories/` | category tree grouped by nav group |
| GET/POST | `/api/cart/` | requires auth |
| PUT/DELETE | `/api/cart/:product_id/` | quantity / saved_for_later toggle, remove |
| GET/POST | `/api/wishlist/` | requires auth |
| DELETE | `/api/wishlist/:product_id/` | |
| GET/POST | `/api/orders/` | GET lists; POST places order from cart |
| GET | `/api/orders/:id/` | |
| GET | `/api/recommendations/?search_query=\|product_id=\|category=` | see below |
| POST | `/api/chat/` | `{message}` → `{reply, quick_replies}` |
| POST | `/api/admin/login/` | `{username, password}` → tokens (must have `is_admin=True`) |
| GET | `/api/admin/dashboard/` | admin-only | stat cards |
| GET | `/api/admin/users/` | admin-only | `search, page, page_size` |
| PATCH/DELETE | `/api/admin/users/:id/` | admin-only | block/unblock (`is_active`), delete |
| GET/POST | `/api/admin/products/` | admin-only | list/create |
| PUT/DELETE | `/api/admin/products/:id/` | admin-only | update/delete |
| GET | `/api/admin/orders/` | admin-only | `status, page, page_size` |
| PATCH | `/api/admin/orders/:id/` | admin-only | `{status}` |
| GET | `/api/admin/sales/?range=7d\|30d\|year` | admin-only | series + best sellers + category breakdown |
| GET | `/api/admin/recommendations/` | admin-only | most searched/purchased, popular categories |
| POST | `/api/payments/initiate/` | ✅ | `{method, amount}` → `{payment_id}` |
| POST | `/api/payments/confirm/` | ✅ | `{payment_id, ...method fields}` → `{success, payment}` |

## 6. How the recommendation engine works

`backend/apps/recommendations/services.py` is a small, transparent
heuristic model — not a trained ML model — so it's cheap to run on dummy
data and easy to reason about:

- **`recommend_for_search(query)`** — scores products by text match against
  name/brand/tags/category, blended with a popularity/rating signal.
- **`recommend_similar(product_id)`** — same-category products ranked by
  popularity + discount size ("Similar Products" on a product page).
- **`recommend_by_category(category_slug)`** — top products in a category
  by popularity.
- **`recommend_for_user(user_id)`** — currently falls back to a
  popularity + rating blend, since no persisted browsing/purchase history
  is wired up yet in this MVP.
- **`best_deals(limit)`** — highest-discount in-stock products.

Every function returns the same `card_dict()` shape the frontend already
renders, so **swapping in a real model later means only touching this one
file** — no changes needed in views, serializers, or React.

To go further: log real (user_id, product_id, action) events (already
partially done via `SearchLog`), build a co-occurrence or embedding-based
similarity table offline, and have these functions query that table instead
of computing heuristics live.

## 7. How to replace the dummy chatbot with a real AI API

`backend/apps/chatbot/services.py` exposes one function, `get_reply(message)
-> {"reply": str, "quick_replies": list[str]}`. To wire up a real model
(e.g. the Anthropic API):

```python
import anthropic
client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

def get_reply(message: str) -> dict:
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=300,
        system="You are the SMART BAZAR shopping assistant...",
        messages=[{"role": "user", "content": message}],
    )
    return {"reply": response.content[0].text, "quick_replies": []}
```

Nothing in `views.py` or the React `AIChatbot` component needs to change —
they only know about the `{reply, quick_replies}` shape.

## 8. Security notes already in place

- Passwords are hashed with bcrypt, never stored or logged in plain text.
- JWT access tokens are short-lived (30 min default); refresh tokens are
  longer-lived (7 days) and rotated on use.
- No card details are collected or stored — payment is mocked.
- CORS is restricted to the frontend origin via `.env`.
- Unhandled exceptions never leak stack traces to the client (see
  `config/exceptions.py`).

## 9. How the admin dashboard works

Backend: a new `apps/admin_panel` app with its own analytics service
(`services.py` — dashboard stats, sales series, best sellers, category
breakdown, recommendation analytics, all computed in-process over
mongoengine querysets, which is fine at demo scale) plus CRUD views for
users/products/orders, all gated by an `IsAdminUser` permission that checks
`request.user.is_admin`.

Admin login is a separate endpoint (`/api/admin/login/`) that takes a
`username` (not email) and only succeeds for users with `is_admin=True`.

Frontend: `src/admin/` is a self-contained subtree — its own `AdminAuthContext`
(separate token keys from the customer session), its own Axios instance
(`adminApi.js`), its own layout (sidebar + topbar, no storefront chrome), and
its own pages. `App.jsx` splits at the top level: `/admin/*` renders
`AdminApp`, everything else renders the storefront. This keeps the two apps
from leaking into each other as either grows.

Sidebar items for Categories, Customers, Analytics, Support, and Settings
are shown but disabled — placeholders for a next pass, not broken links.

## 10. How payments work

File: `backend/apps/payments/gateway.py`, plus `apps/payments/{documents,views}.py`.

Cash on Delivery skips payment entirely — the order is created straight
away with status `Pending`. UPI / Credit-Debit Card / Net Banking all go
through a two-step sandbox flow that mirrors how a real gateway integration
is structured:

1. **Initiate** (`POST /api/payments/initiate/`) — opens a `Payment` record
   with status `pending` for the chosen method and amount.
2. **Confirm** (`POST /api/payments/confirm/`) — the frontend sends the
   method-specific details (card number/expiry/CVV, UPI ID, or bank), and
   `gateway.py` runs real validation: Luhn checksum on the card number,
   expiry-date and CVV format checks, UPI ID format checks. On success the
   payment gets a transaction ID; on failure it records a reason.

Only once a payment record shows `status: "success"` for the matching user,
method, and amount will `POST /api/orders/` accept it — checked server-side
in `apps/orders/views.py`, not just trusted from the frontend. A payment is
also marked `used` once consumed, so the same successful payment can't be
replayed into a second order.

**No real money moves anywhere in this flow.** To go live, replace the three
`charge_*` functions in `gateway.py` with real SDK calls (Razorpay, Stripe,
etc.), keeping the same return shape — nothing else in the app needs to
change. There are documented sandbox test values for exercising both paths:

- **Card:** `4242 4242 4242 4242` (any future expiry, any 3-digit CVV) →
  succeeds. `4242 4242 4242 0002` → simulates a decline.
- **UPI:** any `name@bank`-shaped ID succeeds; anything starting with
  `fail@` simulates a provider decline.
- **Net Banking:** any selected bank succeeds (no failure path modeled,
  since real net-banking failures happen on the bank's own redirect page,
  outside what a sandbox can meaningfully simulate).

## 11. Forgot Password / wishlist toggle (added after initial MVP)

- **Forgot Password** now works end-to-end: `/forgot-password` requests a
  reset link, `/api/auth/forgot-password/` issues a one-time, 30-minute
  `PasswordResetToken` and logs the reset link to the console (this MVP has
  no real email provider wired up — the response also includes the link
  directly when `DEBUG=True`, purely so you can test the flow without
  configuring email; that field won't appear with `DEBUG=False`).
  `/reset-password/:token` sets the new password and invalidates the token.
- **Wishlist heart** is now a real toggle with visible state (filled when
  saved) via a new `WishlistContext`, on both product cards and the product
  detail page. The Wishlist page itself has explicit **Remove** and **Move
  to Cart** buttons per item (move-to-cart adds to cart *and* removes from
  the wishlist, matching the original spec).

## 12. Next steps (not yet built)

- **Category management, customer-specific admin views, and the broader
  "Analytics" sidebar item** (as opposed to Sales/Recommendations, which
  are built) — shown as disabled placeholders in the sidebar today.
- **Returns/refunds** — described in the FAQ and chatbot replies, but there's
  no backend model or UI yet for actually filing a return or tracking a
  refund.
- **Country selector** in the header (location/city selector and geolocation
  are built; country is not).
- Admin topbar search and notification bell are decorative — no backend
  behind either yet.
- Persisted per-user browsing/purchase history feeding into
  `recommend_for_user`, and real click-tracking for recommendation
  impressions (the admin "Recommendation Click Rate" is illustrative dummy
  data per the spec's own allowance for dummy analytics — see the comment
  in `admin_panel/services.py`).
- Reverse-geocoding is currently done client-side via a public
  OpenStreetMap Nominatim call — fine for a demo, but you'll want your own
  geocoding backend/API key for production traffic.
- Real payment gateway integration — currently a sandboxed simulation with
  real validation (Luhn check, expiry, UPI format) and a documented
  success/decline test-value convention; see section 10. Swapping in a real
  processor means replacing three functions in `payments/gateway.py`.
- Real email delivery for password resets (currently console-logged only).
- Automated test suite (pytest for backend, component tests for frontend).
- The admin product form takes comma-separated text for images/colors/
  sizes/tags rather than a richer picker/uploader — fine for seeding data by
  hand, worth upgrading before real content editors use it.
