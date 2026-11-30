# Pitch deck content outline — DukaanSaathi

## 1. Problem and solution
Small kirana owners often rely on memory, handwritten notes, manual counts and supplier bills. This makes it hard to see low stock, expiry risk and what to buy next. DukaanSaathi lets a merchant speak stock movements, confirm updates, and generate a budget-aware purchase plan from current stock and supplier quotations.

## 2. Who it is for and potential reach
Initial users: owner-operated kirana and neighbourhood general stores in India that manage a broad catalogue without dedicated inventory staff. Validate the reachable market through local merchant interviews and pilots. Do not equate a national store-count estimate with immediately addressable customers.

## 3. What it depends on
The prototype uses browser Web Speech API for speech recognition and browser speech synthesis for spoken responses. Recognition support and quality vary by browser/device/language. If unavailable, the text command field uses the same backend workflow. The prototype requires no hosted AI key. Future production options include evaluating Indian-language ASR/TTS providers and OCR/document extraction. Keep provider adapters replaceable, benchmark accuracy and latency, cache catalogue data, and retain text/manual correction fallbacks. Inventory arithmetic and budget validation remain deterministic backend logic.

## 4. Launch plan
Start with 10–15 nearby kirana owners, observe how they currently record stock and orders, and pilot the voice update + purchase recommendation workflow. Measure stock-record accuracy, time spent on stock checks, stockout frequency, expiry loss and recommendation acceptance. Improve the catalogue and language coverage from observed phrases. Expand through local wholesalers/distributors and kirana associations only after pilot value is demonstrated.

## Prototype honesty
This build uses sample inventory and illustrative supplier offers. It does not yet connect to live suppliers, payment rails, external LLMs, or automated calls. Purchase approval records a demo order only.
