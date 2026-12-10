import pytest

from fastapi.testclient import TestClient
from sqlalchemy import text

from app.main import app
from app.core.config import settings
from app.core.database import SessionLocal, engine
from app.dependencies.database import get_db


@pytest.fixture(scope="session", autouse=True)
def verify_test_environment():

    if (
        settings.APP_ENV != "testing"
        or engine.url.database != "event_booking_test"
        or engine.url.host != "test-db"
    ):
        raise RuntimeError(
            "Tests must use the isolated test database"
        )


@pytest.fixture(autouse=True)
def clean_database():

    yield

    with engine.begin() as connection:

        tables = connection.execute(
            text("""
                SELECT tablename
                FROM pg_tables
                WHERE schemaname = 'public'
                AND tablename != 'alembic_version'
            """)
        ).scalars().all()

        if tables:

            quote = engine.dialect.identifier_preparer.quote

            table_names = ", ".join(
                f"public.{quote(table)}"
                for table in tables
            )

            connection.execute(
                text(
                    f"TRUNCATE TABLE {table_names} "
                    "RESTART IDENTITY CASCADE"
                )
            )


@pytest.fixture
def db_session():

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client(verify_test_environment):

    def override_get_db():

        db = SessionLocal()

        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()