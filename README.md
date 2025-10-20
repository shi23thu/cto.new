Watched Items Dashboard (Polling, Notifications, Rate-limit UX)

Overview
- Periodic polling for watched items every 30–60 seconds with jitter
- Exponential backoff on errors (network, server, rate-limit)
- Recomputes forecast/advice on each update
- Toast notifications when advice changes
- Shows API quota usage and helpful tips; visible error states across UI

How to run
- Open index.html in a modern browser. No build or server required.

Key files
- index.html: App shell and containers
- styles.css: Minimal styling for cards, toasts, and usage bar
- src/main.js: App bootstrap, store, poller wiring
- src/poller.js: Poller with jitter and exponential backoff
- src/state.js: Tiny observable store
- src/mockApi.js: Mock API with quota and random errors
- src/advice.js: Simple heuristic to compute advice (buy/sell/hold)
- src/notifications.js: Toast system
- src/ui.js: Rendering functions for items, status, usage, and errors

Notes
- Base delay is 30 seconds with up to 30 seconds jitter (30–60s). On success, delay resets. On error, delay doubles up to 10 minutes.
- Rate-limit errors set remaining quota to 0 immediately in the UI and trigger backoff.
- Advice change toasts include the previous and next advice.
