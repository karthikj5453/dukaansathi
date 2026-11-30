# R2 submission checklist

## Code on GitHub
- [ ] Create a **public** repository and push this project to its default branch.
- [ ] Confirm `Dockerfile`, `docker-compose.yml`, `.env.example` and `README.md` are present.
- [ ] Confirm `docker compose up --build` starts the app and exposes port 3000.
- [ ] Ask a teammate to clone the repository and run it from a clean machine.
- [ ] Confirm no `.env`, API key or local SQLite database is committed.

## Demo video (YouTube, 3 minutes or less)
- [ ] Record an actual microphone interaction in Chrome on localhost or HTTPS.
- [ ] Show the interpreted command and before/after confirmation.
- [ ] Show the inventory updating after confirmation.
- [ ] Generate a budget-aware purchase basket and approve it.
- [ ] State that supplier quotations and stock are demo data and no live order is transmitted.
- [ ] Publish as Public or Unlisted and copy the YouTube URL.

## Pitch deck (PDF)
- [x] Problem and solution.
- [x] Intended users and sourced national reach estimate.
- [x] Voice, model/service dependencies and fallback plan.
- [x] First-user launch plan and pilot metrics.

## Optional live link
- [ ] Deploy the app on a service you control and verify microphone access over HTTPS.
- [ ] Confirm the deployed app still has a text fallback and uses persistent storage if needed.

## Prototype limitations to disclose
- Current speech recognition uses the browser Web Speech API; support and recognition quality vary.
- The parser supports a small sample product catalogue and common English/Hinglish/selected Devanagari commands; it is not production-grade multilingual ASR.
- Stock and supplier offers are sample data. No live supplier, payment or telephony integration is connected.
- Approving a plan records a demo order only; it does not purchase goods or change on-hand stock.
