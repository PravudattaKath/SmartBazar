import datetime
import mongoengine as me

ONLINE_PAYMENT_METHODS = ["UPI", "Credit/Debit Card", "Net Banking"]


class Payment(me.Document):
    user_id = me.StringField(required=True)
    method = me.StringField(required=True, choices=ONLINE_PAYMENT_METHODS)
    amount = me.FloatField(required=True)
    status = me.StringField(choices=["pending", "success", "failed"], default="pending")
    transaction_id = me.StringField(null=True)
    details = me.DictField()  # non-sensitive only: masked card last4, upi id, bank name
    failure_reason = me.StringField(null=True)
    used = me.BooleanField(default=False)  # flips true once consumed by an order, blocks replay
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

    meta = {"collection": "payments", "indexes": ["user_id"]}

    def public_dict(self):
        return {
            "id": str(self.id),
            "method": self.method,
            "amount": self.amount,
            "status": self.status,
            "transaction_id": self.transaction_id,
            "details": self.details,
            "failure_reason": self.failure_reason,
        }
