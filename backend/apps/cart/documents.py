import mongoengine as me


class CartItem(me.EmbeddedDocument):
    product_id = me.StringField(required=True)
    quantity = me.IntField(required=True, min_value=1, default=1)
    saved_for_later = me.BooleanField(default=False)


class Cart(me.Document):
    user_id = me.StringField(required=True, unique=True)
    items = me.EmbeddedDocumentListField(CartItem)

    meta = {"collection": "carts"}
