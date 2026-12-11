from datetime import datetime, timedelta, timezone

from app.core.security import create_access_token, hash_password
from app.models.user import User


def create_user_and_headers(
    db_session,
    *,
    name: str = "Test Customer",
    email: str = "customer@example.com",
    password: str = "SecurePass123",
    role: str = "customer",
) -> tuple[User, dict[str, str]]:
    user = User(
        name=name,
        email=email.lower(),
        password_hash=hash_password(password),
        role=role,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    token = create_access_token(subject=str(user.id), role=user.role)
    return user, {"Authorization": f"Bearer {token}"}


def future_iso(days: int = 7) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def past_iso(days: int = 3) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
