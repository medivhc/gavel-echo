#!/usr/bin/env python3
"""E2E：Chrome CDP 通关 Demo 第一章，验证 B5 证词更新、B6 多证人、B14 崩坏、B15 追加证据。

用法：python3 tests/e2e_demo.py
"""
import json
import os
import socket
import subprocess
import sys
import time
import urllib.request

import websocket
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORY = "stories/demo/story.yaml"
CHROME = "/home/appen/google-chrome/opt/google/chrome/chrome"
PROFILE = "/tmp/opencode/chrome-demo"
errors = []


def free_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def wait_http(url, timeout=15):
    end = time.time() + timeout
    while time.time() < end:
        try:
            urllib.request.urlopen(url, timeout=1)
            return True
        except Exception:
            time.sleep(0.2)
    return False


def cdp(ws, mid, method, params=None):
    ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
    while True:
        msg = json.loads(ws.recv())
        if msg.get("id") == mid:
            return msg
        if msg.get("method") == "Runtime.exceptionThrown":
            det = msg["params"].get("exceptionDetails", {})
            exc = det.get("exception", {}) or {}
            errors.append((det.get("text", "exception") + " | " + str(exc.get("description") or exc.get("value") or ""))[:800])


def collect_rules(steps, plan):
    for st in steps or []:
        if st.get("type") in ("testimony", "update_testimony"):
            for rule in st.get("rules", []):
                plan["st:" + rule["statement"]] = rule["evidence"]
                collect_rules(rule.get("reply") or [], plan)
        for k in ("steps", "press", "reply", "intro", "outro"):
            v = st.get(k)
            if isinstance(v, list):
                collect_rules(v, plan)
            elif isinstance(v, dict):
                collect_rules([v], plan)
        for o in st.get("options", []) or []:
            collect_rules(o.get("steps") or [], plan)


