#!/usr/bin/env python3
"""Local preview of the site.

Serves this folder at http://localhost:<port>. Each time a page asks for
pinned.json it is checked against GitHub first, so a repo you just pinned
shows up on the next reload.

    python3 tools/serve.py [port]
"""

import sys

sys.dont_write_bytecode = True  # no __pycache__ folder inside the site

import functools
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import update_pinned

ROOT = Path(__file__).resolve().parent.parent
CHECK_EVERY = 30  # seconds between GitHub checks, at most

_lock = threading.Lock()
_checked = float("-inf")


def refresh_pinned():
    global _checked
    with _lock:
        if time.monotonic() - _checked < CHECK_EVERY:
            return
        _checked = time.monotonic()
        try:
            if update_pinned.update():
                print("pinned.json updated from GitHub", flush=True)
        except Exception as error:
            print(f"Could not check pinned repos, serving the last copy: {error}", flush=True)


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] == "/pinned.json":
            refresh_pinned()
        super().do_GET()

    def end_headers(self):
        # Always revalidate, so edits show up on reload.
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4321
    server = ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=str(ROOT)))
    print(f"Serving {ROOT} at http://localhost:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
