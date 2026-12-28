#!/bin/bash
# Builds this version and the published one (a checked-out folder), points each page at the other's rooms server, and plays through tests/versions.mjs.
set -e; cd "$(dirname "$0")/.."; O=$1; T=$(mktemp -d); trap 'kill $P 2>/dev/null; rm -rf $T' EXIT
VITE_ROOMS_URL=http://localhost:8951 npx vite build --outDir $T/new --emptyOutDir >/dev/null 2>&1; (cd $O && VITE_ROOMS_URL=http://localhost:8952 npx vite build --outDir $T/old --emptyOutDir >/dev/null 2>&1)
export TEST_FAST=1; P=""; run() { PORT=$1 DIST_DIR=$2 ALLOWED_ORIGINS=http://localhost:8953,http://localhost:8954 node $3 >/dev/null 2>&1 & P="$P $!"; }
run 8951 $T/old $O/dist-server/index.js; run 8952 $PWD/dist dist-server/index.js; for p in "8953 new" "8954 old"; do set -- $p; python3 -m http.server $1 -d $T/$2 >/dev/null 2>&1 & P="$P $!"; done; sleep 2
node tests/versions.mjs http://localhost:8952/ http://localhost:8953/ http://localhost:8954/
