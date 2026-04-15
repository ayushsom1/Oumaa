import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from app.api.deps import get_current_user  # require_mfa disabled
from app.core.config import settings
from app.services.subscription_service import subscription_service

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])
webhook_router = APIRouter(tags=["webhooks"])

if settings.STRIPE_SECRET_KEY:
    stripe.api_key = settings.STRIPE_SECRET_KEY


def _require_stripe():
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Stripe is not configured")


@router.get("/plans")
async def list_plans(currency: str = "USD"):
    return subscription_service.get_plans(currency=currency.upper())


@router.get("/status/{room_type}")
async def subscription_status(room_type: str, user: dict = Depends(get_current_user)):
    return subscription_service.get_user_subscription_status(user["id"], room_type)


@router.get("/my-subscriptions")
async def my_subscriptions(user: dict = Depends(get_current_user)):
    """Returns list of room types the user is subscribed to."""
    return subscription_service.get_user_subscribed_room_types(user["id"])


class CheckoutRequest(BaseModel):
    plan_id: str
    price_id: str


@router.post("/checkout")
async def create_checkout(
    body: CheckoutRequest, user: dict = Depends(get_current_user)
):
    _require_stripe()
    try:
        session = stripe.checkout.Session.create(
            mode="subscription",
            payment_method_types=["card"],
            line_items=[{"price": body.price_id, "quantity": 1}],
            success_url=f"{settings.frontend_origin}/subscriptions?success=true",
            cancel_url=f"{settings.frontend_origin}/subscriptions?cancelled=true",
            metadata={"user_id": user["id"], "plan_id": body.plan_id},
        )
        return {"checkout_url": session.url}
    except stripe.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@webhook_router.post("/webhooks/stripe")
async def stripe_webhook(request: Request):
    _require_stripe()
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        metadata = session.get("metadata", {})

        sub = stripe.Subscription.retrieve(session["subscription"])

        subscription_service.activate_subscription(
            user_id=metadata["user_id"],
            plan_id=metadata["plan_id"],
            stripe_subscription_id=sub["id"],
            stripe_customer_id=session["customer"],
            period_start=sub["current_period_start"],
            period_end=sub["current_period_end"],
        )

    elif event["type"] == "customer.subscription.deleted":
        sub = event["data"]["object"]
        subscription_service.cancel_subscription(sub["id"])

    return {"status": "ok"}
