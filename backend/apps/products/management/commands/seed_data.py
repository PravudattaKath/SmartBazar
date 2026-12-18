import random
import datetime
import secrets
import re
from pathlib import Path
from django.core.management.base import BaseCommand

from apps.products.documents import Category, Product
from apps.products.category_data import CATEGORY_TREE, slugify
from apps.users.documents import User
from apps.orders.documents import Order, OrderItem, PAYMENT_METHODS, ORDER_STATUSES

BRANDS_BY_GROUP = {
    "electronics": ["SmartPro", "Voltek", "Zenko", "Nimbus", "Orbix"],
    "fashion-men": ["UrbanThread", "Denimo", "Fitwell", "Northline"],
    "fashion-women": ["Aarohi", "Vivante", "Lumen", "Petalcraft"],
    "kids": ["LittleSprout", "Playpal", "TinyTots"],
    "home": ["HomeCraft", "NestWell", "Cozora"],
    "books": ["PageTurn Press", "Inkwell Publishing", "BrightMind Books"],
    "games": ["PlayCore", "PixelForge", "BoardHaus"],
}

ADJECTIVES = ["Pro", "Max", "Plus", "Lite", "Ultra", "Prime", "Classic", "Edge", "X", "Air"]

# Stable image CDN URLs; the prior loremflickr URLs were failing in browsers.
CATEGORY_IMAGE_IDS = {
    "electronics": "1567898861312-33d7768f462e",
    "fashion-men": "1521572163474-6864f9cf17ab",
    "fashion-women": "1595777457583-95e059d581b8",
    "kids": "1503919005314-30d93d07d823",
    "home": "1715690998971-0ff6ac91e8aa",
    "books": "1585521549926-ca6526bda09e",
    "games": "1643489069237-3548135218c8",
}


def product_image_url(group, name=None):
    if name:
        image_dir = Path(__file__).resolve().parents[5] / "frontend" / "public" / "images" / "products"
        stem = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
        matches = [path for path in image_dir.glob(f"{stem}.*") if path.suffix.lower() != ".svg"]
        if matches:
            return f"/images/products/{matches[0].name}"
    photo_id = CATEGORY_IMAGE_IDS.get(group, CATEGORY_IMAGE_IDS["home"])
    return f"https://images.unsplash.com/photo-{photo_id}?auto=format&fit=crop&w=600&q=80"


