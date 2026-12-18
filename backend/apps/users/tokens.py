import datetime
import jwt
from django.conf import settings


def _make_token(user_id: str, token_type: str, ttl: datetime.timedelta) -> str:
    now = datetime.datetime.utcnow()
    payload = {
        "user_id": user_id,
        "type": token_type,
        "iat": now,
        "exp": now + ttl,
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


def make_access_token(user_id: str) -> str:
    return _make_token(user_id, "access", datetime.timedelta(minutes=settings.JWT_ACCESS_TTL_MINUTES))


def make_refresh_token(user_id: str) -> str:
    return _make_token(user_id, "refresh", datetime.timedelta(days=settings.JWT_REFRESH_TTL_DAYS))


def decode_token(token: str) -> dict:
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])


def make_token_pair(user_id: str) -> dict:
    return {
        "access": make_access_token(user_id),
        "refresh": make_refresh_token(user_id),
    }
