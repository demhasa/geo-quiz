#!/usr/bin/env python3
"""
Kosovo Explorer Quiz - local server
===================================

Serves the quiz (the "public" folder) and saves every finished game to
"data/results.json". The leaderboard is built from that file.

Only the Python standard library is used - nothing to install.

    py server.py                 -> opens http://127.0.0.1:8000 in your browser
    py server.py --port 9000     -> use another port
    py server.py --no-browser    -> don't open the browser automatically
    py server.py --host 0.0.0.0  -> let other computers on the same network play too

API
    GET  /api/health                  -> {"ok": true}
    GET  /api/leaderboard             -> best game of each player, top 10
    GET  /api/player?name=Arta        -> best result + games played for one player
    POST /api/results                 -> save a finished game
         {"name": "Arta", "correct": 17, "total": 20, "timeSeconds": 143.2, "bestStreak": 8}
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
import threading
import time
import uuid
import webbrowser
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
DATA_DIR = os.path.join(BASE_DIR, "data")
DATA_FILE = os.path.join(DATA_DIR, "results.json")

LEADERBOARD_SIZE = 10
MAX_BODY_BYTES = 4096
NAME_MIN, NAME_MAX = 2, 20
NAME_EXTRA_CHARS = " ._'-"

_lock = threading.Lock()


# --------------------------------------------------------------------------
# Storage (data/results.json)
# --------------------------------------------------------------------------

def _empty() -> dict:
    return {"results": []}


def _backup_broken_file() -> None:
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = os.path.join(DATA_DIR, f"results.broken-{stamp}.json")
    try:
        os.replace(DATA_FILE, backup)
        print(f"  ! data/results.json could not be read. A copy was kept as {os.path.basename(backup)}", flush=True)
    except OSError:
        pass


def load_data() -> dict:
    try:
        with open(DATA_FILE, "r", encoding="utf-8-sig") as fh:
            data = json.load(fh)
    except FileNotFoundError:
        return _empty()
    except ValueError:  # damaged JSON (for example edited by hand)
        _backup_broken_file()
        return _empty()

    if isinstance(data, list):  # also accept a plain list of results
        data = {"results": data}
    if not isinstance(data, dict) or not isinstance(data.get("results"), list):
        _backup_broken_file()
        return _empty()
    return data


def save_data(data: dict) -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    tmp = DATA_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
        fh.flush()
        os.fsync(fh.fileno())
    # Write to a temp file first, then swap it in: the JSON can never be half-written.
    for attempt in range(10):
        try:
            os.replace(tmp, DATA_FILE)
            return
        except PermissionError:  # Windows: file briefly locked by antivirus/editor
            if attempt == 9:
                raise
            time.sleep(0.1)


# --------------------------------------------------------------------------
# Validation & leaderboard
# --------------------------------------------------------------------------

def _is_int(value) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def _is_number(value) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def clean_name(value) -> str | None:
    if not isinstance(value, str):
        return None
    name = " ".join(value.split())
    if not NAME_MIN <= len(name) <= NAME_MAX:
        return None
    if not all(ch.isalnum() or ch in NAME_EXTRA_CHARS for ch in name):
        return None
    if not any(ch.isalpha() for ch in name):
        return None
    return name


def validate_result(payload) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("Të dhënat duhet të jenë objekt JSON.")
    name = clean_name(payload.get("name"))
    if not name:
        raise ValueError("Përdor një emër me 2-20 shkronja, numra ose hapësira.")
    total = payload.get("total")
    correct = payload.get("correct")
    if not _is_int(total) or not 1 <= total <= 100:
        raise ValueError("Numri i pyetjeve nuk është i vlefshëm.")
    if not _is_int(correct) or not 0 <= correct <= total:
        raise ValueError("Numri i përgjigjeve të sakta nuk është i vlefshëm.")
    seconds = payload.get("timeSeconds")
    if not _is_number(seconds) or not 0 <= seconds <= 36000:
        raise ValueError("Koha nuk është e vlefshme.")
    streak = payload.get("bestStreak", 0)
    if not _is_int(streak) or not 0 <= streak <= correct:
        raise ValueError("Seria nuk është e vlefshme.")
    return {
        "id": uuid.uuid4().hex[:12],
        "name": name,
        "correct": correct,
        "total": total,
        "percent": round(correct * 100 / total),
        "timeSeconds": round(float(seconds), 1),
        "bestStreak": streak,
        "date": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }


def is_valid_record(r) -> bool:
    return (
        isinstance(r, dict)
        and isinstance(r.get("name"), str) and bool(r["name"].strip())
        and _is_int(r.get("correct")) and _is_int(r.get("total"))
        and r["total"] > 0 and 0 <= r["correct"] <= r["total"]
        and _is_number(r.get("timeSeconds"))
        and isinstance(r.get("date"), str)
    )


def sort_key(r: dict):
    # More correct answers first, then the faster time, then whoever was first.
    return (-r["correct"], r["timeSeconds"], r["date"])


def build_board(results: list) -> tuple[list, int]:
    """Best game of every player (names are not case sensitive), sorted."""
    best: dict[str, dict] = {}
    games: dict[str, int] = {}
    for r in results:
        if not is_valid_record(r):
            continue
        key = r["name"].casefold()
        games[key] = games.get(key, 0) + 1
        if key not in best or sort_key(r) < sort_key(best[key]):
            best[key] = r
    rows = [
        {
            "name": r["name"],
            "correct": r["correct"],
            "total": r["total"],
            "timeSeconds": r["timeSeconds"],
            "date": r["date"],
            "games": games[key],
        }
        for key, r in best.items()
    ]
    rows.sort(key=sort_key)
    return rows, sum(games.values())


def rank_of(rows: list, name: str) -> int | None:
    key = name.casefold()
    for position, row in enumerate(rows, start=1):
        if row["name"].casefold() == key:
            return position
    return None


# --------------------------------------------------------------------------
# HTTP
# --------------------------------------------------------------------------

class QuizHandler(SimpleHTTPRequestHandler):
    server_version = "KosovoQuiz/1.0"
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".webp": "image/webp",
        ".ico": "image/x-icon",
        ".mp3": "audio/mpeg",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    # quiet console: only saved games are printed
    def log_message(self, format, *args):  # noqa: A002 (name defined by the base class)
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(HTTPStatus.NOT_FOUND, "Nuk u gjet")
        return None

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    # ---- routing ----

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path.startswith("/api/"):
            self.handle_api_get(url)
        else:
            super().do_GET()

    def do_POST(self):
        url = urlsplit(self.path)
        if url.path.rstrip("/") == "/api/results":
            self.handle_save_result()
        else:
            self.send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Nuk u gjet"})

    def handle_api_get(self, url):
        path = url.path.rstrip("/")
        if path == "/api/health":
            self.send_json(HTTPStatus.OK, {"ok": True})
            return

        if path == "/api/leaderboard":
            with _lock:
                rows, games = build_board(load_data()["results"])
            self.send_json(HTTPStatus.OK, {
                "ok": True,
                "leaderboard": rows[:LEADERBOARD_SIZE],
                "players": len(rows),
                "games": games,
            })
            return

        if path == "/api/player":
            name = clean_name(parse_qs(url.query).get("name", [""])[0])
            if not name:
                self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Emër i pavlefshëm."})
                return
            with _lock:
                rows, _ = build_board(load_data()["results"])
            rank = rank_of(rows, name)
            if rank is None:
                self.send_json(HTTPStatus.OK, {"ok": True, "found": False, "name": name})
                return
            row = rows[rank - 1]
            self.send_json(HTTPStatus.OK, {
                "ok": True, "found": True, "name": row["name"], "games": row["games"], "rank": rank,
                "best": {k: row[k] for k in ("correct", "total", "timeSeconds", "date")},
            })
            return

        self.send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Nuk u gjet"})

    def handle_save_result(self):
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            self.send_json(HTTPStatus.LENGTH_REQUIRED, {"ok": False, "error": "Mungon Content-Length."})
            return
        if length < 0 or length > MAX_BODY_BYTES:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"ok": False, "error": "Kërkesa është shumë e madhe."})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "JSON i pavlefshëm."})
            return
        try:
            record = validate_result(payload)
        except ValueError as exc:
            self.send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": str(exc)})
            return

        with _lock:
            data = load_data()
            key = record["name"].casefold()
            previous = [r for r in data["results"] if is_valid_record(r) and r["name"].casefold() == key]
            previous_best = min(previous, key=sort_key) if previous else None
            data["results"].append(record)
            try:
                save_data(data)
            except OSError as exc:
                print(f"  ! Could not write data/results.json: {exc}", flush=True)
                self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR,
                               {"ok": False, "error": "Serveri nuk mundi të shkruante në data/results.json."})
                return
            rows, _ = build_board(data["results"])

        rank = rank_of(rows, record["name"])
        print(f"  * Saved: {record['name']} - {record['correct']}/{record['total']} "
              f"in {record['timeSeconds']}s (leaderboard #{rank})", flush=True)
        self.send_json(HTTPStatus.CREATED, {
            "ok": True,
            "result": record,
            "rank": rank,
            "isFirstGame": previous_best is None,
            "isPersonalBest": previous_best is None or sort_key(record) < sort_key(previous_best),
        })


class QuizServer(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows SO_REUSEADDR would let two servers share one port silently.
    allow_reuse_address = os.name != "nt"

    def handle_error(self, request, client_address):
        if isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            return  # browser closed the connection - nothing to worry about
        super().handle_error(request, client_address)


def main() -> int:
    parser = argparse.ArgumentParser(description="Kosovo Explorer Quiz server")
    parser.add_argument("--host", default="127.0.0.1", help="address to listen on (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="first port to try (default 8000)")
    parser.add_argument("--no-browser", action="store_true", help="don't open the browser")
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")

    if not os.path.isfile(os.path.join(PUBLIC_DIR, "index.html")):
        print("Could not find public/index.html next to server.py.")
        return 1

    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        save_data(_empty())

    server = None
    port = args.port
    for port in range(args.port, args.port + 20):
        try:
            server = QuizServer((args.host, port), QuizHandler)
            break
        except OSError:
            continue
    if server is None:
        print(f"No free port found between {args.port} and {args.port + 19}.")
        return 1

    shown_host = "127.0.0.1" if args.host in ("0.0.0.0", "", "::") else args.host
    url = f"http://{shown_host}:{port}/"
    print()
    print("  =============================================")
    print("     Kuizi i Gjeografisë së Kosovës po punon!")
    print(f"     Hape:  {url}")
    print(f"     Rezultatet ruhen në: {os.path.relpath(DATA_FILE, BASE_DIR)}")
    if args.host in ("0.0.0.0", "", "::"):
        print(f"     Other computers: http://<this-computer's-IP>:{port}/")
    print("     Shtyp Ctrl+C për ta ndalur.")
    print("  =============================================")
    print(flush=True)

    if not args.no_browser:
        threading.Timer(0.8, webbrowser.open, args=(url,)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Server stopped. Bye!")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
