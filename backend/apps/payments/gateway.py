"""
SMART BAZAR payment gateway — v1 (sandbox simulation).

There is no money movement here — this simulates a real gateway (Razorpay,
Stripe, etc.) closely enough to build and test a complete checkout flow
against: real validation (Luhn check, expiry, CVV, UPI ID format), a
transaction id on success, and a documented test-card convention for
exercising the failure path on purpose, the same way real sandboxes do.

To go live, replace the three `charge_*` functions with real SDK calls,
keeping the same input/return shape:
    {"status": "success", "transaction_id": str, "details": dict}
    {"status": "failed", "failure_reason": str}
Nothing upstream (views.py, the order flow, the frontend) needs to change.

Example swap (Razorpay, illustrative):
    import razorpay
    client = razorpay.Client(auth=(KEY_ID, KEY_SECRET))
    payment = client.payment.capture(payment_id, amount)
    return {"status": "success", "transaction_id": payment["id"], "details": {...}}
"""
import random
import re
import string
import datetime


def _transaction_id() -> str:
    return "TXN" + "".join(random.choices(string.digits, k=10))


def _luhn_valid(card_number: str) -> bool:
    digits = [int(d) for d in card_number]
    checksum = 0
    parity = len(digits) % 2
    for i, d in enumerate(digits):
        if i % 2 == parity:
            d *= 2
            if d > 9:
                d -= 9
        checksum += d
    return checksum % 10 == 0


def charge_card(amount: float, card_number: str, expiry: str, cvv: str, name_on_card: str) -> dict:
    card_number = re.sub(r"\s+", "", card_number or "")

    if not card_number.isdigit() or len(card_number) not in (15, 16) or not _luhn_valid(card_number):
        return {"status": "failed", "failure_reason": "The card number entered is invalid."}

    if not re.match(r"^(0[1-9]|1[0-2])/\d{2}$", (expiry or "").strip()):
        return {"status": "failed", "failure_reason": "Enter the expiry date as MM/YY."}
    month, year = expiry.strip().split("/")
    expiry_month_start = datetime.datetime(2000 + int(year), int(month), 1)
    this_month_start = datetime.datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    if expiry_month_start < this_month_start:
        return {"status": "failed", "failure_reason": "This card has expired."}

    if not re.match(r"^\d{3,4}$", (cvv or "").strip()):
        return {"status": "failed", "failure_reason": "Enter a valid CVV."}

    if not (name_on_card or "").strip():
        return {"status": "failed", "failure_reason": "Enter the name on the card."}

    # Sandbox test-card convention (mirrors Stripe/Razorpay test cards): a
    # card ending in 0002 always declines, so the failure path can be tested
    # end-to-end without a real gateway. Everything else that passes
    # validation above is treated as an approved test transaction.
    if card_number.endswith("0002"):
        return {"status": "failed", "failure_reason": "Card declined by the issuing bank."}

    return {
        "status": "success",
        "transaction_id": _transaction_id(),
        "details": {"card_last4": card_number[-4:], "name_on_card": name_on_card.strip()},
    }


def charge_upi(amount: float, upi_id: str) -> dict:
    upi_id = (upi_id or "").strip()
    if not re.match(r"^[\w.\-]{2,}@[a-zA-Z]{2,}$", upi_id):
        return {"status": "failed", "failure_reason": "Enter a valid UPI ID (e.g. name@bank)."}

    # Sandbox test convention: any UPI id starting with fail@ simulates a
    # provider-side decline, for testing the failure path deliberately.
    if upi_id.lower().startswith("fail@"):
        return {"status": "failed", "failure_reason": "Payment declined by your UPI provider."}

    return {"status": "success", "transaction_id": _transaction_id(), "details": {"upi_id": upi_id}}


def charge_netbanking(amount: float, bank: str) -> dict:
    bank = (bank or "").strip()
    if not bank:
        return {"status": "failed", "failure_reason": "Select a bank to continue."}
    return {"status": "success", "transaction_id": _transaction_id(), "details": {"bank": bank}}
