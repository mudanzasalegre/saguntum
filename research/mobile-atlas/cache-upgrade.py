"""Reproduce the v86 upgrade with an edge serving one stale Atlas bundle.
Run from a checkout containing commit 9680543f, with Playwright for Python.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import subprocess
import sys
import threading
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
dist = root / 'dist'
edition = re.search(r'data-atlas-release="(\d+)"', (dist / 'index.html').read_text('utf8'))[1]
bundle = 'js/atlas-packed.js'
old = {path: subprocess.check_output(['git', 'show', '9680543f:dist/' + path], cwd=root)
       for path in ['index.html', 'atlas-sw.js', 'js/entry.js', bundle]}
updated = False
requests = []


class Atlas(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        url = urlparse(self.path)
        key = url.path[1:] or 'index.html'
        if updated and key.startswith('js/'):
            requests.append((key, url.query))
        if (not updated and key in old) or (key == bundle and not url.query):
            body = old[key]
            self.send_response(200)
            self.send_header('Content-type', 'text/html' if key == 'index.html' else 'application/javascript')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()


class LocalServer(ThreadingHTTPServer):
    request_queue_size = 128


with LocalServer(('127.0.0.1', 0), partial(Atlas, directory=str(dist))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/?cache=1&modules=packed#santa-maria/santa-maria-plaza-mayor'
    browser = (pw.chromium.launch(channel='chromium', args=['--enable-webgl', '--ignore-gpu-blocklist'])
               if 'chromium' in sys.argv else pw.webkit.launch())
    try:
        context = browser.new_context(viewport={'width': 375, 'height': 664}, device_scale_factor=3,
                                      has_touch=True, is_mobile=True, reduced_motion='reduce')
        page = context.new_page()
        for phase in ['original', 'upgrade', 'offline']:
            updated = phase != 'original'
            if phase == 'offline':
                context.set_offline(True)
            if updated:
                page.reload(wait_until='domcontentloaded')
            else:
                page.goto(url, wait_until='domcontentloaded')
            page.wait_for_function("""window.atlasStatus?.selected==='santa-maria'&&atlasStatus.graphics?.settled&&
              atlasStatus.stop==='santa-maria-plaza-mayor'&&navigator.serviceWorker.controller""", timeout=120000)
            state = page.evaluate("""()=>[document.documentElement.dataset.atlasRelease,
               !!atlasStatus.preparation,atlasStatus.mode,atlasStatus.graphics.bufferWidth]""")
            print(phase, state, flush=True)
            assert state == [edition if updated else '86', updated, '3d', 1125]
            page.wait_for_timeout(1000)
        assert any(path == bundle and query.startswith('atlas=') for path, query in requests)
        assert not any(path == 'js/render-session.js' for path, _ in requests), 'Unchanged module fetched twice'
    finally:
        browser.close()
        server.shutdown()
