import os
from pathlib import Path
from dotenv import load_dotenv
import mongoengine

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
DEBUG = os.getenv("DEBUG", "True").lower() in ("true", "1", "yes")
ALLOWED_HOSTS = [host.strip() for host in os.getenv("ALLOWED_HOSTS", "*").split(",") if host.strip()]

JWT_SECRET = os.getenv("JWT_SECRET", "dev-jwt-secret")
JWT_ACCESS_TTL_MINUTES = int(os.getenv("JWT_ACCESS_TTL_MINUTES", "30"))
JWT_REFRESH_TTL_DAYS = int(os.getenv("JWT_REFRESH_TTL_DAYS", "7"))

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "apps.users",
    "apps.products",
    "apps.cart",
    "apps.orders",
    "apps.wishlist",
    "apps.payments",
    "apps.recommendations",
    "apps.chatbot",
    "apps.admin_panel",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [], "APP_DIRS": True, "OPTIONS": {"context_processors": []},
}]

# We use MongoDB via mongoengine exclusively. A tiny local sqlite db is kept
# only because Django's core still expects a default DB alias to exist.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "django_core.sqlite3",
    }
}

MONGODB_NAME = os.getenv("MONGODB_NAME", "smartbazar")
MONGODB_HOST = os.getenv("MONGODB_HOST", "mongodb://localhost:27017/smartbazar")


def connect_mongodb():
    """Connect to MongoDB and fail fast if a production database is unavailable."""
    candidates = [MONGODB_HOST]
    local_fallback = "mongodb://localhost:27017/smartbazar"
    if DEBUG and MONGODB_HOST != local_fallback:
        candidates.append(local_fallback)

    for host in candidates:
        try:
            mongoengine.connect(db=MONGODB_NAME, host=host, serverSelectionTimeoutMS=5000)
            mongoengine.get_db().command("ping")
            return
        except Exception:
            continue

    if not DEBUG:
        raise RuntimeError("MongoDB is unavailable. Set MONGODB_HOST to a reachable production database.")
    print("Warning: MongoDB is unavailable. Continuing without a live database connection.")


connect_mongodb()

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "apps.users.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    "EXCEPTION_HANDLER": "config.exceptions.api_exception_handler",
    "UNAUTHENTICATED_USER": None,
}

CORS_ALLOWED_ORIGINS = [origin.strip() for origin in os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173").split(",") if origin.strip()]
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

STATIC_URL = "static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
