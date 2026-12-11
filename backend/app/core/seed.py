from datetime import datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User


def seed_demo_data(db: Session) -> None:
    if not settings.DEMO_MODE or settings.APP_ENV in ("production", "testing"):
        return

    now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)

    admin = db.scalar(select(User).where(User.email == settings.DEMO_ADMIN_EMAIL.lower()))
    if admin is None:
        admin = User(
            name=settings.DEMO_ADMIN_NAME,
            email=settings.DEMO_ADMIN_EMAIL.lower(),
            password_hash=hash_password(settings.DEMO_ADMIN_PASSWORD),
            role="admin",
        )
        db.add(admin)
        db.flush()

    customer = db.scalar(select(User).where(User.email == settings.DEMO_CUSTOMER_EMAIL.lower()))
    if customer is None:
        customer = User(
            name=settings.DEMO_CUSTOMER_NAME,
            email=settings.DEMO_CUSTOMER_EMAIL.lower(),
            password_hash=hash_password(settings.DEMO_CUSTOMER_PASSWORD),
            role="customer",
        )
        db.add(customer)
        db.flush()

    demo_events = [
        {
            "event_code": "EVT-CON-101",
            "name": "Midnight Symphony Orchestra",
            "venue": "Symphony Hall, Downtown",
            "category": "Concert",
            "description": "An evening of modern orchestral arrangements under warm acoustic lighting.",
            "starts_at": now + timedelta(days=5, hours=19),
            "ticket_price": Decimal("75.00"),
            "seats_available": 120,
        },
        {
            "event_code": "EVT-CNF-102",
            "name": "Future of Distributed Systems Summit",
            "venue": "Metro Convention Center",
            "category": "Conference",
            "description": "Keynotes and hands-on architecture tracks with systems engineers.",
            "starts_at": now + timedelta(days=8, hours=9),
            "ticket_price": Decimal("199.00"),
            "seats_available": 85,
        },
        {
            "event_code": "EVT-SPT-103",
            "name": "City Derby Championship Final",
            "venue": "National Arena",
            "category": "Sports",
            "description": "Season-deciding match between the top two regional clubs.",
            "starts_at": now + timedelta(days=10, hours=18),
            "ticket_price": Decimal("65.00"),
            "seats_available": 0,
        },
        {
            "event_code": "EVT-THT-104",
            "name": "The Glass Horizon",
            "venue": "Grand Lyric Theatre",
            "category": "Theatre",
            "description": "A contemporary drama exploring memory, architecture, and ambition.",
            "starts_at": now + timedelta(days=12, hours=20),
            "ticket_price": Decimal("58.50"),
            "seats_available": 44,
        },
        {
            "event_code": "EVT-CON-105",
            "name": "Neon Indie Acoustic Night",
            "venue": "The Velvet Lounge",
            "category": "Concert",
            "description": "Intimate unplugged sets from three touring indie ensembles.",
            "starts_at": now + timedelta(days=14, hours=21),
            "ticket_price": Decimal("42.00"),
            "seats_available": 32,
        },
        {
            "event_code": "EVT-WKS-106",
            "name": "Clean Architecture & TDD Masterclass",
            "venue": "Founders Hub Studio",
            "category": "Workshop",
            "description": "Full-day practical workshop on Red-Green-Refactor and modular design.",
            "starts_at": now + timedelta(days=16, hours=10),
            "ticket_price": Decimal("149.00"),
            "seats_available": 18,
        },
        {
            "event_code": "EVT-FST-107",
            "name": "Autumn Lantern & Jazz Festival",
            "venue": "Riverside Botanical Park",
            "category": "Festival",
            "description": "Open-air jazz stages, artisan food pavilions, and twilight lanterns.",
            "starts_at": now + timedelta(days=19, hours=16),
            "ticket_price": Decimal("55.00"),
            "seats_available": 250,
        },
        {
            "event_code": "EVT-CMD-108",
            "name": "Late Night Stand-Up Showcase",
            "venue": "Brickhouse Comedy Club",
            "category": "Comedy",
            "description": "Five headlining comedians in an unscripted 90-minute showcase.",
            "starts_at": now + timedelta(days=21, hours=21),
            "ticket_price": Decimal("35.00"),
            "seats_available": 0,
        },
        {
            "event_code": "EVT-CNF-109",
            "name": "Product Design Systems Forum",
            "venue": "Harborfront Pavilion",
            "category": "Conference",
            "description": "Accessibility, typography, and scalable UI engineering.",
            "starts_at": now + timedelta(days=24, hours=9),
            "ticket_price": Decimal("129.00"),
            "seats_available": 60,
        },
        {
            "event_code": "EVT-SPT-110",
            "name": "Grand Slam Indoor Tennis Exhibition",
            "venue": "Metro Sports Dome",
            "category": "Sports",
            "description": "Exhibition singles and doubles featuring top-ranked touring players.",
            "starts_at": now + timedelta(days=27, hours=15),
            "ticket_price": Decimal("95.00"),
            "seats_available": 140,
        },
        {
            "event_code": "EVT-THT-111",
            "name": "A Winter's Tale Reimagined",
            "venue": "Royal Playhouse",
            "category": "Theatre",
            "description": "Minimalist staging with live cello accompaniment.",
            "starts_at": now + timedelta(days=30, hours=19),
            "ticket_price": Decimal("62.00"),
            "seats_available": 75,
        },
        {
            "event_code": "EVT-CON-112",
            "name": "Electronic Horizons Live",
            "venue": "Warehouse 9",
            "category": "Concert",
            "description": "Audio-visual live set with custom spatial lighting.",
            "starts_at": now + timedelta(days=34, hours=22),
            "ticket_price": Decimal("68.00"),
            "seats_available": 90,
        },
        {
            "event_code": "EVT-WKS-113",
            "name": "PostgreSQL Performance Tuning Lab",
            "venue": "Tech Campus Auditorium",
            "category": "Workshop",
            "description": "Deep dive into indexing, query plans, and row-level locking.",
            "starts_at": now + timedelta(days=38, hours=10),
            "ticket_price": Decimal("110.00"),
            "seats_available": 25,
        },
        {
            "event_code": "EVT-FST-114",
            "name": "Indie Film & Score Gala",
            "venue": "Civic Cinema Palace",
            "category": "Festival",
            "description": "Short film premieres paired with live ensemble scores.",
            "starts_at": now + timedelta(days=42, hours=18),
            "ticket_price": Decimal("48.00"),
            "seats_available": 110,
        },
        {
            "event_code": "EVT-CON-115",
            "name": "Chamber Strings at Sunset",
            "venue": "Conservatory Garden Hall",
            "category": "Concert",
            "description": "Intimate quartet performance of classical and modern pieces.",
            "starts_at": now + timedelta(days=45, hours=18),
            "ticket_price": Decimal("52.00"),
            "seats_available": 50,
        },
        {
            "event_code": "EVT-PST-001",
            "name": "Spring Jazz Retrospective",
            "venue": "The Velvet Lounge",
            "category": "Concert",
            "description": "Past showcase of regional jazz quartets.",
            "starts_at": now - timedelta(days=10),
            "ticket_price": Decimal("40.00"),
            "seats_available": 15,
        },
        {
            "event_code": "EVT-PST-002",
            "name": "API Craftsmanship Meetup",
            "venue": "Founders Hub Studio",
            "category": "Conference",
            "description": "Past evening talks on RESTful API design and testing.",
            "starts_at": now - timedelta(days=4),
            "ticket_price": Decimal("25.00"),
            "seats_available": 20,
        },
    ]

    events_by_code: dict[str, Event] = {}
    for item in demo_events:
        existing = db.scalar(select(Event).where(Event.event_code == item["event_code"]))
        if existing is None:
            existing = Event(**item)
            db.add(existing)
            db.flush()
        events_by_code[item["event_code"]] = existing

    existing_customer_bookings = db.scalar(
        select(func.count(Booking.id)).where(Booking.user_id == customer.id)
    )
    if existing_customer_bookings == 0:
        confirmed_event = events_by_code["EVT-CON-101"]
        if confirmed_event.seats_available >= 2:
            confirmed_event.seats_available -= 2
            db.add(
                Booking(
                    user_id=customer.id,
                    event_id=confirmed_event.id,
                    tickets=2,
                    unit_price_at_booking=confirmed_event.ticket_price,
                    total_price=confirmed_event.ticket_price * 2,
                    status="confirmed",
                    booked_at=now - timedelta(days=1),
                )
            )

        cancelled_event = events_by_code["EVT-THT-104"]
        db.add(
            Booking(
                user_id=customer.id,
                event_id=cancelled_event.id,
                tickets=1,
                unit_price_at_booking=cancelled_event.ticket_price,
                total_price=cancelled_event.ticket_price,
                status="cancelled",
                booked_at=now - timedelta(days=2),
                cancelled_at=now - timedelta(days=1, hours=12),
            )
        )

    db.commit()
