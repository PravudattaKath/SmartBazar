import mongoengine as me


class Wishlist(me.Document):
    user_id = me.StringField(required=True, unique=True)
    product_ids = me.ListField(me.StringField())

    meta = {"collection": "wishlists"}
