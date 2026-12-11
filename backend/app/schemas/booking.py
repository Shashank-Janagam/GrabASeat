from datetime import datetime
from decimal import Decimal
import uuid

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.event import StrictWholeInt


class BookingCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tickets: StrictWholeInt = Field(ge=1)


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    event_id: uuid.UUID
    event_name: str
    event_code: str
    venue: str
    event_starts_at: datetime
    tickets: int
    unit_price_at_booking: Decimal
    total_price: Decimal
    status: str
    booked_at: datetime
    cancelled_at: datetime | None
    can_cancel: bool
