from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str
    APP_ENV: str = "development"

    JWT_SECRET_KEY: str = "local-dev-only-change-in-production-secret-key-32bytes"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    DEMO_MODE: bool = True
    DEMO_ADMIN_NAME: str = "GrabASeat Admin"
    DEMO_ADMIN_EMAIL: str = "admin@grabaseat.com"
    DEMO_ADMIN_PASSWORD: str = "AdminPass123!"
    DEMO_CUSTOMER_NAME: str = "Alex Rivera"
    DEMO_CUSTOMER_EMAIL: str = "customer@grabaseat.com"
    DEMO_CUSTOMER_PASSWORD: str = "CustomerPass123!"

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        if self.APP_ENV == "production":
            if (
                not self.JWT_SECRET_KEY
                or self.JWT_SECRET_KEY.startswith("local-dev-only")
                or len(self.JWT_SECRET_KEY) < 32
            ):
                raise ValueError(
                    "JWT_SECRET_KEY must be explicitly set to a strong secret (>= 32 chars) in production."
                )
        return self


settings = Settings()
