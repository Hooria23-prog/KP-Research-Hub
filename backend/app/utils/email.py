"""
Email utilities for KP Science Hub
This is a stub implementation. Replace with a real email service (e.g., SMTP, SendGrid) in production.
"""
from typing import Optional


def send_welcome_email(user) -> Optional[str]:
    """Stub: Log/pretend to send a welcome email. Returns a message for logging/testing."""
    if not user or not getattr(user, 'email', None):
        return None
    message = f"Welcome email would be sent to {user.email} (name: {user.first_name} {user.last_name})."
    # In production, integrate with an email provider here.
    return message
