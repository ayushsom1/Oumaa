"""Tests for app.services.email_service — Resend email integration."""

from unittest.mock import MagicMock, patch

from app.services.email_service import send_invitation_email, send_otp_email


class TestSendInvitationEmail:
    """Test send_invitation_email()."""

    def test_returns_true_on_success(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-123"}
            result = send_invitation_email(
                "user@example.com", "https://oumaa.com/rooms/123"
            )
            assert result is True

    def test_returns_false_on_exception(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.side_effect = Exception("API error")
            result = send_invitation_email(
                "user@example.com", "https://oumaa.com/rooms/123"
            )
            assert result is False

    def test_sends_to_correct_email(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-123"}
            send_invitation_email("target@test.com", "https://link.com")
            call_args = mock_resend.Emails.send.call_args[0][0]
            assert "target@test.com" in call_args["to"]

    def test_includes_room_link_in_html(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-123"}
            send_invitation_email(
                "a@b.com", "https://oumaa.com/rooms/abc?invite=token123"
            )
            call_args = mock_resend.Emails.send.call_args[0][0]
            assert "https://oumaa.com/rooms/abc?invite=token123" in call_args["html"]


class TestSendOtpEmail:
    """Test send_otp_email()."""

    def test_returns_true_on_success(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-456"}
            result = send_otp_email("user@example.com", "123456")
            assert result is True

    def test_returns_false_on_exception(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.side_effect = Exception("Fail")
            result = send_otp_email("user@example.com", "123456")
            assert result is False

    def test_includes_otp_code_in_html(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-456"}
            send_otp_email("a@b.com", "987654")
            call_args = mock_resend.Emails.send.call_args[0][0]
            assert "987654" in call_args["html"]

    def test_subject_line(self):
        with patch("app.services.email_service.resend") as mock_resend:
            mock_resend.Emails.send.return_value = {"id": "email-456"}
            send_otp_email("a@b.com", "111111")
            call_args = mock_resend.Emails.send.call_args[0][0]
            assert "verification" in call_args["subject"].lower()
