from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from threading import Barrier
import uuid

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.main import app
from app.models.event import Event
from tests.helpers import create_user_and_headers, future_iso


def _setup_event_and_booking(client, db_session, *, seats=10, tickets=3):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )
    ev = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": f"CNC-{uuid.uuid4().hex[:6].upper()}",
            "name": "Theatre Premiere",
            "venue": "Lyric Theatre",
            "category": "Theatre",
            "starts_at": future_iso(10),
            "ticket_price": "60.00",
            "seats_available": seats,
        },
    ).json()
    booking = client.post(
        f"/api/events/{ev['id']}/book",
        headers=cust_headers,
        json={"tickets": tickets},
    ).json()
    return admin_headers, cust_headers, ev, booking


def test_cancel_booking_restores_seats_and_preserves_history(client, db_session):
    _, cust_headers, ev, booking = _setup_event_and_booking(client, db_session, seats=10, tickets=4)

    cancel_resp = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=cust_headers,
    )
    assert cancel_resp.status_code == 200
    cancelled = cancel_resp.json()
    assert cancelled["status"] == "cancelled"
    assert cancelled["can_cancel"] is False
    assert Decimal(cancelled["total_price"]) == Decimal("240.00")

    updated_ev = client.get(f"/api/events/{ev['id']}", headers=cust_headers).json()
    assert updated_ev["seats_available"] == 10

    # Double cancellation rejected
    assert (
        client.post(
            f"/api/bookings/{booking['id']}/cancel",
            headers=cust_headers,
        ).status_code
        == 409
    )


def test_cancel_booking_ownership_and_missing_and_past_event(client, db_session):
    _, cust_headers, ev, booking = _setup_event_and_booking(client, db_session, seats=10, tickets=2)
    _, other_headers = create_user_and_headers(
        db_session, email="other@example.com", role="customer"
    )

    assert (
        client.post(
            f"/api/bookings/{booking['id']}/cancel",
            headers=other_headers,
        ).status_code
        == 403
    )
    assert (
        client.post(
            f"/api/bookings/{uuid.uuid4()}/cancel",
            headers=cust_headers,
        ).status_code
        == 404
    )

    # Move event start time into the past
    event_row = db_session.scalar(select(Event).where(Event.id == uuid.UUID(ev["id"])))
    event_row.starts_at = datetime.now(timezone.utc) - timedelta(hours=1)
    db_session.commit()

    assert (
        client.post(
            f"/api/bookings/{booking['id']}/cancel",
            headers=cust_headers,
        ).status_code
        == 409
    )


def test_concurrent_duplicate_cancellation_restores_seats_only_once(client, db_session):
    _, cust_headers, ev, booking = _setup_event_and_booking(client, db_session, seats=10, tickets=3)
    barrier = Barrier(2)

    def attempt_cancel(_):
        with TestClient(app) as worker_client:
            barrier.wait()
            return worker_client.post(
                f"/api/bookings/{booking['id']}/cancel",
                headers=cust_headers,
            ).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(attempt_cancel, range(2)))

    assert sorted(results) == [200, 409]
    db_session.expire_all()
    event_row = db_session.scalar(select(Event).where(Event.id == uuid.UUID(ev["id"])))
    assert event_row.seats_available == 10


def test_my_bookings_isolation_and_empty_history(client, db_session):
    _, cust1_headers, _, _ = _setup_event_and_booking(client, db_session, seats=10, tickets=2)
    _, cust2_headers = create_user_and_headers(
        db_session, email="cust2@example.com", role="customer"
    )

    assert len(client.get("/api/bookings/me", headers=cust1_headers).json()) == 1
    assert client.get("/api/bookings/me", headers=cust2_headers).json() == []
