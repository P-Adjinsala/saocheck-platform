from app.schemas.auth import UserCreate


def test_user_create_accepts_valid_payload():
    user = UserCreate(full_name="Test User", email="test@example.com", password="password123", role="analyst")
    assert user.email == "test@example.com"
    assert user.role == "analyst"
