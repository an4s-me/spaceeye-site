# عقل ضد عقل — SPACE EYE

Arabic IQ game + quiz show: solo IQ test, team duel, and «المسابقة الكبرى» with a TV host screen and phones joining by QR.

- `public/index.html`: the whole game (single file).
- `server.js`: serves the page and relays room presence over WebSocket (`/ws?room=…`), so players on different phones join the same room.
- Health check: `/healthz`.

Run locally: `npm install && npm start`, then open http://localhost:10000
