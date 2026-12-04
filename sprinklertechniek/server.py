#!/usr/bin/env python3
"""Sprinklertechniek planning & onderhoudsrapporten — lokale webserver.

Start:  python server.py      (opent automatisch http://localhost:8080)
Alle gegevens worden opgeslagen in de map 'data' naast dit bestand.
Er wordt alleen geluisterd op deze computer (127.0.0.1).
"""
import datetime
import http.server
import json
import os
import shutil
import sys
import threading
import webbrowser

PORT = int(os.environ.get("PORT", "8080"))
BASE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(BASE, "web")
DATA_DIR = os.path.join(BASE, "data")
DATA = os.path.join(DATA_DIR, "sprinklertechniek.json")
BACKUPS = os.path.join(DATA_DIR, "backups")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB, **kwargs)

    def log_message(self, fmt, *args):  # rustige console
        pass

    def _json(self, code, body):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def end_headers(self):
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if self.path == "/api/data":
            if os.path.exists(DATA):
                with open(DATA, encoding="utf-8") as f:
                    return self._json(200, f.read())
            return self._json(200, "null")
        return super().do_GET()

    def do_PUT(self):
        if self.path != "/api/data":
            return self._json(404, '{"error":"niet gevonden"}')
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8")
        try:
            json.loads(raw)
        except ValueError:
            return self._json(400, '{"error":"ongeldige JSON"}')
        os.makedirs(BACKUPS, exist_ok=True)
        # één automatische back-up per dag
        today = os.path.join(BACKUPS, f"backup-{datetime.date.today().isoformat()}.json")
        if os.path.exists(DATA) and not os.path.exists(today):
            shutil.copy2(DATA, today)
        tmp = DATA + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(raw)
        os.replace(tmp, DATA)
        return self._json(200, '{"ok":true}')


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    except OSError:
        print(f"Poort {PORT} is al in gebruik. Draait het programma al? Ga naar http://localhost:{PORT}")
        webbrowser.open(f"http://localhost:{PORT}")
        return 1
    url = f"http://localhost:{PORT}"
    print("Sprinklertechniek — planning & onderhoudsrapporten")
    print(f"Open in de browser: {url}")
    print("Sluit dit venster (of druk Ctrl+C) om te stoppen.")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
