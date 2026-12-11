from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import TokenResponse, UserLoginRequest, UserRegisterRequest, UserResponse


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def register_customer(self, payload: UserRegisterRequest) -> User:
        if self.users.get_by_email(payload.email) is not None:
            raise ConflictError("An account with this email already exists.")

        password_hash = hash_password(payload.password)
        try:
            user = self.users.create(
                name=payload.name,
                email=payload.email,
                password_hash=password_hash,
                role="customer",
            )
            self.db.commit()
            self.db.refresh(user)
            return user
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError("An account with this email already exists.") from exc

    def login(self, payload: UserLoginRequest) -> TokenResponse:
        user = self.users.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedError("Invalid email or password.")

        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )
