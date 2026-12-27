# عقل ضد عقل | SPACE EYE

Arabic quiz show for a TV and the players' phones: 17 rounds, two teams, a host on the same screen or on his own phone, an audience on their phones, a solo IQ test and a thinking academy.

- `public/index.html`: the whole game in one file (built from the sources in the SPACE EYE workspace, `iq/v2` + `build.py`).
- `public/fonts/`, icons, `og.jpg`, `site.webmanifest`, `licenses.txt`, `404.html`: static files served from here, nothing from other sites.
- `server.js`: serves the page and relays WebSocket messages between the members of a room (`/ws?room=…`). Nothing is stored; a room lives in memory only.
- Health check: `/healthz` answers `ok <build id>`; the same id is printed at start. The id is the first 10 characters of the SHA-256 of `public/index.html`.

Environment (all optional): `PORT`, `PUB_DIR`, `MAX_IP` (open sockets per address, default 220). No secrets are needed.

Run locally: `npm ci && npm start`, then open http://localhost:10000

Roll back: revert the last commit on the `aql` branch and push; the service deploys it by itself.
