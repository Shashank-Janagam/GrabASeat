from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.schemas.booking import BookingCreateRequest, BookingResponse


def _to_booking_response(booking: Booking, event: Event, now: datetime) -> BookingResponse:
    can_cancel = booking.status == "confirmed" and event.starts_at > now
    return BookingResponse(
        id=booking.id,
        user_id=booking.user_id,
        event_id=booking.event_id,
        event_name=event.name,
        event_code=event.event_code,
        venue=event.venue,
        event_starts_at=event.starts_at,
        tickets=booking.tickets,
        unit_price_at_booking=booking.unit_price_at_booking,
        total_price=booking.total_price,
        status=booking.status,
        booked_at=booking.booked_at,
        cancelled_at=booking.cancelled_at,
        can_cancel=can_cancel,
    )


class BookingService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.bookings = BookingRepository(db)
        self.events = EventRepository(db)

    def book_tickets(
        self,
        *,
        event_id: uuid.UUID,
        user: User,
        payload: BookingCreateRequest,
    ) -> BookingResponse:
        try:
            event = self.events.get_active_by_id(event_id, for_update=True)
            if event is None:
                self.db.rollback()
                raise NotFoundError("Event not found.")

            now = datetime.now(timezone.utc)
            if event.starts_at <= now:
                self.db.rollback()
                raise ConflictError("Cannot book tickets for an event that has already started.")

            if event.seats_available == 0:
                self.db.rollback()
                raise ConflictError("This event is sold out.")

            if event.seats_available < payload.tickets:
                self.db.rollback()
                raise ConflictError(
                    f"Only {event.seats_available} seat(s) available for this event."
                )

            unit_price = Decimal(event.ticket_price).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            total_price = (unit_price * payload.tickets).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )

            if total_price > Decimal("99999999.99"):
                raise ConflictError("Booking total exceeds the supported monetary limit.")

            event.seats_available -= payload.tickets
            booking = Booking(
                user_id=user.id,
                event_id=event.id,
                tickets=payload.tickets,
                unit_price_at_booking=unit_price,
                total_price=total_price,
                status="confirmed",
                booked_at=now,
            )
            self.bookings.create(booking)
            self.db.commit()
            self.db.refresh(booking)
            self.db.refresh(event)
            return _to_booking_response(booking, event, now)
        except Exception:
            self.db.rollback()
            raise

    def list_my_bookings(self, user: User) -> list[BookingResponse]:
        now = datetime.now(timezone.utc)
        rows = self.bookings.list_by_user(user.id)
        return [_to_booking_response(b, b.event, now) for b in rows]

    def cancel_booking(
        self,
        *,
        booking_id: uuid.UUID,
        user: User,
    ) -> BookingResponse:
        try:
            event_id = self.bookings.get_event_id_for_booking(booking_id)
            if event_id is None:
                self.db.rollback()
                raise NotFoundError("Booking not found.")

            # Consistent lock order (Event -> Booking) to avoid deadlocks with concurrent bookings.
            event = self.events.get_active_by_id(event_id, for_update=True)
            booking = self.bookings.get_by_id(booking_id, for_update=True)

            if booking is None or event is None:
                self.db.rollback()
                raise NotFoundError("Booking not found.")

            if booking.user_id != user.id:
                self.db.rollback()
                raise ForbiddenError("You are not authorized to cancel this booking.")

            if booking.status == "cancelled":
                self.db.rollback()
                raise ConflictError("Booking has already been cancelled.")

            now = datetime.now(timezone.utc)
            if event.starts_at <= now:
                self.db.rollback()
                raise ConflictError(
                    "Cannot cancel a booking for an event that has already started."
                )

            event.seats_available += booking.tickets
            booking.status = "cancelled"
            booking.cancelled_at = now

            self.db.commit()
            self.db.refresh(booking)
            self.db.refresh(event)
            return _to_booking_response(booking, event, now)
        except Exception:
            self.db.rollback()
            raise