class Command(BaseCommand):
    help = "Seed MongoDB with dummy categories, products, and users for SMART BAZAR."

    def add_arguments(self, parser):
        parser.add_argument("--flush", action="store_true", help="Delete existing data before seeding.")

    def handle(self, *args, **options):
        if options["flush"]:
            Product.drop_collection()
            Category.drop_collection()
            User.drop_collection()
            Order.drop_collection()
            self.stdout.write(self.style.WARNING("Cleared existing products, categories, users, orders."))

        self._seed_categories()
        self._seed_products()
        self._seed_users()
        self._seed_orders()
        self.stdout.write(self.style.SUCCESS("Seed complete."))

    def _seed_categories(self):
        count = 0
        for group, meta in CATEGORY_TREE.items():
            for item in meta["items"]:
                slug = f"{group}-{slugify(item)}"
                if not Category.objects(slug=slug).first():
                    Category(name=item, slug=slug, group=group).save()
                    count += 1
        self.stdout.write(f"Seeded {count} categories.")

    def _seed_products(self):
        self._seed_curated_products()

    def _seed_curated_products(self):
        """Add a complete, repeatable product entry for every catalog subcategory."""
        # Replace demo placeholders with each product's own local photo when available.
        for existing in Product.objects():
            if any(any(host in image for host in ("picsum.photos", "loremflickr.com", "images.unsplash.com")) for image in existing.images):
                existing.update(set__images=[product_image_url(existing.group, existing.name)])

        copy = {
            "electronics": "A dependable everyday device with useful features for home, work, and entertainment.",
            "fashion-men": "A versatile wardrobe essential designed for comfortable everyday wear.",
            "fashion-women": "A thoughtfully styled essential designed for comfort and versatile occasions.",
            "kids": "A cheerful, practical pick made with everyday comfort and family use in mind.",
            "home": "A practical home essential designed to make everyday routines simpler.",
            "books": "An engaging addition to your reading shelf, selected for curious readers and learners.",
            "games": "A fun pick for game nights, creative play, and hours of entertainment.",
        }
        specs = {
            "electronics": {"Warranty": "1 year manufacturer warranty", "Connectivity": "Varies by model", "In the box": "Product and user guide"},
            "fashion-men": {"Material": "Comfort-fit blended fabric", "Care": "Machine wash cold", "Fit": "Regular fit"},
            "fashion-women": {"Material": "Soft, comfortable blended fabric", "Care": "Gentle wash; dry in shade", "Fit": "Regular fit"},
            "kids": {"Material": "Soft, child-friendly materials", "Care": "Follow the product label", "Age group": "See product label"},
            "home": {"Material": "Durable everyday-use materials", "Care": "Follow included care instructions", "Use": "Everyday home use"},
            "books": {"Format": "Paperback", "Language": "English", "Publisher": "SMART BAZAR Reading Collection"},
            "games": {"Players": "2 or more (game dependent)", "Age group": "See product packaging", "In the box": "Game components and instructions"},
        }
        base_mrp = {"electronics": 1799, "fashion-men": 499, "fashion-women": 599,
                    "kids": 399, "home": 299, "books": 249, "games": 499}
        adjectives = ["Pro", "Max", "Plus", "Lite", "Ultra", "Prime", "Classic", "Edge", "X", "Air"]
        added = 0
        for group, meta in CATEGORY_TREE.items():
            brands = BRANDS_BY_GROUP.get(group, ["Generic"])
            for index, item in enumerate(meta["items"], start=1):
                brand = brands[(index - 1) % len(brands)]
                model = f"{adjectives[(index - 1) % len(adjectives)]}-{100 + index}"
                name = f"{brand} {item} {model}"
                if Product.objects(name=name).first():
                    continue
                discount = [10, 15, 20, 25, 30, 35][(index - 1) % 6]
                mrp = round(base_mrp[group] * (1 + ((index * 37) % 18) / 10), 2)
                description = f"{name} by {brand} is a {item.lower()} essential. {copy[group]} See the specifications for product details."
                Product(
                    name=name, brand=brand, category_slug=f"{group}-{slugify(item)}",
                    category_name=item, group=group, description=description,
                    specifications={"Brand": brand, "Category": item, "Model": model, **specs[group]},
                    price=mrp, discount_percent=discount, rating=round(4.0 + (index % 9) / 10, 1),
                    review_count=38 + index * 47, stock=8 + (index * 11) % 90,
                    images=[product_image_url(group, name)],
                    colors=["Black", "Blue"] if group == "electronics" else ["Navy", "Grey"],
                    sizes=["S", "M", "L", "XL"] if group in ("fashion-men", "fashion-women", "kids") else [],
                    tags=[item.lower(), brand.lower(), group, name.lower(), "offer"],
                    popularity_score=round((38 + index * 47) * 4.2 / 100, 2), is_deal=True,
                ).save()
                added += 1
        self.stdout.write(f"Added {added} complete category products ({Product.objects.count()} total).")

    def _seed_users(self):
        if User.objects.count() > 0:
            self.stdout.write("Users already exist, skipping user seed.")
            return
        account_lines = [
            "SMART BAZAR LOCAL DEMO ACCOUNTS",
            "Development seed accounts only. Do not use on a live site.",
            "",
        ]
        for i in range(1, 55):
            email = f"user{i}@smartbazar.example"
            password = secrets.token_urlsafe(18)
            phone = f"98765{i:05d}"
            address = f"{i} MG Road, Bengaluru, KA"
            u = User(
                full_name=f"Demo User {i}",
                email=email,
                phone_number=phone,
                address=address,
            )
            u.set_password(password)
            u.save()
            account_lines.append(f"Demo User {i} | {email} | {password} | {phone} | {address}")

        demo = User(full_name="Demo Shopper", email="demo@smartbazar.example",
                     phone_number="9876500000", address="12 Bazaar Street, Hyderabad, TG")
        demo_password = secrets.token_urlsafe(18)
        demo.set_password(demo_password)
        demo.save()
        account_lines.extend(["", "DEMO SHOPPER", f"Email: {demo.email}", f"Password: {demo_password}",
                              f"Phone: {demo.phone_number}", f"Address: {demo.address}"])

        admin = User(full_name="Store Admin", email="admin@smartbazar.example", username="Admin1",
                     phone_number="9000000000", address="SMART BAZAR HQ", is_admin=True)
        admin_password = secrets.token_urlsafe(24)
        admin.set_password(admin_password)
        admin.save()
        account_lines.extend(["", "DEMO ADMIN", f"Username: {admin.username}", f"Email: {admin.email}",
                              f"Password: {admin_password}", f"Phone: {admin.phone_number}",
                              f"Address: {admin.address}"])

        credentials_path = Path(__file__).resolve().parents[5] / "USER_ADMIN_DETAILS.txt"
        credentials_path.write_text("\n".join(account_lines) + "\n", encoding="utf-8")
        self.stdout.write("Seeded 55 demo shoppers and 1 demo admin.")
        self.stdout.write("Private demo login details were written to USER_ADMIN_DETAILS.txt.")

    def _seed_orders(self):
        if Order.objects.count() > 0:
            self.stdout.write("Orders already exist, skipping order seed (use --flush to reseed).")
            return

        users = list(User.objects(is_admin=False))
        products = list(Product.objects())
        if not users or not products:
            self.stdout.write(self.style.WARNING("No users/products to build orders from — seed those first."))
            return

        created = 0
        for _ in range(180):
            user = random.choice(users)
            chosen = random.sample(products, k=random.randint(1, 4))
            order_items, subtotal = [], 0.0
            for p in chosen:
                qty = random.randint(1, 2)
                order_items.append(OrderItem(
                    product_id=str(p.id), name=p.name,
                    image=p.images[0] if p.images else None,
                    price=p.final_price, quantity=qty,
                ))
                subtotal += p.final_price * qty

            delivery = 0.0 if subtotal >= 999 else 49.0
            total = round(subtotal + delivery, 2)
            days_ago = random.randint(0, 364)
            created_at = datetime.datetime.utcnow() - datetime.timedelta(
                days=days_ago, hours=random.randint(0, 23), minutes=random.randint(0, 59)
            )
            status = random.choices(ORDER_STATUSES, weights=[10, 15, 15, 10, 45, 5])[0]

            order = Order(
                user_id=str(user.id),
                items=order_items,
                delivery_address={
                    "full_name": user.full_name, "phone": user.phone_number or "9999999999",
                    "line1": user.address or "N/A", "city": "Hyderabad", "state": "TG", "pincode": "500001",
                },
                payment_method=random.choice(PAYMENT_METHODS),
                subtotal=round(subtotal, 2),
                discount=0,
                delivery_charge=delivery,
                total=total,
                status=status,
            )
            order.save()
            Order.objects(id=order.id).update(set__created_at=created_at)
            created += 1

        self.stdout.write(f"Seeded {created} dummy orders spread over the last 12 months.")
