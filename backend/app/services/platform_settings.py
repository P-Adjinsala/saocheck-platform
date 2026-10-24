from sqlalchemy.orm import Session

from app.models.settings import AppSetting
from app.schemas.settings import PlatformSettings

KEY = "platform"


def get_platform_settings(db: Session) -> PlatformSettings:
    record = db.get(AppSetting, KEY)
    return PlatformSettings.model_validate(record.value if record else {})


def save_platform_settings(db: Session, values: PlatformSettings, user_id: str) -> PlatformSettings:
    record = db.get(AppSetting, KEY)
    if record is None:
        record = AppSetting(key=KEY, value={})
        db.add(record)
    record.value = values.model_dump()
    record.updated_by = user_id
    db.commit()
    return values
