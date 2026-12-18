import jwt
import datetime
import logging
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .documents import User, PasswordResetToken
from .serializers import (
    RegisterSerializer, LoginSerializer, ProfileUpdateSerializer, ChangePasswordSerializer,
    ForgotPasswordSerializer, ResetPasswordSerializer,
)
from .tokens import make_token_pair, decode_token
from .permissions import IsAuthenticated

logger = logging.getLogger(__name__)
RESET_TOKEN_TTL_MINUTES = 30


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = User(
            full_name=data["full_name"],
            email=data["email"],
            phone_number=data.get("phone_number", ""),
            address=data.get("address", ""),
        )
        user.set_password(data["password"])
        user.save()

        tokens = make_token_pair(str(user.id))
        return Response(
            {"success": True, "user": user.public_dict(), "tokens": tokens},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower()
        password = serializer.validated_data["password"]

        user = User.objects(email=email).first()
        if not user or not user.check_password(password):
            return Response(
                {"success": False, "message": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        if not user.is_active:
            return Response(
                {"success": False, "message": "This account has been disabled."},
                status=status.HTTP_403_FORBIDDEN,
            )

        tokens = make_token_pair(str(user.id))
        return Response({"success": True, "user": user.public_dict(), "tokens": tokens})


class RefreshView(APIView):
    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response({"success": False, "message": "Refresh token is required."}, status=400)
        try:
            payload = decode_token(refresh_token)
        except jwt.ExpiredSignatureError:
            return Response({"success": False, "message": "Refresh token expired. Please log in again."}, status=401)
        except jwt.InvalidTokenError:
            return Response({"success": False, "message": "Invalid refresh token."}, status=401)

        if payload.get("type") != "refresh":
            return Response({"success": False, "message": "Invalid token type."}, status=401)

        tokens = make_token_pair(payload["user_id"])
        return Response({"success": True, "tokens": tokens})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"success": True, "user": request.user.public_dict()})

    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        for field, value in serializer.validated_data.items():
            setattr(request.user, field, value)
        request.user.save()
        return Response({"success": True, "user": request.user.public_dict()})


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["current_password"]):
            return Response({"success": False, "message": "Current password is incorrect."}, status=400)
        user.set_password(serializer.validated_data["new_password"])
        user.save()
        return Response({"success": True, "message": "Password updated successfully."})


class ForgotPasswordView(APIView):
    """
    POST /api/auth/forgot-password/  { email }

    Always returns the same generic success message, whether or not the
    email is registered — this avoids leaking which emails have accounts.
    "Sending the email" is simulated by logging the reset link to the
    console; swap in a real email provider here to go live. In DEBUG mode
    only, the link is also returned in the response body so the flow can be
    tested end-to-end without an email server.
    """

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower()

        generic_response = {
            "success": True,
            "message": "If an account exists for that email, we've sent password reset instructions.",
        }

        user = User.objects(email=email).first()
        if not user:
            return Response(generic_response)

        PasswordResetToken.objects(user_id=str(user.id), used=False).update(set__used=True)
        reset_token = PasswordResetToken(
            user_id=str(user.id),
            expires_at=datetime.datetime.utcnow() + datetime.timedelta(minutes=RESET_TOKEN_TTL_MINUTES),
        ).save()

        reset_url = f"{settings.FRONTEND_URL}/reset-password/{reset_token.token}"
        logger.info("SMART BAZAR password reset link for %s: %s", email, reset_url)

        if settings.DEBUG:
            generic_response["dev_reset_url"] = reset_url
            generic_response["dev_note"] = "Shown only because DEBUG=True — no email server is configured in this MVP."

        return Response(generic_response)


class ResetPasswordView(APIView):
    """POST /api/auth/reset-password/  { token, new_password }"""

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        reset_token = PasswordResetToken.objects(token=data["token"]).first()
        if not reset_token or not reset_token.is_valid():
            return Response(
                {"success": False, "message": "This reset link is invalid or has expired. Please request a new one."},
                status=400,
            )

        try:
            user = User.objects.get(id=reset_token.user_id)
        except Exception:
            return Response({"success": False, "message": "This reset link is no longer valid."}, status=400)

        user.set_password(data["new_password"])
        user.save()
        reset_token.used = True
        reset_token.save()

        return Response({"success": True, "message": "Your password has been reset. You can now log in."})
