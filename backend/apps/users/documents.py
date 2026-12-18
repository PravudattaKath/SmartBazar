import datetime
import secrets
import bcrypt
import mongoengine as me


class User(me.Document):
    full_name = me.StringField(required=True, max_length=120)
    email = me.EmailField(required=True, unique=True)
    username = me.StringField(max_length=50, unique=True, sparse=True)  # admins log in with this
    phone_number = me.StringField(max_length=20)
    address = me.StringField(max_length=255)
    password_hash = me.StringField(required=True)
    is_active = me.BooleanField(default=True)
    is_admin = me.BooleanField(default=False)
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

    # Unique fields create their own indexes.  Keeping username sparse permits
    # regular shopper documents to omit it while reserving it for admins.
    meta = {"collection": "users"}

    def set_password(self, raw_password: str):
        self.password_hash = bcrypt.hashpw(raw_password.encode(), bcrypt.gensalt()).decode()

    def check_password(self, raw_password: str) -> bool:
        return bcrypt.checkpw(raw_password.encode(), self.password_hash.encode())

    def public_dict(self):
        return {
            "id": str(self.id),
            "full_name": self.full_name,
            "email": self.email,
            "username": self.username,
            "phone_number": self.phone_number,
            "address": self.address,
            "is_admin": self.is_admin,
            "is_active": self.is_active,
        }


def _generate_reset_token() -> str:
    return secrets.token_urlsafe(32)


class PasswordResetToken(me.Document):
    """
    One-time token for the forgot-password flow. In this MVP, "sending the
    email" means logging the reset link to the console (see views.py) —
    swap that for a real email provider (SES, SendGrid, etc.) to go live;
    everything else in the flow (token generation, expiry, one-time use)
    already works the way a production version would.
    """
    user_id = me.StringField(required=True)
    token = me.StringField(required=True, unique=True, default=_generate_reset_token)
    used = me.BooleanField(default=False)
    expires_at = me.DateTimeField(required=True)
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

    meta = {"collection": "password_reset_tokens", "indexes": ["token", "user_id"]}

    def is_valid(self) -> bool:
        return not self.used and self.expires_at > datetime.datetime.utcnow()
