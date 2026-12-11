from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from threading import Barrier
import uuid

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import select

from app.main import app
from app.models.booking import Booking
from app.models.event import Event
from tests.helpers import create_user_and_headers, future_iso, past_iso


def _create_event(client, admin_headers, **overrides):
    payload = {
        "event_code": f"BK-{uuid.uuid4().hex[:6].upper()}",
        "name": "Concert Night",
        "venue": "Main Arena",
        "category": "Concert",
        "starts_at": future_iso(10),
        "ticket_price": "50.00",
        "seats_available": 10,
    }
    payload.update(overrides)
    resp = client.post("/api/events", headers=admin_headers, json=payload)
    assert resp.status_code == 201
    return resp.json()


def test_successful_booking_deducts_seats_and_preserves_historical_price(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )
    ev = _create_event(client, admin_headers, ticket_price="45.50", seats_available=5)

    book_resp = client.post(
        f"/api/events/{ev['id']}/book",
        headers=cust_headers,
        json={"tickets": 3},
    )
    assert book_resp.status_code == 201
    booking = book_resp.json()
    assert booking["tickets"] == 3
    assert Decimal(booking["unit_price_at_booking"]) == Decimal("45.50")
    assert Decimal(booking["total_price"]) == Decimal("136.50")
    assert booking["status"] == "confirmed"

    # Verify seats deducted
    updated_ev = client.get(f"/api/events/{ev['id']}", headers=cust_headers).json()
    assert updated_ev["seats_available"] == 2

    # Admin updates price; booking must preserve original price
    client.put(
        f"/api/events/{ev['id']}",
        headers=admin_headers,
        json={
            "event_code": ev["event_code"],
            "name": ev["name"],
            "venue": ev["venue"],
            "category": ev["category"],
            "starts_at": ev["starts_at"],
            "ticket_price": "99.00",
            "seats_available": 2,
        },
    )
    my_bookings = client.get("/api/bookings/me", headers=cust_headers).json()
    assert len(my_bookings) == 1
    assert Decimal(my_bookings[0]["unit_price_at_booking"]) == Decimal("45.50")
    assert Decimal(my_bookings[0]["total_price"]) == Decimal("136.50")


def test_booking_all_remaining_seats_succeeds_and_next_fails(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )
    ev = _create_event(client, admin_headers, seats_available=2)

    assert (
        client.post(
            f"/api/events/{ev['id']}/book", headers=cust_headers, json={"tickets": 2}
        ).status_code
        == 201
    )
    sold_out_resp = client.post(
        f"/api/events/{ev['id']}/book", headers=cust_headers, json={"tickets": 1}
    )
    assert sold_out_resp.status_code == 409


@pytest.mark.parametrize("bad_tickets", [0, -1, 1.5, True, "two"])
def test_booking_invalid_ticket_quantities_rejected_without_changing_seats(
    client, db_session, bad_tickets
):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )
    ev = _create_event(client, admin_headers, seats_available=5)

    resp = client.post(
        f"/api/events/{ev['id']}/book",
        headers=cust_headers,
        json={"tickets": bad_tickets},
    )
    assert resp.status_code == 422
    assert client.get(f"/api/events/{ev['id']}", headers=cust_headers).json()["seats_available"] == 5


def test_booking_missing_deleted_past_and_unauthenticated(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    past_ev = _create_event(client, admin_headers, starts_at=past_iso(1))
    del_ev = _create_event(client, admin_headers)
    client.delete(f"/api/events/{del_ev['id']}", headers=admin_headers)

    assert (
        client.post(f"/api/events/{past_ev['id']}/book", json={"tickets": 1}).status_code == 401
    )
    assert (
        client.post(
            f"/api/events/{past_ev['id']}/book", headers=cust_headers, json={"tickets": 1}
        ).status_code
        == 409
    )
    assert (
        client.post(
            f"/api/events/{del_ev['id']}/book", headers=cust_headers, json={"tickets": 1}
        ).status_code
        == 404
    )
    assert (
        client.post(
            f"/api/events/{uuid.uuid4()}/book", headers=cust_headers, json={"tickets": 1}
        ).status_code
        == 404
    )


def test_concurrent_bookings_cannot_oversell(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust1_headers = create_user_and_headers(
        db_session, email="cust1@example.com", role="customer"
    )
    _, cust2_headers = create_user_and_headers(
        db_session, email="cust2@example.com", role="customer"
    )

    ev = _create_event(client, admin_headers, seats_available=2)
    barrier = Barrier(2)

    def attempt_book(headers):
        with TestClient(app) as worker_client:
            barrier.wait()
            return worker_client.post(
                f"/api/events/{ev['id']}/book",
                headers=headers,
                json={"tickets": 2},
            ).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(attempt_book, [cust1_headers, cust2_headers]))

    assert sorted(results) == [201, 409]

    db_session.expire_all()
    event_row = db_session.scalar(select(Event).where(Event.id == uuid.UUID(ev["id"])))
    bookings = db_session.scalars(
        select(Booking).where(Booking.event_id == uuid.UUID(ev["id"]))
    ).all()
    assert event_row.seats_available == 0
    assert len(bookings) == 1
    assert bookings[0].tickets == 2


def test_booking_database_failure_rolls_back_seat_deduction(client, db_session, monkeypatch):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )
    ev = _create_event(client, admin_headers, seats_available=5)

    def fail_create(self, booking):
        raise RuntimeError("Simulated DB failure")

    monkeypatch.setattr("app.repositories.booking_repository.BookingRepository.create", fail_create)

    with pytest.raises(RuntimeError, match="Simulated DB failure"):
        client.post(
            f"/api/events/{ev['id']}/book",
            headers=cust_headers,
            json={"tickets": 3},
        )

    db_session.expire_all()
    event_row = db_session.scalar(select(Event).where(Event.id == uuid.UUID(ev["id"])))
    assert event_row.seats_available == 5


def test_booking_total_overflow_is_rejected_without_inventory_change(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, email="admin@example.com", role="admin")
    _, customer_headers = create_user_and_headers(db_session, email="cust@example.com", role="customer")
    event = _create_event(client, admin_headers, ticket_price="99999999.99", seats_available=2)
    response = client.post(
        f"/api/events/{event['id']}/book", headers=customer_headers, json={"tickets": 2}
    )
    assert response.status_code == 409
    assert client.get(f"/api/events/{event['id']}", headers=customer_headers).json()["seats_available"] == 2
    assert client.get("/api/bookings/me", headers=customer_headers).json() == []


def test_stale_admin_edit_cannot_restore_booked_seats(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, email="admin@example.com", role="admin")
    _, customer_headers = create_user_and_headers(db_session, email="cust@example.com", role="customer")
    event = _create_event(client, admin_headers, seats_available=5)
    assert client.post(
        f"/api/events/{event['id']}/book", headers=customer_headers, json={"tickets": 2}
    ).status_code == 201
    payload = {key: event[key] for key in (
        "event_code", "name", "venue", "category", "starts_at", "ticket_price", "seats_available"
    )}
    payload["expected_updated_at"] = event["updated_at"]
    payload["name"] = "Updated name"
    response = client.put(f"/api/events/{event['id']}", headers=admin_headers, json=payload)
    assert response.status_code == 409
    assert client.get(f"/api/events/{event['id']}", headers=customer_headers).json()["seats_available"] == 3
