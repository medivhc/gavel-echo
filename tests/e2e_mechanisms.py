#!/usr/bin/env python3
"""E2E：用 Chrome CDP 跑通机制试炼场，验证 A5/A7-A11、B7-B10/B13 渲染与判定。

用法：python3 tests/e2e_mechanisms.py
退出码 0 表示通关且无 JS 异常。
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

import socket

import websocket
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 0  # 运行时选空闲端口
CHROME = "/home/appen/google-chrome/opt/google/chrome/chrome"
STORY = "stories/mechanisms/story.yaml"
PROFILE = "/tmp/opencode/chrome-mech"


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


errors = []


def free_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def main():
    global PORT
    PORT = free_port()
    # 1. 静态服务器
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT)],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    # 2. Chrome
    chrome = subprocess.Popen(
        [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
         "--remote-debugging-port=9222", "--user-data-dir=" + PROFILE,
         "--window-size=1280,900", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        if not wait_http("http://127.0.0.1:%d/" % PORT):
            print("FAIL: http server")
            return 1
        if not wait_http("http://127.0.0.1:9222/json/version"):
            print("FAIL: chrome devtools")
            return 1

        new_url = "http://127.0.0.1:9222/json/new?http://127.0.0.1:%d/index.html?story=%s" % (PORT, STORY)
        req = urllib.request.Request(new_url, data=b"", method="PUT")
        target = json.loads(urllib.request.urlopen(req, timeout=5).read())
        ws = websocket.create_connection(target["webSocketDebuggerUrl"], timeout=20)
        mid = [0]

        def ev(expr):
            mid[0] += 1
            return cdp(ws, mid[0], "Runtime.evaluate", {
                "expression": expr, "returnByValue": True, "awaitPromise": False,
            })

        cdp(ws, 0, "Runtime.enable")
        cdp(ws, 1, "Log.enable")

        # 快速文字 + 静音
        ev("localStorage.setItem('gavel-echo:v1:settings', JSON.stringify({textSpeed:'instant',sound:false})); location.reload();")
        time.sleep(1.5)
        ready = False
        for _ in range(60):
            r = ev("!!(window.Gavel && window.Gavel.app && window.Gavel.app.game)")
            if r.get("result", {}).get("result", {}).get("value"):
                ready = True
                break
            time.sleep(0.2)
        if not ready:
            print("FAIL: game did not boot")
            print(ev("document.body.innerText.slice(0,600)"))
            print(ev("document.documentElement.outerHTML.indexOf('mechanism.js')"))
            return 1
            return 1

        # 从剧本生成“每一轮正确 target ids”
        story = yaml.safe_load(open(os.path.join(ROOT, STORY), encoding="utf-8"))
        plan = {}
        for scene in story["scenes"]:
            for step in scene["steps"]:
                if step.get("type") == "mechanism":
                    for i, r in enumerate(step.get("rounds", [])):
                        plan["%s:%d" % (step["id"], i)] = r["correct"]
                if step.get("type") == "testimony":
                    for rule in step.get("rules", []):
                        plan["st:" + rule["statement"]] = rule["evidence"]
        ev("window.__plan = " + json.dumps(plan) + ";")

        driver = r"""
        (function(){
          const $ = s => document.querySelector(s);
          const shown = el => el && !el.classList.contains('hidden');
          const modal = $('#modal');
          if (shown($('#ending-screen'))) return 'END';
          if (shown($('#title-screen'))) {
            const b = $('#btn-new'); if (b) { b.click(); return 'start'; }
          }
          if (shown(modal)) {
            const body = modal.querySelector('.modal-body');
            if (body && body.dataset.mech) {
              const key = body.dataset.mech + ':' + body.dataset.round;
              const ids = (window.__plan || {})[key] || [];
              ids.forEach(id => {
                const b = body.querySelector('.mech-target[data-id="' + id + '"]');
                if (b && !b.classList.contains('picked')) b.click();
              });
              const confirm = [...body.querySelectorAll('.modal-foot .primary-btn')].pop();
              if (confirm && !confirm.disabled) { confirm.click(); return 'mech ' + key; }
              return 'mech-wait ' + key + ' (' + ids.length + ')';
            }
            if (body && body.dataset.lockStep) {
              const btn = body.querySelector('.lock-row.red .ghost-btn:not([disabled])');
              if (btn) { btn.click(); return 'lock-open'; }
              const black = body.querySelector('.lock-row.black .ghost-btn');
              if (black && !black.disabled) { black.click(); return 'lock-black'; }
              return 'lock-wait';
            }
            const want = window.__want;
            if (want && want.indexOf('profile:') === 0) {
              const pid = want.slice(8);
              const tab = [...body.querySelectorAll('.record-tab')].find(b => b.textContent.indexOf('人物') === 0);
              if (tab && !tab.classList.contains('active')) { tab.click(); return 'tab-profile'; }
              const pc = body.querySelector('.ev-card[data-profile="' + pid + '"]');
              if (pc) { pc.click(); return 'ev-pick-profile'; }
              const pr = [...body.querySelectorAll('button')].find(b => b.textContent.includes('出示此档案'));
              if (pr) { window.__doneSt = $('#cross-layer').dataset.st; pr.click(); window.__want = null; return 'ev-present-profile'; }
            }
            if (want) {
              const evc = body.querySelector('.ev-card[data-ev="' + want + '"]');
              if (evc) { evc.click(); return 'ev-pick-want'; }
              const evp = [...body.querySelectorAll('button')].find(b => b.textContent.includes('出示此证物'));
              if (evp) { window.__doneSt = $('#cross-layer').dataset.st; evp.click(); window.__want = null; return 'ev-present-want'; }
            }
            const locBtn = body && body.querySelector('.spot-btn[data-loc]:not([disabled])');
            if (locBtn) { locBtn.click(); return 'travel'; }
            const topicBtn = body && body.querySelector('.spot-btn[data-topic]');
            if (topicBtn) { topicBtn.click(); return 'topic'; }
            const askCard = body && body.querySelector('.ev-card[data-ev="ev_key"]');
            if (askCard && !shown($('#cross-layer'))) { askCard.click(); return 'ask-pick'; }
            const card = body && body.querySelector('.ev-card[data-ev="ev_key"]');
            if (card) { card.click(); return 'ev-pick'; }
            const all = [...(body ? body.querySelectorAll('button') : [])];
            const present = all.find(b => b.textContent.includes('出示此证物'));
            if (present) { present.click(); return 'ev-present'; }
            const cont = all.find(b => b.textContent.includes('继续'));
            if (cont) { cont.click(); return 'consult'; }
            const close = all.find(b => /关闭|取消|先离开|问完了|结束对话|留在这里|知道了/.test(b.textContent));
            if (close) { close.click(); return 'close'; }
            return 'modal-other:' + (modal.querySelector('h2') || {}).textContent;
          }
          if (shown($('#cross-layer'))) {
            const st = $('#cross-layer').dataset.st;
            const want = (window.__plan || {})['st:' + st];
            if (want && !window.__want && window.__doneSt !== st) {
              window.__want = want;
              const btn = document.querySelector('.cross-actions [data-act="present"]');
              if (btn) { btn.click(); return 'cross-present ' + st; }
            }
            const next = document.querySelector('.cross-actions [data-act="next"]');
            if (next) { next.click(); return 'cross-next'; }
          }
          if (shown($('#choice-layer'))) {
            const opts = [...document.querySelectorAll('#choice-options .choice-btn')];
            const good = opts.find(b => b.textContent.includes('鸽羽过敏')) || opts[0];
            if (good) { good.click(); return 'choice'; }
          }
          if (shown($('#invest-layer'))) {
            const spot = $('#invest-spots .spot-btn');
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
        for i in range(1200):
            r = ev(driver)
            val = r.get("result", {}).get("result", {}).get("value")
            if val == "END":
                print("E2E: reached ending after %d ticks" % i)
                break
            if val == last:
                same += 1
            else:
                same = 0
                last = val
            if val and val.startswith("mech "):
                print("  " + val)
            if same > 20 and same % 20 == 0:
                diag = ev("JSON.stringify({mode:(window.Gavel&&window.Gavel.app&&window.Gavel.app.ui.mode),scene:(window.Gavel&&window.Gavel.app&&window.Gavel.app.game.sceneId),step:(window.Gavel&&window.Gavel.app&&window.Gavel.app.game.stepIndex),loading:(document.querySelector('#loading-text')||{}).textContent,layers:[...document.querySelectorAll('.layer:not(.hidden),#title-screen:not(.hidden),#ending-screen:not(.hidden)')].map(function(x){return x.id;})})")
                print("DIAG", json.dumps(diag.get("result",{}), ensure_ascii=False)[:500])
            if same > 80:
                print("STUCK at:", val)
                print("JS ERRORS:", json.dumps(errors[:5], ensure_ascii=False))
                return 1
            time.sleep(0.12)
        else:
            print("FAIL: did not reach ending, last:", last)
            return 1

        if errors:
            print("JS ERRORS:", errors[:5])
            return 1
        print("E2E OK: all mechanisms completed, no JS exceptions")
        return 0
    finally:
        try:
            chrome.terminate()
        except Exception:
            pass
        try:
            server.terminate()
        except Exception:
            pass


if __name__ == "__main__":
    sys.exit(main())
