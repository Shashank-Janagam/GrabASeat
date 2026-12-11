from datetime import datetime, timedelta, timezone
import uuid

import pytest

from tests.helpers import create_user_and_headers, future_iso, past_iso


def _event_payload(**overrides):
    base = {
        "event_code": "evt-001",
        "name": "Summer Jazz Night",
        "venue": "Symphony Hall",
        "category": "Concert",
        "description": "Live jazz quartet.",
        "starts_at": future_iso(10),
        "ticket_price": "45.00",
        "seats_available": 100,
    }
    base.update(overrides)
    return base


def test_admin_creates_event_and_normalizes_code(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )

    resp = client.post("/api/events", headers=admin_headers, json=_event_payload())
    assert resp.status_code == 201
    data = resp.json()
    assert data["event_code"] == "EVT-001"
    assert data["name"] == "Summer Jazz Night"
    assert data["seats_available"] == 100


def test_duplicate_event_code_returns_409(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    assert client.post("/api/events", headers=admin_headers, json=_event_payload()).status_code == 201
    dup = client.post("/api/events", headers=admin_headers, json=_event_payload(event_code="EVT-001"))
    assert dup.status_code == 409


@pytest.mark.parametrize(
    "overrides",
    [
        {"event_code": ""},
        {"event_code": "BAD CODE!"},
        {"name": "   "},
        {"venue": ""},
        {"category": "InvalidCategory"},
        {"starts_at": "2030-01-01T18:00:00"},  # naive timestamp
        {"ticket_price": "-1.00"},
        {"seats_available": -5},
        {"seats_available": 10.5},
        {"seats_available": True},
    ],
)
def test_create_event_invalid_fields_returns_422(client, db_session, overrides):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    resp = client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(**overrides),
    )
    assert resp.status_code == 422


def test_list_events_excludes_past_and_deleted_and_includes_sold_out(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    upcoming = client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(event_code="UP-1", starts_at=future_iso(5)),
    ).json()
    sold_out = client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(event_code="SO-1", starts_at=future_iso(3), seats_available=0),
    ).json()
    client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(event_code="PAST-1", starts_at=past_iso(2)),
    )
    deleted = client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(event_code="DEL-1", starts_at=future_iso(8)),
    ).json()
    assert client.delete(f"/api/events/{deleted['id']}", headers=admin_headers).status_code == 204

    resp = client.get("/api/events", headers=cust_headers)
    assert resp.status_code == 200
    ids = [e["id"] for e in resp.json()]
    assert ids == [sold_out["id"], upcoming["id"]]


def test_search_events_filters_and_validation(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    now = datetime.now(timezone.utc)
    d5 = (now + timedelta(days=5)).isoformat()
    d15 = (now + timedelta(days=15)).isoformat()

    client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(
            event_code="SRCH-1",
            name="Rock Symphony",
            venue="Grand Arena",
            category="Concert",
            starts_at=d5,
            ticket_price="80.00",
        ),
    )
    client.post(
        "/api/events",
        headers=admin_headers,
        json=_event_payload(
            event_code="SRCH-2",
            name="Tech Conf",
            venue="City Hall",
            category="Conference",
            starts_at=d15,
            ticket_price="200.00",
        ),
    )

    assert len(client.get("/api/events/search?name=symphony", headers=cust_headers).json()) == 1
    assert len(client.get("/api/events/search?venue=city", headers=cust_headers).json()) == 1
    assert len(client.get("/api/events/search?category=concert", headers=cust_headers).json()) == 1
    assert (
        len(
            client.get(
                f"/api/events/search?min_price=50&max_price=100&category=Concert",
                headers=cust_headers,
            ).json()
        )
        == 1
    )
    assert (
        client.get(
            f"/api/events/search?start_date={(now + timedelta(days=1)).date().isoformat()}&end_date={(now + timedelta(days=10)).date().isoformat()}",
            headers=cust_headers,
        ).json()[0]["event_code"]
        == "SRCH-1"
    )
    assert client.get("/api/events/search?name=nonexistent", headers=cust_headers).json() == []
    assert (
        client.get("/api/events/search?min_price=200&max_price=50", headers=cust_headers).status_code
        == 422
    )
    assert (
        client.get(
            "/api/events/search?start_date=2030-05-10&end_date=2030-05-01",
            headers=cust_headers,
        ).status_code
        == 422
    )


def test_get_update_delete_and_add_seats(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    ev1 = client.post(
        "/api/events", headers=admin_headers, json=_event_payload(event_code="UPD-1")
    ).json()
    client.post("/api/events", headers=admin_headers, json=_event_payload(event_code="UPD-2"))

    assert client.get(f"/api/events/{ev1['id']}", headers=cust_headers).status_code == 200
    assert client.get(f"/api/events/{uuid.uuid4()}", headers=cust_headers).status_code == 404

    # Retain same code on update
    upd_same = client.put(
        f"/api/events/{ev1['id']}",
        headers=admin_headers,
        json=_event_payload(event_code="UPD-1", name="Updated Name"),
    )
    assert upd_same.status_code == 200
    assert upd_same.json()["name"] == "Updated Name"

    # Duplicate code belonging to another event -> 409
    assert (
        client.put(
            f"/api/events/{ev1['id']}",
            headers=admin_headers,
            json=_event_payload(event_code="UPD-2"),
        ).status_code
        == 409
    )

    # Customer update -> 403
    assert (
        client.put(
            f"/api/events/{ev1['id']}",
            headers=cust_headers,
            json=_event_payload(event_code="UPD-1"),
        ).status_code
        == 403
    )

    # Add seats
    added = client.post(
        f"/api/events/{ev1['id']}/add-seats",
        headers=admin_headers,
        json={"seats": 25},
    )
    assert added.status_code == 200
    assert added.json()["seats_available"] == 125

    for bad in (0, -5, 1.5, True, "ten"):
        assert (
            client.post(
                f"/api/events/{ev1['id']}/add-seats",
                headers=admin_headers,
                json={"seats": bad},
            ).status_code
            == 422
        )

    # Delete event without confirmed bookings
    assert client.delete(f"/api/events/{ev1['id']}", headers=admin_headers).status_code == 204
    assert client.get(f"/api/events/{ev1['id']}", headers=cust_headers).status_code == 404


def test_delete_event_with_confirmed_bookings_returns_409(client, db_session):
    _, admin_headers = create_user_and_headers(
        db_session, email="admin@example.com", role="admin"
    )
    _, cust_headers = create_user_and_headers(
        db_session, email="cust@example.com", role="customer"
    )

    ev = client.post(
        "/api/events", headers=admin_headers, json=_event_payload(event_code="BOOKED-1")
    ).json()
    assert (
        client.post(
            f"/api/events/{ev['id']}/book",
            headers=cust_headers,
            json={"tickets": 2},
        ).status_code
        == 201
    )
    assert client.delete(f"/api/events/{ev['id']}", headers=admin_headers).status_code == 409
