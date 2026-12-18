import datetime
import mongoengine as me

ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"]
PAYMENT_METHODS = ["Cash on Delivery", "UPI", "Credit/Debit Card", "Net Banking"]


class OrderItem(me.EmbeddedDocument):
    product_id = me.StringField(required=True)
    name = me.StringField(required=True)
    image = me.StringField()
    price = me.FloatField(required=True)
    quantity = me.IntField(required=True)


class Order(me.Document):
    user_id = me.StringField(required=True)
    items = me.EmbeddedDocumentListField(OrderItem)
    delivery_address = me.DictField()  # {full_name, phone, line1, city, state, pincode}
    payment_method = me.StringField(choices=PAYMENT_METHODS, required=True)
    subtotal = me.FloatField(required=True)
    discount = me.FloatField(default=0)
    delivery_charge = me.FloatField(default=0)
    total = me.FloatField(required=True)
    status = me.StringField(choices=ORDER_STATUSES, default="Pending")
    payment_reference = me.DictField(null=True)  # {transaction_id, details} for online payments
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

    meta = {"collection": "orders", "indexes": ["user_id", "status"]}

    def public_dict(self):
        return {
            "id": str(self.id),
            "items": [
                {"product_id": i.product_id, "name": i.name, "image": i.image,
                 "price": i.price, "quantity": i.quantity}
                for i in self.items
            ],
            "delivery_address": self.delivery_address,
            "payment_method": self.payment_method,
            "subtotal": self.subtotal,
            "discount": self.discount,
            "delivery_charge": self.delivery_charge,
            "total": self.total,
            "status": self.status,
            "payment_reference": self.payment_reference,
            "created_at": self.created_at.isoformat(),
        }
