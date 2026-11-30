# Demo video script (target: 2 minutes 20 seconds)

**0:00–0:15 — Context**  
“DukaanSaathi is a voice-first inventory and procurement copilot for kirana stores. We are demonstrating one flow: speak a stock update, confirm it, and prepare a budget-aware replenishment plan.”

**0:15–0:45 — Voice stock update**  
Show the dashboard. Tap the mic and say: “Aaj 5 packet Maggi aaye.” If browser recognition is unavailable, use the sample chip or type the same command. Show the interpreted action and before/after stock. Confirm it. Point to the updated inventory and recent activity.

**0:45–1:10 — Query and current state**  
Point out the low-stock count and inventory statuses. Explain that the app uses seeded sample data and the same screen refreshes from the local database after a confirmed movement.

**1:10–1:55 — Procurement plan**  
Set the budget to ₹10,000 and click “Generate purchase plan.” Walk through the recommended items, supplier, unit price and subtotal. Explain that the recommendation uses reorder levels and illustrative supplier offers, and that exact arithmetic and budget enforcement run in the backend.

**1:55–2:15 — Approval gate**  
Click “Approve this plan.” Show the order ID and activity log. State clearly: “This prototype records the approved purchase order; it does not send a live order to a supplier.”

**2:15–2:25 — Close**  
“DukaanSaathi helps shopkeepers spend less time managing stock and make more informed purchasing decisions, while every important action stays under their control.”

## Recording checklist

- Use Chrome on localhost or HTTPS and grant microphone permission.
- Test the exact demo phrases before recording.
- Reset the demo database if you want the original sample stock. Delete the Docker volume with `docker compose down -v` (this removes saved demo transactions and orders).
- Show at least one actual voice capture if browser speech recognition is available. If it is not, disclose that the text fallback uses the same working flow.
