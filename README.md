# DukaanSaathi — Voice-first inventory & procurement prototype

A self-contained prototype for Indian kirana stores. Speak a stock update, review the interpreted action, confirm it, then generate a budget-aware replenishment basket and approve a demo purchase order.

## Run with Docker

```bash
docker compose up --build
```

Open **http://localhost:3000**. No API key, `.env` file, external database, or cloud account is required. The SQLite database is persisted in a Docker named volume.

To use a different local port, copy `.env.example` to `.env` and change `APP_PORT`.

## Run locally without Docker

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 3000
```

## The one end-to-end flow

1. Tap the microphone and say a stock movement, for example **“Aaj 5 packet Maggi aaye”** or **“Chawal ke 5 kilo bik gaye.”**
2. DukaanSaathi interprets product, quantity and movement, then shows the before/after stock for confirmation.
3. Confirm the update. The inventory and activity log update from the SQLite database.
4. Set a purchase budget and generate a replenishment plan based on current stock, reorder levels and sample supplier offers.
5. Review and approve the basket. The app records a demo purchase order; it does not contact a supplier or change on-hand stock.

Try the sample chips if microphone access is unavailable.

## Voice support and limitations

- The browser microphone uses the Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) and browser speech synthesis. These are browser capabilities, not a hosted AI speech service.
- Speech recognition support and language quality vary by browser, device and language. Chrome-based browsers generally provide the best test path; use `http://localhost` or HTTPS and grant microphone permission.
- The product and command parser is deliberately deterministic for this prototype. It supports a small seeded catalogue and common English, Hinglish and selected Devanagari stock phrases (for example, “आज पाँच पैकेट मैगी आए”). It does not claim production-grade Indic speech understanding.
- If live speech recognition is unavailable, use the text command box; the same backend flow runs.
- Supplier prices and stock levels are sample data. No live supplier, UPI, telephony or external AI integration is connected.

## Prototype architecture

- **Frontend:** HTML, CSS and JavaScript; microphone and speech output in the browser.
- **API:** FastAPI endpoints for interpreting commands, recording movements, producing a recommendation and approving a demo order.
- **Data:** SQLite; exact stock and budget arithmetic is performed by Python, not an LLM.
- **Safety gate:** Every stock change requires confirmation. Purchase approval is explicit. Approving a demo order records an order but does not transmit it to a supplier.

## Run tests

```bash
python -m unittest discover -s tests -v
```

## Useful routes

- `GET /health` — health check
- `GET /api/dashboard` — products, activity and summary metrics
- `POST /api/interpret` — parse a stock command
- `POST /api/movements` — save a confirmed stock movement
- `POST /api/recommendation` — build a basket within a budget
- `POST /api/orders/approve` — record an approved demo order

## R1/R2 handoff

The app intentionally demonstrates one coherent voice-first flow rather than the full DukaanSaathi vision. Keep the demo video, code and pitch deck aligned with this working build. The initial prototype has no required secrets and starts with seeded sample data.
