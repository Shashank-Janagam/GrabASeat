from datetime import date, datetime
from decimal import Decimal
import uuid

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, require_admin
from app.dependencies.database import get_db
from app.models.event import Event
from app.models.user import User
from app.schemas.event import (
    AddSeatsRequest,
    EventCreateRequest,
    EventResponse,
    EventUpdateRequest,
)
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_event(
    payload: EventCreateRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Event:
    return EventService(db).create_event(payload)


@router.get("", response_model=list[EventResponse])
def list_events(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Event]:
    return EventService(db).list_upcoming_events(skip=skip, limit=limit)


@router.get("/admin", response_model=list[EventResponse])
def list_events_admin(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[Event]:
    return EventService(db).list_all_for_admin()


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = Query(default=None),
    venue: str | None = Query(default=None),
    category: str | None = Query(default=None),
    start_date: datetime | date | None = Query(default=None),
    end_date: datetime | date | None = Query(default=None),
    min_price: Decimal | None = Query(default=None),
    max_price: Decimal | None = Query(default=None),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Event]:
    return EventService(db).search_events(
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: uuid.UUID,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Event:
    return EventService(db).get_event(event_id)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: uuid.UUID,
    payload: EventUpdateRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Event:
    return EventService(db).update_event(event_id, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: uuid.UUID,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    EventService(db).delete_event(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: uuid.UUID,
    payload: AddSeatsRequest,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Event:
    return EventService(db).add_seats(event_id, payload)
