from datetime import datetime, timezone
from decimal import Decimal
import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event


class EventRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_by_id(self, event_id: uuid.UUID, *, for_update: bool = False) -> Event | None:
        stmt = select(Event).where(Event.id == event_id, Event.deleted_at.is_(None))
        if for_update:
            stmt = stmt.with_for_update()
        return self.db.scalar(stmt)

    def get_by_code(self, event_code: str) -> Event | None:
        normalized = event_code.strip().upper()
        return self.db.scalar(select(Event).where(Event.event_code == normalized))

    def create(self, data: dict) -> Event:
        event = Event(**data)
        self.db.add(event)
        self.db.flush()
        self.db.refresh(event)
        return event

    def list_upcoming(self, *, skip: int = 0, limit: int = 100) -> list[Event]:
        now = datetime.now(timezone.utc)
        stmt = (
            select(Event)
            .where(Event.deleted_at.is_(None), Event.starts_at > now)
            .order_by(Event.starts_at.asc(), Event.created_at.asc(), Event.id.asc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def list_all_active_for_admin(self) -> list[Event]:
        stmt = (
            select(Event)
            .where(Event.deleted_at.is_(None))
            .order_by(Event.starts_at.asc(), Event.created_at.asc(), Event.id.asc())
        )
        return list(self.db.scalars(stmt).all())

    def search_upcoming(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        start_dt: datetime | None = None,
        end_dt: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        now = datetime.now(timezone.utc)
        stmt = select(Event).where(Event.deleted_at.is_(None), Event.starts_at > now)

        if name:
            stmt = stmt.where(Event.name.ilike(f"%{name.strip()}%"))
        if venue:
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category:
            stmt = stmt.where(func.lower(Event.category) == category.strip().lower())
        if start_dt is not None:
            stmt = stmt.where(Event.starts_at >= start_dt)
        if end_dt is not None:
            stmt = stmt.where(Event.starts_at <= end_dt)
        if min_price is not None:
            stmt = stmt.where(Event.ticket_price >= min_price)
        if max_price is not None:
            stmt = stmt.where(Event.ticket_price <= max_price)

        stmt = stmt.order_by(Event.starts_at.asc(), Event.created_at.asc(), Event.id.asc())
        return list(self.db.scalars(stmt).all())

    def has_confirmed_bookings(self, event_id: uuid.UUID) -> bool:
        count = self.db.scalar(
            select(func.count(Booking.id)).where(
                Booking.event_id == event_id,
                Booking.status == "confirmed",
            )
        )
        return bool(count and count > 0)
