import resend
from app.core.config import settings

resend.api_key = settings.RESEND_API_KEY


def send_invitation_email(to_email: str, room_link: str) -> bool:
    """Send Us Room invitation email via Resend."""
    try:
        resend.Emails.send(
            {
                "from": settings.RESEND_FROM_EMAIL,
                "to": [to_email],
                "subject": "You've been invited to a conversation on OUMAA",
                "html": f"""
                <div style="font-family: Georgia, serif; max-width: 420px; margin: 0 auto; padding: 40px 24px;">
                    <h2 style="font-size: 22px; color: #1a1a1a; margin-bottom: 16px;">
                        You've been invited to a conversation in the Us Room on OUMAA.
                    </h2>
                    <p style="font-size: 15px; color: #555; line-height: 1.7; margin-bottom: 28px;">
                        See where the conversation takes you.
                    </p>
                    <a href="{room_link}"
                       style="display: inline-block; background: #111827; color: #ffffff; font-size: 14px; font-weight: 600; padding: 12px 28px; border-radius: 10px; text-decoration: none;">
                        Enter the room
                    </a>
                    <p style="font-size: 12px; color: #999; line-height: 1.5; margin-top: 32px;">
                        This invitation expires in 7 days. If you don&rsquo;t have an OUMAA account, you&rsquo;ll be able to create one when you click the link.
                    </p>
                </div>
                """,
            }
        )
        return True
    except Exception:
        return False


def send_otp_email(to_email: str, otp_code: str) -> bool:
    """Send a 6-digit OTP code via Resend."""
    try:
        resend.Emails.send(
            {
                "from": settings.RESEND_FROM_EMAIL,
                "to": [to_email],
                "subject": "Your OUMAA verification code",
                "html": f"""
                <div style="font-family: Georgia, serif; max-width: 420px; margin: 0 auto; padding: 40px 24px;">
                    <h2 style="font-size: 22px; color: #1a1a1a; margin-bottom: 8px;">Verification Code</h2>
                    <p style="font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 24px;">
                        Enter this code to complete your sign-in to OUMAA.
                    </p>
                    <div style="background: #f5f4f0; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
                        <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a1a1a;">
                            {otp_code}
                        </span>
                    </div>
                    <p style="font-size: 12px; color: #999; line-height: 1.5;">
                        This code expires in 5 minutes. If you didn&rsquo;t request this, you can safely ignore this email.
                    </p>
                </div>
                """,
            }
        )
        return True
    except Exception:
        return False