def main():
    port = free_port()
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port)], cwd=ROOT,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(
        [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
         "--remote-debugging-port=9222", "--user-data-dir=" + PROFILE,
         "--window-size=1280,900", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if not wait_http("http://127.0.0.1:%d/" % port) or not wait_http("http://127.0.0.1:9222/json/version"):
            print("FAIL: server/chrome")
            return 1
        url = "http://127.0.0.1:9222/json/new?http://127.0.0.1:%d/index.html?story=%s" % (port, STORY)
        target = json.loads(urllib.request.urlopen(urllib.request.Request(url, data=b"", method="PUT"), timeout=5).read())
        ws = websocket.create_connection(target["webSocketDebuggerUrl"], timeout=20)
        mid = [0]

        def ev(expr):
            mid[0] += 1
            return cdp(ws, mid[0], "Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": False})

        cdp(ws, 0, "Runtime.enable")
        ev("localStorage.setItem('gavel-echo:v1:settings', JSON.stringify({textSpeed:'instant',sound:false})); location.reload();")
        time.sleep(1.5)
        ok = False
        for _ in range(60):
            r = ev("!!(window.Gavel && window.Gavel.app && window.Gavel.app.game)")
            if r.get("result", {}).get("result", {}).get("value"):
                ok = True
                break
            time.sleep(0.2)
        if not ok:
            print("FAIL: boot")
            return 1

        story = yaml.safe_load(open(os.path.join(ROOT, STORY), encoding="utf-8"))
        plan = {}
        for scene in story["scenes"]:
            collect_rules(scene["steps"], plan)
        ev("window.__plan = " + json.dumps(plan) + ";")

        driver = r"""
        (function(){
          const $ = s => document.querySelector(s);
          const shown = el => el && !el.classList.contains('hidden');
          const modal = $('#modal');
          if (shown($('#ending-screen'))) return 'END';
          if (shown($('#title-screen'))) { const b = $('#btn-new'); if (b) { b.click(); return 'start'; } }
          if (shown(modal)) {
            const body = modal.querySelector('.modal-body');
            const all = [...modal.querySelectorAll('button')];
            const title = (modal.querySelector('h2') || {}).textContent || '';
            const locBtn = body && body.querySelector('.spot-btn[data-loc]:not([disabled])');
            if (locBtn) { locBtn.click(); return 'travel'; }
            const topicBtn = body && body.querySelector('.spot-btn[data-topic]');
            if (topicBtn) { topicBtn.click(); return 'topic'; }
            if (title.indexOf('审判结果') >= 0) {
              const b = all.find(x => x.textContent.includes('退')); if (b) { b.click(); return 'verdict'; }
            }
            if (window.__want) {
              const w = window.__want;
              if (w.indexOf('profile:') === 0) {
                const pid = w.slice(8);
                const tab = all.find(b => b.textContent.indexOf('人物') === 0);
                if (tab && !tab.classList.contains('active')) { tab.click(); return 'tab-profile'; }
                const pc = body.querySelector('.ev-card[data-profile="' + pid + '"]');
                if (pc) { pc.click(); return 'pick-profile'; }
                const pr = all.find(b => b.textContent.includes('出示此档案'));
                if (pr) { window.__doneSt = $('#cross-layer').dataset.st; window.__want = null; pr.click(); return 'present-profile'; }
              } else {
                const evc = body.querySelector('.ev-card[data-ev="' + w + '"]');
                if (evc) { evc.click(); return 'pick-ev'; }
                const evp = all.find(b => b.textContent.includes('出示此证物'));
                if (evp) { window.__doneSt = $('#cross-layer').dataset.st; window.__want = null; evp.click(); return 'present-ev'; }
              }
            }
            const close = all.find(b => /关闭|取消|先离开|问完了|结束对话|留在这里|知道了|返回|退庭/.test(b.textContent));
            if (close) { close.click(); return 'close'; }
            return 'modal-other:' + title;
          }
          if (shown($('#cross-layer'))) {
            const st = $('#cross-layer').dataset.st;
            const tabs = [...document.querySelectorAll('.witness-tab')];
            if (tabs.length > 1 && !window.__b6) {
              window.__b6 = 'toDef'; tabs[1].click(); return 'witness-switch';
            }
            if (window.__b6 === 'toDef' && tabs.length > 1) {
              window.__pressed = window.__pressed || {};
              const cur = $('#cross-layer').dataset.st;
              if (!window.__pressed[cur]) {
                window.__pressed[cur] = true;
                const p = document.querySelector('.cross-actions [data-act="press"]');
                if (p) { p.click(); return 'b6-press ' + cur; }
              }
              window.__b6 = 'back';
              tabs[0].click();
              return 'witness-back';
            }
            const want = (window.__plan || {})['st:' + st];
            if (want && !window.__want && window.__doneSt !== st) {
              window.__want = want;
              const b = document.querySelector('.cross-actions [data-act="present"]');
              if (b) { b.click(); return 'cross-present ' + st; }
            }
            if (!want) {
              window.__pressed = window.__pressed || {};
              if (!window.__pressed[st]) {
                window.__pressed[st] = true;
                const p = document.querySelector('.cross-actions [data-act="press"]');
                if (p) { p.click(); return 'cross-press ' + st; }
              }
            }
            const n = document.querySelector('.cross-actions [data-act="next"]');
            if (n) { n.click(); return 'cross-next'; }
          }
          if (shown($('#choice-layer'))) {
            const b = document.querySelector('#choice-options .choice-btn'); if (b) { b.click(); return 'choice'; }
          }
          if (shown($('#invest-layer'))) {
            const spot = document.querySelector('#invest-spots .spot-btn:not(.done)');
            if (spot) { spot.click(); return 'invest'; }
            const exit = $('#invest-exit');
            if (exit && !exit.disabled) { exit.click(); return 'invest-exit'; }
          }
          const stage = $('#stage');
          if (stage) stage.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
          return 'advance';
        })()
        """
        last = ""
        same = 0
        for i in range(2000):
            r = ev(driver)
            val = r.get("result", {}).get("result", {}).get("value")
            if val == "END":
                print("E2E: demo ending after %d ticks" % i)
                break
            if val == last:
                same += 1
            else:
                same = 0
                last = val
                if val and (val.startswith("cross-") or val.startswith("witness") or val.startswith("present")):
                    print("  " + val)
            if same > 40 and same % 20 == 0:
                diag = ev("JSON.stringify({mode:(window.Gavel&&Gavel.app&&Gavel.app.ui.mode),scene:(Gavel.app&&Gavel.app.game.sceneId),step:(Gavel.app&&Gavel.app.game.stepIndex),layers:[...document.querySelectorAll('.layer:not(.hidden),#title-screen:not(.hidden),#ending-screen:not(.hidden)')].map(x=>x.id)})")
                print("DIAG", diag.get("result", {}).get("result", {}).get("value"))
            if same > 80:
                print("STUCK at:", val)
                print("JS ERRORS:", json.dumps(errors[:5], ensure_ascii=False))
                return 1
            time.sleep(0.1)
        else:
            print("FAIL: no ending, last:", last)
            return 1
        if errors:
            print("JS ERRORS:", errors[:5])
            return 1
        print("E2E OK: demo completed, no JS exceptions")
        return 0
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == "__main__":
    sys.exit(main())
