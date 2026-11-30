from __future__ import annotations

import json
import os
import re
import sqlite3
import uuid
import unicodedata
from contextlib import contextmanager
from typing import Iterator
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DB_PATH = Path(os.getenv("DATABASE_PATH", DATA_DIR / "dukaan.db"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="DukaanSaathi", version="0.1.0", description="Voice-first inventory and procurement copilot")
app.mount("/static", StaticFiles(directory=ROOT / "app" / "static"), name="static")

SEED_PRODUCTS = [
    {"name": "Maggi Noodles", "aliases": ["maggi", "noodles", "मैगी"], "unit": "packets", "stock": 12, "reorder": 18, "target": 40, "expiry": None, "offers": [{"supplier": "Shree Traders", "price": 12.2, "moq": 10, "days": 1}, {"supplier": "Metro Wholesale", "price": 11.8, "moq": 24, "days": 2}]},
    {"name": "Amul Milk", "aliases": ["amul milk", "milk", "doodh", "अमूल दूध", "दूध"], "unit": "packets", "stock": 6, "reorder": 12, "target": 30, "expiry": "2026-12-02", "offers": [{"supplier": "Dairy Direct", "price": 25.0, "moq": 6, "days": 1}, {"supplier": "Shree Traders", "price": 26.0, "moq": 12, "days": 1}]},
    {"name": "Rice", "aliases": ["rice", "chawal", "चावल"], "unit": "kg", "stock": 35, "reorder": 20, "target": 60, "expiry": None, "offers": [{"supplier": "Shree Traders", "price": 58.0, "moq": 5, "days": 1}, {"supplier": "Grain House", "price": 55.5, "moq": 25, "days": 2}]},
    {"name": "Cooking Oil", "aliases": ["cooking oil", "oil", "tel", "तेल"], "unit": "litres", "stock": 10, "reorder": 15, "target": 30, "expiry": None, "offers": [{"supplier": "Shree Traders", "price": 132.0, "moq": 5, "days": 1}, {"supplier": "Metro Wholesale", "price": 128.0, "moq": 12, "days": 2}]},
    {"name": "Sugar", "aliases": ["sugar", "cheeni", "चीनी"], "unit": "kg", "stock": 18, "reorder": 15, "target": 40, "expiry": None, "offers": [{"supplier": "Grain House", "price": 43.0, "moq": 10, "days": 2}]},
    {"name": "Wheat Flour", "aliases": ["atta", "wheat flour", "flour", "आटा"], "unit": "kg", "stock": 14, "reorder": 20, "target": 50, "expiry": None, "offers": [{"supplier": "Grain House", "price": 34.0, "moq": 10, "days": 2}, {"supplier": "Shree Traders", "price": 35.0, "moq": 5, "days": 1}]},
    {"name": "Biscuits", "aliases": ["biscuit", "biscuits", "बिस्किट"], "unit": "packs", "stock": 9, "reorder": 15, "target": 35, "expiry": "2027-01-15", "offers": [{"supplier": "Shree Traders", "price": 8.5, "moq": 10, "days": 1}, {"supplier": "Metro Wholesale", "price": 8.1, "moq": 30, "days": 2}]},
    {"name": "Bath Soap", "aliases": ["soap", "sabun", "साबुन"], "unit": "pieces", "stock": 25, "reorder": 10, "target": 30, "expiry": None, "offers": [{"supplier": "Metro Wholesale", "price": 29.0, "moq": 6, "days": 2}]},
]

NUMBER_WORDS = {
    "ek": 1, "one": 1, "do": 2, "two": 2, "teen": 3, "three": 3,
    "char": 4, "chaar": 4, "four": 4, "paanch": 5, "panch": 5, "five": 5,
    "cheh": 6, "chhe": 6, "six": 6, "saat": 7, "seven": 7, "aath": 8,
    "eight": 8, "nau": 9, "nine": 9, "das": 10, "ten": 10,
    "barah": 12, "pandrah": 15, "bees": 20, "twenty": 20,
    "pachees": 25, "tees": 30, "thirty": 30, "pachas": 50,
    "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5,
    "छह": 6, "छः": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
    "बारह": 12, "पंद्रह": 15, "बीस": 20, "पच्चीस": 25, "तीस": 30, "पचास": 50,
}


@contextmanager
def connect() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        with conn:
            yield conn
    finally:
        conn.close()


def init_db() -> None:
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            aliases TEXT NOT NULL,
            unit TEXT NOT NULL,
            stock REAL NOT NULL,
            reorder_level REAL NOT NULL,
            target_stock REAL NOT NULL,
            expiry_date TEXT,
            supplier_offers TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS movements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL REFERENCES products(id),
            movement_type TEXT NOT NULL,
            quantity REAL NOT NULL,
            before_stock REAL NOT NULL,
            after_stock REAL NOT NULL,
            note TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS purchase_orders (
            id TEXT PRIMARY KEY,
            budget REAL NOT NULL,
            total REAL NOT NULL,
            status TEXT NOT NULL,
            items_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        """)
        count = db.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        if count == 0:
            for p in SEED_PRODUCTS:
                db.execute(
                    "INSERT INTO products(name,aliases,unit,stock,reorder_level,target_stock,expiry_date,supplier_offers) VALUES(?,?,?,?,?,?,?,?)",
                    (p["name"], json.dumps(p["aliases"]), p["unit"], p["stock"], p["reorder"], p["target"], p["expiry"], json.dumps(p["offers"])),
                )


@app.on_event("startup")
def startup() -> None:
    init_db()


class InterpretRequest(BaseModel):
    text: str = Field(min_length=2, max_length=300)


class MovementRequest(BaseModel):
    product_id: int
    quantity: float = Field(gt=0, le=100000)
    movement_type: Literal["in", "out", "set"]
    note: str = Field(default="Voice update", max_length=300)


class RecommendationRequest(BaseModel):
    budget: float = Field(gt=0, le=10000000)


class ApproveOrderRequest(BaseModel):
    budget: float = Field(gt=0, le=10000000)
    items: list[dict]


def products_from_db() -> list[dict]:
    with connect() as db:
        rows = db.execute("SELECT * FROM products ORDER BY name").fetchall()
    output = []
    for row in rows:
        item = dict(row)
        item["aliases"] = json.loads(item.pop("aliases"))
        item["supplier_offers"] = json.loads(item.pop("supplier_offers"))
        output.append(item)
    return output


def dashboard_payload() -> dict:
    products = products_from_db()
    low = [p for p in products if p["stock"] <= p["reorder_level"]]
    expiring = [p for p in products if p["expiry_date"]]
    with connect() as db:
        recent = db.execute("""SELECT m.*, p.name, p.unit FROM movements m JOIN products p ON p.id=m.product_id ORDER BY m.id DESC LIMIT 6""").fetchall()
        orders = db.execute("SELECT id,total,status,created_at FROM purchase_orders ORDER BY created_at DESC LIMIT 3").fetchall()
    return {
        "products": products,
        "low_stock_count": len(low),
        "low_stock_value": round(sum(max(0, p["target_stock"] - p["stock"]) * min(o["price"] for o in p["supplier_offers"]) for p in low), 2),
        "expiring": expiring,
        "recent": [dict(r) for r in recent],
        "orders": [dict(r) for r in orders],
    }


def find_product(text: str, products: list[dict]) -> dict | None:
    normal = "".join(ch if (ch.isalnum() or ch.isspace() or unicodedata.category(ch).startswith("M")) else " " for ch in text.lower())
    aliases = []
    for p in products:
        for alias in p["aliases"] + [p["name"].lower()]:
            aliases.append((alias.lower(), p))
    for alias, product in sorted(aliases, key=lambda x: len(x[0]), reverse=True):
        if f" {alias} " in f" {normal} ":
            return product
    return None


def find_quantity(text: str) -> float | None:
    devanagari_digits = str.maketrans("०१२३४५६७८९", "0123456789")
    normalized = text.translate(devanagari_digits).lower()
    match = re.search(r"(?<![a-z])([0-9]+(?:\.[0-9]+)?)(?![a-z])", normalized)
    if match:
        return float(match.group(1))
    tokens = normalized.split()
    for token in tokens:
        if token in NUMBER_WORDS:
            return float(NUMBER_WORDS[token])
    return None


def parse_command(text: str) -> dict:
    products = products_from_db()
    product = find_product(text, products)
    normalized = text.lower()
    if not product:
        return {"ok": False, "message": "I couldn't identify the product. Try a name such as Maggi, milk, rice or atta."}
    quantity = find_quantity(text)
    if quantity is None:
        return {"ok": False, "message": f"I found {product['name']}, but not the quantity. Please say the number and unit."}
    if any(word in normalized for word in ["bache", "bacha", "left", "available", "stock is", "stock ab", "बचे", "बचा", "बची", "मौजूद"]):
        movement_type = "set"
        action = "Set current stock"
    elif any(word in normalized for word in ["bik", "bika", "sold", "sale", "nikle", "nikal gaye", "kam hue", "बिक", "बेचे", "बेचा", "निकले", "निकाल"]):
        movement_type = "out"
        action = "Record stock sold"
    elif any(word in normalized for word in ["aaye", "aaya", "aayi", "received", "add", "mila", "mile", "kharida", "purchase", "stock mein", "आए", "आया", "आई", "मिला", "मिले", "खरीदा", "खरीदे", "जोड़"]):
        movement_type = "in"
        action = "Add received stock"
    else:
        return {"ok": False, "message": "I found the product and quantity, but couldn't tell whether stock came in, went out, or this is the current count. Try 'aaye', 'bik gaye' or 'bache hain'."}
    return {
        "ok": True,
        "product_id": product["id"],
        "product_name": product["name"],
        "quantity": quantity,
        "unit": product["unit"],
        "movement_type": movement_type,
        "action": action,
        "source_text": text,
    }


@app.get("/")
def home() -> FileResponse:
    return FileResponse(ROOT / "app" / "static" / "index.html")


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "app": "DukaanSaathi", "mode": "local-demo"}


@app.get("/api/dashboard")
def get_dashboard() -> dict:
    return dashboard_payload()


@app.post("/api/interpret")
def interpret(request: InterpretRequest) -> dict:
    return parse_command(request.text)


@app.post("/api/movements")
def create_movement(request: MovementRequest) -> dict:
    with connect() as db:
        product = db.execute("SELECT * FROM products WHERE id=?", (request.product_id,)).fetchone()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        before = float(product["stock"])
        if request.movement_type == "in":
            after = before + request.quantity
        elif request.movement_type == "out":
            after = before - request.quantity
            if after < 0:
                raise HTTPException(status_code=400, detail=f"Only {before:g} {product['unit']} are recorded. This update would make stock negative.")
        else:
            after = request.quantity
        db.execute("UPDATE products SET stock=? WHERE id=?", (after, request.product_id))
        db.execute(
            "INSERT INTO movements(product_id,movement_type,quantity,before_stock,after_stock,note,created_at) VALUES(?,?,?,?,?,?,?)",
            (request.product_id, request.movement_type, request.quantity, before, after, request.note, datetime.now(timezone.utc).isoformat()),
        )
    return {"success": True, "before": before, "after": after, "dashboard": dashboard_payload()}


def build_recommendation(budget: float) -> dict:
    products = products_from_db()
    candidates = []
    for p in products:
        if p["stock"] <= p["reorder_level"]:
            best = min(p["supplier_offers"], key=lambda offer: offer["price"])
            needed = max(0, int(round(p["target_stock"] - p["stock"])))
            candidates.append({
                "product_id": p["id"], "name": p["name"], "unit": p["unit"],
                "current_stock": p["stock"], "reorder_level": p["reorder_level"],
                "recommended_qty": needed, "supplier": best["supplier"],
                "unit_price": best["price"], "moq": best["moq"], "delivery_days": best["days"],
                "urgency": round(p["stock"] / max(1, p["reorder_level"]), 3),
            })
    candidates.sort(key=lambda item: item["urgency"])
    chosen = []
    remaining = budget
    for item in candidates:
        qty = item["recommended_qty"]
        if qty < item["moq"]:
            continue
        full_cost = qty * item["unit_price"]
        if full_cost <= remaining:
            approved_qty = qty
        else:
            affordable = int(remaining // item["unit_price"])
            approved_qty = affordable if affordable >= item["moq"] else 0
        if approved_qty:
            row = {**item, "quantity": approved_qty, "line_total": round(approved_qty * item["unit_price"], 2), "reason": "Below reorder level; prioritised by stock coverage and best listed unit price."}
            chosen.append(row)
            remaining -= row["line_total"]
    total = round(sum(item["line_total"] for item in chosen), 2)
    return {"budget": round(budget, 2), "items": chosen, "total": total, "remaining": round(budget - total, 2), "count": len(chosen), "note": "Illustrative supplier offers and sample sales/stock records. Confirm availability and final prices before ordering."}


@app.post("/api/recommendation")
def recommendation(request: RecommendationRequest) -> dict:
    return build_recommendation(request.budget)


@app.post("/api/orders/approve")
def approve_order(request: ApproveOrderRequest) -> dict:
    items = request.items
    if not items:
        raise HTTPException(status_code=400, detail="There are no items to approve")
    total = 0.0
    for item in items:
        qty = float(item.get("quantity", 0))
        price = float(item.get("unit_price", 0))
        if qty <= 0 or price <= 0:
            raise HTTPException(status_code=400, detail="Invalid order quantity or price")
        total += qty * price
    total = round(total, 2)
    if total > request.budget + 0.001:
        raise HTTPException(status_code=400, detail="Purchase order exceeds the approved budget")
    order_id = "DS-" + uuid.uuid4().hex[:8].upper()
    created_at = datetime.now(timezone.utc).isoformat()
    with connect() as db:
        db.execute("INSERT INTO purchase_orders(id,budget,total,status,items_json,created_at) VALUES(?,?,?,?,?,?)", (order_id, request.budget, total, "Approved · awaiting supplier confirmation", json.dumps(items), created_at))
    return {"success": True, "order_id": order_id, "total": total, "status": "Approved · awaiting supplier confirmation", "message": "Purchase order prepared. No supplier order was transmitted in this prototype."}


@app.get("/api/orders")
def get_orders() -> dict:
    with connect() as db:
        rows = db.execute("SELECT * FROM purchase_orders ORDER BY created_at DESC").fetchall()
    return {"orders": [{**dict(row), "items": json.loads(row["items_json"])} for row in rows]}
