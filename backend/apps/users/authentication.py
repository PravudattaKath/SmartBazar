import jwt
from rest_framework import authentication, exceptions
from .documents import User
from .tokens import decode_token


class JWTAuthentication(authentication.BaseAuthentication):
    """
    Expects: Authorization: Bearer <access_token>
    Populates request.user with a mongoengine User (or AnonymousUser-like None if no header).
    """

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None

        token = auth_header.split(" ", 1)[1].strip()
        try:
            payload = decode_token(token)
        except jwt.ExpiredSignatureError:
            raise exceptions.AuthenticationFailed("Session expired. Please log in again.")
        except jwt.InvalidTokenError:
            raise exceptions.AuthenticationFailed("Invalid authentication token.")

        if payload.get("type") != "access":
            raise exceptions.AuthenticationFailed("Invalid token type.")

        try:
            user = User.objects.get(id=payload["user_id"], is_active=True)
        except (User.DoesNotExist, Exception):
            raise exceptions.AuthenticationFailed("User not found.")

        return (user, token)
