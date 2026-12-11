import pytest


def test_register_user_successfully(client):
    payload = {
        "name": "John Doe",
        "email": "john@example.com",
        "password": "SecurePassword123",
    }

    response = client.post("/api/auth/register", json=payload)

    assert response.status_code == 201
    data = response.json()
    assert data["id"]
    assert data["name"] == "John Doe"
    assert data["email"] == "john@example.com"
    assert data["role"] == "customer"
    assert "password" not in data
    assert "password_hash" not in data


def test_register_duplicate_email_returns_409(client):
    payload = {
        "name": "John Doe",
        "email": "john@example.com",
        "password": "SecurePassword123",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 409


def test_register_case_insensitive_duplicate_email_returns_409(client):
    first = client.post(
        "/api/auth/register",
        json={
            "name": "John Doe",
            "email": "John.Doe@Example.COM",
            "password": "SecurePassword123",
        },
    )
    assert first.status_code == 201
    assert first.json()["email"] == "john.doe@example.com"

    second = client.post(
        "/api/auth/register",
        json={
            "name": "Jane Doe",
            "email": "john.doe@example.com",
            "password": "SecurePassword123",
        },
    )
    assert second.status_code == 409


@pytest.mark.parametrize(
    "payload",
    [
        {"name": "John", "email": "not-an-email", "password": "SecurePassword123"},
        {"name": "John", "email": "john@example.com", "password": "short"},
        {"name": "", "email": "john@example.com", "password": "SecurePassword123"},
        {"email": "john@example.com", "password": "SecurePassword123"},
        {"name": "John", "password": "SecurePassword123"},
        {"name": "John", "email": "john@example.com"},
    ],
)
def test_register_invalid_payload_returns_422(client, payload):
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 422


def test_register_rejects_admin_role_escalation(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Attacker",
            "email": "attacker@example.com",
            "password": "SecurePassword123",
            "role": "admin",
        },
    )
    assert response.status_code == 422
