from sqlalchemy import text


def test_database_connection(db_session):

    result = db_session.execute(
        text("SELECT 1")
    ).scalar()

    assert result == 1


def test_database_is_isolated(db_session):

    database_name = db_session.execute(
        text("SELECT current_database()")
    ).scalar()

    assert database_name == "event_booking_test"


def test_application_is_running(client):

    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert (
        response.json()["info"]["title"]
        == "Event Ticket Booking System"
    )
