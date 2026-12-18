"""
Static category tree used to seed the DB and to power the mega-menu.
group -> top-level nav group; each entry becomes a Category document.
"""

CATEGORY_TREE = {
    "fashion-men": {
        "label": "Men's Fashion",
        "items": ["Shirts", "T-Shirts", "Jeans", "Pants", "Half Pants", "Jackets",
                  "Shoes", "Watches", "Wallets", "Belts", "Bags", "Accessories"],
    },
    "fashion-women": {
        "label": "Women's Fashion",
        "items": ["Sarees", "Dresses", "Kurtis", "T-Shirts", "Tops", "Jeans",
                  "Makeup", "Skincare", "Shoes", "Handbags", "Watches", "Jewelry", "Accessories"],
    },
    "kids": {
        "label": "Kids",
        "items": ["Boys Clothing", "Girls Clothing", "T-Shirts", "Dresses", "Pants",
                  "Shoes", "Toys", "School Bags", "Baby Products", "Accessories"],
    },
    "electronics": {
        "label": "Electronics",
        "items": ["Mobiles", "Smartphones", "Laptops", "Computers", "Monitors", "Tablets",
                  "TVs", "Refrigerators", "Washing Machines", "Air Conditioners", "Headphones",
                  "Earbuds", "Speakers", "Cameras", "Smart Watches", "Computer Accessories",
                  "Mobile Accessories"],
    },
    "home": {
        "label": "Home",
        "items": ["Kitchen Tools", "Storage Boxes", "Water Bottles", "Cookware", "Cleaning Products",
                  "Bedsheets", "Pillows", "Curtains", "Lamps", "Home Decor", "Furniture",
                  "Bathroom Accessories", "Small Appliances", "Organizers", "Gardening Products"],
    },
    "books": {
        "label": "Books",
        "items": ["Fiction", "Non-Fiction", "Programming", "Technology", "Business",
                  "Education", "Competitive Exams", "Self Help", "Children's Books", "Novels"],
    },
    "games": {
        "label": "Games",
        "items": ["Video Games", "Board Games", "PC Games", "Console Games",
                  "Kids Games", "Puzzle Games", "Educational Games", "Gaming Accessories"],
    },
}


def slugify(text: str) -> str:
    return text.lower().replace("'", "").replace(" & ", "-").replace(" ", "-")
