from datetime import date, datetime, time, timezone
from decimal import Decimal
import uuid

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DomainValidationError, NotFoundError
from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import AddSeatsRequest, EventCreateRequest, EventUpdateRequest


def _to_bound_datetime(value: datetime | date | None, *, end_of_day: bool) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        if value.tzinfo is None or value.utcoffset() is None:
            return value.replace(tzinfo=timezone.utc)
        return value
    bound_time = time(23, 59, 59, 999999) if end_of_day else time(0, 0, 0, 0)
    return datetime.combine(value, bound_time, tzinfo=timezone.utc)


class EventService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.events = EventRepository(db)

    def create_event(self, payload: EventCreateRequest) -> Event:
        if self.events.get_by_code(payload.event_code) is not None:
            raise ConflictError("An event with this event code already exists.")

        try:
            event = self.events.create(payload.model_dump())
            self.db.commit()
            self.db.refresh(event)
            return event
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError("An event with this event code already exists.") from exc

    def list_upcoming_events(self, *, skip: int = 0, limit: int = 100) -> list[Event]:
        return self.events.list_upcoming(skip=skip, limit=limit)

    def list_all_for_admin(self) -> list[Event]:
        return self.events.list_all_active_for_admin()

    def search_events(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        start_date: datetime | date | None = None,
        end_date: datetime | date | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        start_dt = _to_bound_datetime(start_date, end_of_day=False)
        end_dt = _to_bound_datetime(end_date, end_of_day=True)

        if start_dt is not None and end_dt is not None and start_dt > end_dt:
            raise DomainValidationError("start_date cannot be after end_date.")
        if min_price is not None and min_price < Decimal("0.00"):
            raise DomainValidationError("min_price cannot be negative.")
        if max_price is not None and max_price < Decimal("0.00"):
            raise DomainValidationError("max_price cannot be negative.")
        if min_price is not None and max_price is not None and min_price > max_price:
            raise DomainValidationError("min_price cannot exceed max_price.")

        return self.events.search_upcoming(
            name=name,
            venue=venue,
            category=category,
            start_dt=start_dt,
            end_dt=end_dt,
            min_price=min_price,
            max_price=max_price,
        )

    def get_event(self, event_id: uuid.UUID) -> Event:
        event = self.events.get_active_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found.")
        return event

    def update_event(self, event_id: uuid.UUID, payload: EventUpdateRequest) -> Event:
        try:
            event = self.events.get_active_by_id(event_id, for_update=True)
            if event is None:
                self.db.rollback()
                raise NotFoundError("Event not found.")

            if payload.expected_updated_at is not None and payload.expected_updated_at != event.updated_at:
                raise ConflictError("Event changed since it was opened. Refresh and try again.")

            existing_with_code = self.events.get_by_code(payload.event_code)
            if existing_with_code is not None and existing_with_code.id != event.id:
                self.db.rollback()
                raise ConflictError("An event with this event code already exists.")

            for field, value in payload.model_dump(exclude={"expected_updated_at"}).items():
                setattr(event, field, value)

            self.db.commit()
            self.db.refresh(event)
            return event
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError("An event with this event code already exists.") from exc
        except Exception:
            self.db.rollback()
            raise

    def delete_event(self, event_id: uuid.UUID) -> None:
        event = self.events.get_active_by_id(event_id, for_update=True)
        if event is None:
            self.db.rollback()
            raise NotFoundError("Event not found.")

        if self.events.has_confirmed_bookings(event.id):
            self.db.rollback()
            raise ConflictError("Cannot delete an event that has confirmed bookings.")

        event.deleted_at = datetime.now(timezone.utc)
        self.db.commit()

    def add_seats(self, event_id: uuid.UUID, payload: AddSeatsRequest) -> Event:
        event = self.events.get_active_by_id(event_id, for_update=True)
        if event is None:
            self.db.rollback()
            raise NotFoundError("Event not found.")

        event.seats_available += payload.seats
        self.db.commit()
        self.db.refresh(event)
        return event
