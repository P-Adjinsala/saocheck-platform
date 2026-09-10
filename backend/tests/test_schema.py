from app.core.database import Base
import app.models  # noqa: F401


def test_expected_tables_exist():
    expected = {"users", "sources", "contents", "claims", "investigations", "evidence", "ai_analyses", "alerts", "fact_checks"}
    assert expected.issubset(set(Base.metadata.tables))
