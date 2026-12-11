from datetime import timedelta

from app.core.security import create_access_token
from tests.helpers import create_user_and_headers


def test_login_success_and_me_endpoint(client):
    reg_resp = client.post(
        "/api/auth/register",
        json={
            "name": "Alice Smith",
            "email": "Alice@Example.com",
            "password": "StrongPassword123",
        },
    )
    assert reg_resp.status_code == 201

    login_resp = client.post(
        "/api/auth/login",
        json={
            "email": "alice@example.com",
            "password": "StrongPassword123",
        },
    )
    assert login_resp.status_code == 200
    body = login_resp.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == "alice@example.com"
    assert body["user"]["role"] == "customer"
    assert "password_hash" not in body["user"]

    me_resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {body['access_token']}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "alice@example.com"


def test_login_invalid_password_returns_401(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "alice@example.com",
            "password": "StrongPassword123",
        },
    )

    resp = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "WrongPassword"},
    )
    assert resp.status_code == 401


def test_login_unknown_user_returns_401(client):
    resp = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "StrongPassword123"},
    )
    assert resp.status_code == 401


def test_protected_endpoint_rejects_missing_invalid_and_expired_jwt(client, db_session):
    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-jwt"}).status_code
        == 401
    )

    user, _ = create_user_and_headers(db_session, email="expired@example.com")
    expired_token = create_access_token(
        subject=str(user.id),
        role=user.role,
        expires_delta=timedelta(minutes=-5),
    )
    assert (
        client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"},
        ).status_code
        == 401
    )


def test_customer_cannot_access_admin_endpoints(client, db_session):
    _, customer_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    resp = client.post(
        "/api/events",
        headers=customer_headers,
        json={
            "event_code": "CON-999",
            "name": "Test Concert",
            "venue": "Main Hall",
            "category": "Concert",
            "starts_at": "2030-01-01T18:00:00Z",
            "ticket_price": "50.00",
            "seats_available": 100,
        },
    )
    assert resp.status_code == 403
