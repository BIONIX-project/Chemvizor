import json
from pathlib import Path

from app.api.routes import app

Path(__file__).resolve().parents[1].joinpath("openapi.json").write_text(
    json.dumps(app.openapi(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
