from datetime import date, datetime
from decimal import Decimal
import re
from typing import Annotated, Any
import uuid

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator

ALLOWED_CATEGORIES: dict[str, str] = {
    "concert": "Concert",
    "conference": "Conference",
    "sports": "Sports",
    "theatre": "Theatre",
    "workshop": "Workshop",
    "festival": "Festival",
    "comedy": "Comedy",
}

EVENT_CODE_PATTERN = re.compile(r"^[A-Z0-9_-]+$")


def _reject_non_strict_int(value: Any) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("Value must be a whole integer (booleans, decimals, and strings are not allowed).")
    return value


StrictWholeInt = Annotated[int, BeforeValidator(_reject_non_strict_int)]


def _normalize_event_code(value: str) -> str:
    cleaned = value.strip().upper()
    if not cleaned or not EVENT_CODE_PATTERN.match(cleaned):
        raise ValueError(
            "Event code must be non-empty and contain only letters, numbers, hyphens, or underscores."
        )
    return cleaned


def _normalize_category(value: str) -> str:
    cleaned = value.strip().lower()
    canonical = ALLOWED_CATEGORIES.get(cleaned)
    if canonical is None:
        allowed = ", ".join(ALLOWED_CATEGORIES.values())
        raise ValueError(f"Category must be one of: {allowed}.")
    return canonical


def _validate_tz_aware(value: datetime) -> datetime:
    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("Timestamp must be timezone-aware.")
    return value


class EventBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    event_code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=60)
    description: str | None = Field(default=None, max_length=2000)
    image_url: str | None = Field(default=None, max_length=500)
    starts_at: datetime
    ticket_price: Decimal = Field(ge=Decimal("0.00"), decimal_places=2, max_digits=10)
    seats_available: StrictWholeInt = Field(ge=0)

    @field_validator("event_code")
    @classmethod
    def validate_event_code(cls, value: str) -> str:
        return _normalize_event_code(value)

    @field_validator("name", "venue")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field must not be blank.")
        return cleaned

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return _normalize_category(value)

    @field_validator("starts_at")
    @classmethod
    def validate_starts_at(cls, value: datetime) -> datetime:
        return _validate_tz_aware(value)


class EventCreateRequest(EventBase):
    pass


class EventUpdateRequest(EventBase):
    expected_updated_at: datetime | None = None

    @field_validator("expected_updated_at")
    @classmethod
    def validate_version(cls, value: datetime | None) -> datetime | None:
        return _validate_tz_aware(value) if value is not None else None


class AddSeatsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    seats: StrictWholeInt = Field(ge=1)


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    event_code: str
    name: str
    venue: str
    category: str
    description: str | None
    image_url: str | None
    starts_at: datetime
    ticket_price: Decimal
    seats_available: int
    created_at: datetime
    updated_at: datetime


class EventSearchParams(BaseModel):
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: datetime | date | None = None
    end_date: datetime | date | None = None
    min_price: Decimal | None = Field(default=None, ge=Decimal("0.00"))
    max_price: Decimal | None = Field(default=None, ge=Decimal("0.00"))
