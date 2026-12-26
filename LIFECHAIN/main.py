from collections import deque
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Optional
import uuid

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="LIFECHAIN Freshness Platform API", version="4.0.0")

SYNCED_LOGS: deque = deque(maxlen=600)

PLANS = {
    "basic":    {"name": "Basic Kit",    "nodes": 3,  "monthly": 299, "annual": 2999},
    "standard": {"name": "Standard Kit", "nodes": 6,  "monthly": 499, "annual": 4999},
    "fleet":    {"name": "Fleet Pro",    "nodes": 12, "monthly": 899, "annual": 8999},
}


def _iso_offset(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


OPERATORS: Dict[str, dict] = {
    "LC-GHY-101": {
        "login_id": "LC-GHY-101",
        "pin": "1234",
        "partner": "Assam Fresh Agro Logistics",
        "hub": "Guwahati Fancy Bazar Hub",
        "route": "Guwahati → Jorhat Mandi",
        "vehicle": "AS-01-LC-4821",
        "plan_key": "standard",
        "plan_name": "Standard Kit",
        "nodes_limit": 6,
        "expires_at": _iso_offset(26),
        "billing_cycle": "Monthly",
        "invoices": [
            {"id": "INV-LC-2026-1041", "date": "2026-11-26", "plan": "Standard Kit (Monthly)", "amount": 499, "method": "UPI", "status": "Paid"},
            {"id": "INV-LC-2026-0892", "date": "2026-10-26", "plan": "Standard Kit (Monthly)", "amount": 499, "method": "UPI", "status": "Paid"},
        ],
    },
    "LC-NER-204": {
        "login_id": "LC-NER-204",
        "pin": "2026",
        "partner": "Brahmaputra Growers Co-op",
        "hub": "Guwahati → Siliguri Route",
        "route": "Guwahati → Siliguri Mandi",
        "vehicle": "AS-01-NR-9042",
        "plan_key": "fleet",
        "plan_name": "Fleet Pro",
        "nodes_limit": 12,
        "expires_at": _iso_offset(2),
        "billing_cycle": "Annual",
        "invoices": [
            {"id": "INV-LC-2025-8810", "date": "2025-12-28", "plan": "Fleet Pro (Annual)", "amount": 8999, "method": "Card", "status": "Paid"},
        ],
    },
    "LC-KMT-309": {
        "login_id": "LC-KMT-309",
        "pin": "9999",
        "partner": "Kamrup Mandi Traders",
        "hub": "Rangia Aggregation Center",
        "route": "Rangia → Pamohi Mandi",
        "vehicle": "AS-25-KM-3091",
        "plan_key": "basic",
        "plan_name": "Basic Kit",
        "nodes_limit": 3,
        "expires_at": _iso_offset(-1),
        "billing_cycle": "Monthly",
        "invoices": [
            {"id": "INV-LC-2026-0719", "date": "2026-11-25", "plan": "Basic Kit (Monthly)", "amount": 299, "method": "UPI", "status": "Paid"},
        ],
    },
}


class LoginRequest(BaseModel):
    login_id: str
    pin: str


class RegisterRequest(BaseModel):
    login_id: str
    pin: str
    partner: str
    hub: str = "Guwahati Hub"
    plan_key: str = "standard"


class RenewRequest(BaseModel):
    login_id: str
    plan_key: str = "standard"
    cycle: str = "monthly"
    payment_method: str = "UPI"
    upi_id: Optional[str] = None


class TelemetryRecord(BaseModel):
    ts: str
    operator_id: str = "LC-GHY-101"
    device_id: str = "AS-01-LC-4821"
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


def _public_operator(op: dict) -> dict:
    exp = datetime.fromisoformat(op["expires_at"])
    now = datetime.now(timezone.utc)
    secs_left = int((exp - now).total_seconds())
    days_left = secs_left / 86400.0
    sub_status = "EXPIRED" if secs_left <= 0 else ("EXPIRING" if days_left <= 3.0 else "ACTIVE")
    return {
        "login_id": op["login_id"],
        "partner": op["partner"],
        "hub": op["hub"],
        "route": op["route"],
        "vehicle": op["vehicle"],
        "plan_key": op["plan_key"],
        "plan_name": op["plan_name"],
        "nodes_limit": op["nodes_limit"],
        "expires_at": op["expires_at"],
        "billing_cycle": op["billing_cycle"],
        "sub_status": sub_status,
        "seconds_left": max(0, secs_left),
        "invoices": op.get("invoices", []),
    }


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "service": "LIFECHAIN Cloud",
        "stored_records": len(SYNCED_LOGS),
        "server_time": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/auth/login")
def login(req: LoginRequest):
    uid = req.login_id.strip().upper()
    op = OPERATORS.get(uid)
    if not op or op["pin"] != req.pin.strip():
        raise HTTPException(status_code=401, detail="Invalid Login ID or PIN.")
    return {"ok": True, "operator": _public_operator(op)}


@app.post("/api/auth/register")
def register(req: RegisterRequest):
    uid = req.login_id.strip().upper()
    if not uid or len(req.pin.strip()) < 4:
        raise HTTPException(status_code=400, detail="Valid Login ID and 4-digit PIN required.")
    plan = PLANS.get(req.plan_key, PLANS["standard"])
    OPERATORS[uid] = {
        "login_id": uid,
        "pin": req.pin.strip(),
        "partner": req.partner.strip() or "Registered Agri Partner",
        "hub": req.hub.strip() or "Guwahati Hub",
        "route": f"{req.hub.strip() or 'Guwahati'} → Local Mandi",
        "vehicle": uid,
        "plan_key": req.plan_key if req.plan_key in PLANS else "standard",
        "plan_name": plan["name"],
        "nodes_limit": plan["nodes"],
        "expires_at": _iso_offset(14),
        "billing_cycle": "14-Day Trial",
        "invoices": [
            {
                "id": f"INV-TRIAL-{uuid.uuid4().hex[:5].upper()}",
                "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                "plan": f"{plan['name']} (14-Day Pilot)",
                "amount": 0,
                "method": "Trial",
                "status": "Active",
            }
        ],
    }
    return {"ok": True, "operator": _public_operator(OPERATORS[uid])}


@app.post("/api/subscription/renew")
def renew_subscription(req: RenewRequest):
    uid = req.login_id.strip().upper()
    op = OPERATORS.get(uid)
    plan = PLANS.get(req.plan_key, PLANS["standard"])
    add_days = 365 if req.cycle == "annual" else 30
    amount = plan["annual"] if req.cycle == "annual" else plan["monthly"]
    now = datetime.now(timezone.utc)

    invoice = {
        "id": f"INV-LC-{now.strftime('%Y')}-{uuid.uuid4().hex[:4].upper()}",
        "date": now.strftime("%Y-%m-%d"),
        "plan": f"{plan['name']} ({'Annual' if req.cycle == 'annual' else 'Monthly'})",
        "amount": amount,
        "method": req.payment_method,
        "status": "Paid",
    }

    if op:
        current_exp = datetime.fromisoformat(op["expires_at"])
        base = current_exp if current_exp > now else now
        op["plan_key"] = req.plan_key if req.plan_key in PLANS else "standard"
        op["plan_name"] = plan["name"]
        op["nodes_limit"] = plan["nodes"]
        op["expires_at"] = (base + timedelta(days=add_days)).isoformat()
        op["billing_cycle"] = "Annual" if req.cycle == "annual" else "Monthly"
        op["invoices"].insert(0, invoice)
        return {"ok": True, "invoice": invoice, "operator": _public_operator(op)}

    return {
        "ok": True,
        "invoice": invoice,
        "expires_at": (now + timedelta(days=add_days)).isoformat(),
        "plan_key": req.plan_key,
        "plan_name": plan["name"],
        "nodes_limit": plan["nodes"],
    }


@app.post("/api/sync")
def sync_telemetry(batch: SyncBatch):
    for rec in batch.records:
        SYNCED_LOGS.append(rec.model_dump())
    return {
        "ok": True,
        "synced_count": len(batch.records),
        "total_cloud_records": len(SYNCED_LOGS),
        "synced_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/telemetry")
def get_telemetry(limit: int = 50, operator_id: Optional[str] = None):
    items = list(SYNCED_LOGS)
    if operator_id:
        uid = operator_id.strip().upper()
        items = [r for r in items if r.get("operator_id", "").upper() == uid]
    items = items[-max(1, min(limit, 500)) :]
    return {"total": len(items), "latest": items[-1] if items else None, "records": items}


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
