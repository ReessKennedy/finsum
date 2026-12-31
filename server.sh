#!/bin/bash
set -u
cd "$(dirname "$0")" || exit 1
ROOT=$(pwd -P)
STATE="$ROOT/.server-state"
valid_server() {
  [ -f "$STATE" ] || return 1
  read -r PID PORT < "$STATE" || return 1
  [[ "$PID" =~ ^[0-9]+$ && "$PORT" =~ ^[0-9]+$ ]] || return 1
  kill -0 "$PID" 2>/dev/null || return 1
  ps -p "$PID" -o command= 2>/dev/null | grep -Fq "127.0.0.1:$PORT"
}
status() { if valid_server; then echo "Running at http://127.0.0.1:$PORT/ (PID $PID)."; else echo "Server is stopped."; fi; }
start() {
  if valid_server; then status; return; fi
  command -v php >/dev/null 2>&1 || { echo 'PHP is required but was not found.' >&2; return 1; }
  PORT=$(php -r '$s=stream_socket_server("tcp://127.0.0.1:0", $e, $m); if (!$s) {fwrite(STDERR, "$m\n"); exit(1);} echo substr(strrchr(stream_socket_get_name($s, false), ":"), 1);') || return 1
  php -S "127.0.0.1:$PORT" -t "$ROOT" > "$ROOT/.server.log" 2>&1 &
  PID=$!
  sleep 1
  if ! kill -0 "$PID" 2>/dev/null; then echo 'Server failed to start; see .server.log.' >&2; return 1; fi
  printf '%s %s\n' "$PID" "$PORT" > "$STATE"
  status
  echo "FinSum: http://127.0.0.1:$PORT/"
  echo "Yearly performance: http://127.0.0.1:$PORT/reports/yearly/"
  echo "All-time views: http://127.0.0.1:$PORT/all-time-views/Stocks.html"
  if command -v open >/dev/null 2>&1; then open "http://127.0.0.1:$PORT/"; fi
}
stop() {
  if valid_server; then kill "$PID" && echo 'Server stopped.'; else echo 'Server is not running.'; fi
  rm -f "$STATE"
}
case "${1:-}" in
  start) start;; stop) stop;; restart) stop; start;; status) status;;
  '')
    status
    echo 'Choose: [1] Start  [2] Stop  [3] Restart  [4] Status  [q] Quit'
    read -r -p '> ' choice
    case "$choice" in 1|start) start;; 2|stop) stop;; 3|restart) stop; start;; 4|status) status;; q|Q|'') exit 0;; *) echo 'Unknown choice.'; exit 1;; esac;;
  *) echo "Usage: $0 [start|stop|restart|status]"; exit 1;;
esac
