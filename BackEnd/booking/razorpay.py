"""
Mock Razorpay
  1. ticket book           -> create_order()
  2. a receipt + stamp     -> pay()
  3. a check of the stamp  -> verify()
"""
import hashlib  # cryptographic hash (A fun takes inputs as bytes turn into fixed-size string)
import secrets  # generate strong random numbers, tokens, passwords | unpredictable

# Secret known only to the (Razorpay) and our server
SECRET_KEY = "mock_razorpay_secret" 


def create_order():
    return "order_" + secrets.token_hex(6) # calls 6 random bytes (12 hex chars)


def make_signature(order_id, payment_id):
    text = order_id + "|" + payment_id + "|" + SECRET_KEY
    return hashlib.sha256(text.encode()).hexdigest()


def pay(order_id, success=True):
    payment_id = "pay_" + secrets.token_hex(6)  # calls 6 random bytes (12 hex chars)
    signature = make_signature(order_id, payment_id)

    if not success:
        signature = "fake_" + signature   # simulate a failed / tampered payment

    return payment_id, signature


def verify(order_id, payment_id, signature):
    return make_signature(order_id, payment_id) == signature