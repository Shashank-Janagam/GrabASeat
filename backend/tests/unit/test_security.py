from datetime import timedelta

import jwt
import pytest

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_argon2_password_hashing_and_verification():
    raw = "SuperSecret123!"
    hashed = hash_password(raw)

    assert hashed != raw
    assert hashed.startswith("$argon2")
    assert verify_password(raw, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_create_and_decode():
    token = create_access_token(subject="user-123", role="customer")
    payload = decode_access_token(token)

    assert payload["sub"] == "user-123"
    assert payload["role"] == "customer"
    assert "exp" in payload


def test_expired_jwt_raises_error():
    token = create_access_token(
        subject="user-123",
        role="customer",
        expires_delta=timedelta(seconds=-10),
    )

    with pytest.raises(jwt.ExpiredSignatureError):
        decode_access_token(token)
