#!/bin/sh
set -eu

PORT=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory docs >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT INT TERM

until curl --silent --fail --output /dev/null "http://127.0.0.1:$PORT/"; do
  sleep 0.1
done

BASE_URL="http://127.0.0.1:$PORT/" npm test
