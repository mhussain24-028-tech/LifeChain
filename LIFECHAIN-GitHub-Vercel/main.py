from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="LIFECHAIN Cloud HQ API", version="1.0.0")

# In-memory ring buffer for synced telemetry (resets on serverless cold start; swap for PostgreSQL/Supabase in V2)
SYNCED_LOGS: deque = deque(maxlen=500)


class TelemetryRecord(BaseModel):
    ts: str
    device_id: str = "TRUCK-GHY-01"
    crop: str = "Tomato"
    z1_online: bool = False
    seq: int = 0
    z1_temp: float = 0.0
    z1_hum: float = 0.0
    z1_pres: float = 1013.2
    z1_voc: int = 100
    z1_shock: float = 0.0
    z1_bat_v: float = 0.0
    z1_bat_pct: int = 0
    z2_valid: bool = False
    z2_temp: float = 0.0
    z2_hum: float = 0.0
    q10_rate: float = 1.0
    rul_hours: float = 0.0
    freshness_pct: float = 100.0
    status: str = "SAFE"
    muted: bool = False


class SyncBatch(BaseModel):
    records: List[TelemetryRecord] = Field(default_factory=list)


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "service": "LIFECHAIN Cloud HQ",
        "stored_records": len(SYNCED_LOGS),
        "server_time": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/sync")
def sync_telemetry(batch: SyncBatch):
    received = 0
    for rec in batch.records:
        SYNCED_LOGS.append(rec.model_dump())
        received += 1
    return {
        "ok": True,
        "synced_count": received,
        "total_cloud_records": len(SYNCED_LOGS),
        "synced_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/telemetry")
def get_telemetry(limit: int = 50):
    items = list(SYNCED_LOGS)[-max(1, min(limit, 500)) :]
    latest: Optional[dict] = items[-1] if items else None
    return {
        "total": len(SYNCED_LOGS),
        "latest": latest,
        "records": items,
    }


@app.get("/")
def serve_index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/sw.js")
def serve_sw():
    return FileResponse(
        STATIC_DIR / "sw.js",
        media_type="application/javascript",
        headers={"Cache-Control": "no-cache, no-store, must-revalidate"},
    )


@app.get("/manifest.json")
def serve_manifest():
    return FileResponse(STATIC_DIR / "manifest.json", media_type="application/manifest+json")


app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
