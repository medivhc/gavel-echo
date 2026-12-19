#!/usr/bin/env python3
"""W-01b UI/演出层 E2E：移动端视口 + 触屏手势 + 演出 + 血槽 + 存档槽 + PWA。

用法：python3 tests/e2e_ui.py
"""
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import time
import urllib.request

import websocket

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = "/home/appen/google-chrome/opt/google/chrome/chrome"
PROFILE = "/tmp/opencode/chrome-ui"
errors = []
checks = []


def free_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def node_bin():
    return shutil.which("node") or "node"


def wait_http(url, timeout=20):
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


def main():
    server_port = free_port()
    debug_port = free_port()
    shutil.rmtree(PROFILE, ignore_errors=True)
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(server_port)], cwd=ROOT,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(
        [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
         "--remote-debugging-port=%d" % debug_port, "--user-data-dir=" + PROFILE,
         "--window-size=1280,900", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if not wait_http("http://127.0.0.1:%d/" % server_port) or not wait_http("http://127.0.0.1:%d/json/version" % debug_port):
            print("FAIL: server/chrome")
            return 1
        page_url = "http://127.0.0.1:%d/index.html" % server_port
        target = json.loads(urllib.request.urlopen(urllib.request.Request(
            "http://127.0.0.1:%d/json/new?%s" % (debug_port, page_url), data=b"", method="PUT"), timeout=5).read())
        ws = websocket.create_connection(target["webSocketDebuggerUrl"], timeout=25)
        mid = [0]

        def raw(expr, await_promise=False):
            mid[0] += 1
            res = cdp(ws, mid[0], "Runtime.evaluate", {
                "expression": expr, "returnByValue": True,
                "awaitPromise": await_promise, "userGesture": True
            })
            return res.get("result", {}).get("result", {})

        def ev(expr, await_promise=False):
            r = raw(expr, await_promise)
            if "exceptionDetails" in r:
                raise RuntimeError(json.dumps(r["exceptionDetails"], ensure_ascii=False)[:600])
            return r.get("value")

        def check(name, cond, extra=""):
            checks.append((name, bool(cond), extra))
            print(("  OK  " if cond else "  FAIL") + " " + name + ((" · " + str(extra)) if extra and not cond else ""))
            return cond

        cdp(ws, 0, "Runtime.enable")
        cdp(ws, 0, "Page.enable")
        cdp(ws, 0, "Emulation.setDeviceMetricsOverride", {
            "width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True
        })
        cdp(ws, 0, "Emulation.setTouchEmulationEnabled", {"enabled": True, "maxTouchPoints": 5})

        ev("localStorage.setItem('gavel-echo:v1:settings', JSON.stringify({textSpeed:'normal',sound:false}));"
           "['auto','manual','slot1','slot2','slot3'].forEach(k=>localStorage.removeItem('gavel-echo:v1:'+k));"
           "localStorage.removeItem('gavel-echo:v1:gestureTip'); location.reload();")
        time.sleep(1.8)
        booted = False
        for _ in range(50):
            if ev("!!(window.Gavel && Gavel.app && Gavel.app.game)"):
                booted = True
                break
            time.sleep(0.2)
        if not check("启动游戏", booted):
            return 1
        check("vendor/js-yaml 已加载且可解析", ev("!!(window.jsyaml && window.jsyaml.load('a: 1').a === 1)"))
        vendor_http = ev("fetch('vendor/js-yaml.min.js').then(r=>r.ok).catch(()=>false)", True)
        check("vendor/js-yaml 可被静态服务器读取", vendor_http is True)
        build = subprocess.run([node_bin(), "tools/check-build.mjs"], cwd=ROOT, capture_output=True, text=True)
        check("发布清单自检（含 vendor）", build.returncode == 0, (build.stdout + build.stderr)[-400:])

        # ---------------- PWA ----------------
        manifest = ev("fetch('manifest.webmanifest').then(r=>r.json())", True)
        check("PWA manifest 可解析", manifest and manifest.get("short_name") == "回声法庭", manifest)
        icons = ev("Promise.all(" + json.dumps(["./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"]).replace("[", "[").replace("]", "]") + ".map(p=>fetch(p).then(r=>r.ok)))", True)
        check("PWA 图标全部可访问", icons == [True, True, True], icons)
        sw_state = None
        for _ in range(40):
            sw_state = ev("navigator.serviceWorker.ready.then(r=>r.active ? r.active.state : 'none').catch(()=> 'error')", True)
            if sw_state in ("activated", "activating"):
                break
            time.sleep(0.25)
        check("Service Worker 激活", sw_state == "activated", sw_state)
        cache_keys = ev("caches.keys().then(k=>k.join(','))", True) or ""
        with open(os.path.join(ROOT, "sw.js"), encoding="utf-8") as fh:
            sw_match = re.search(r'const\s+VERSION\s*=\s*["\']([^"\']+)["\']', fh.read())
        expected_cache = sw_match.group(1) if sw_match else ""
        check("离线缓存已写入", bool(expected_cache) and expected_cache in cache_keys,
              "expected=%s · got=%s" % (expected_cache, cache_keys))
        check("竖屏状态同步", ev("document.body.dataset.orient") == "portrait", ev("document.body.dataset.orient"))

        # 离线启动（Service Worker 导航回退 + 剧本 YAML 缓存）
        cdp(ws, 0, "Network.enable")
        cdp(ws, 0, "Network.emulateNetworkConditions", {
            "offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0
        })
        cdp(ws, 0, "Page.reload")
        offline_ok = False
        for _ in range(60):
            try:
                if ev("!!(window.Gavel && Gavel.app && Gavel.app.game && !document.getElementById('title-screen').classList.contains('hidden'))"):
                    offline_ok = True
                    break
            except Exception:
                pass
            time.sleep(0.25)
        check("离线可启动到标题", offline_ok)
        cdp(ws, 0, "Network.emulateNetworkConditions", {
            "offline": False, "latency": 0, "downloadThroughput": -1, "uploadThroughput": -1
        })
        cdp(ws, 0, "Page.reload")
        time.sleep(2.0)
        for _ in range(40):
            if ev("!!(window.Gavel && Gavel.app && Gavel.app.game)"):
                break
            time.sleep(0.2)

        # ---------------- 打字机 ----------------
        ev("Gavel.app.ui.settings.textSpeed='slow'; window.__typeDone=false;"
           "Gavel.app.ui.type('第一次证言，钟楼敲了十二下。').then(()=>window.__typeDone=true);")
        time.sleep(0.28)
        partial = ev("document.getElementById('text').textContent.length")
        check("打字机逐字显示", 0 < partial < 15, partial)
        ev("Gavel.app.ui.onAdvance()")
        time.sleep(0.12)
        check("点击立刻显示全文", ev("document.getElementById('text').textContent") == "第一次证言，钟楼敲了十二下。")
        check("打字完成 Promise 收束", ev("window.__typeDone") is True)
        ev("Gavel.app.ui.settings.textSpeed='normal'; Gavel.app.ui.hideDialogue(); Gavel.app.ui.mode='idle';")

        # ---------------- 血槽 ----------------
        ev("Gavel.app.ui.showHud(true); Gavel.app.ui.setHealth(5,5);")
        ev("Gavel.app.ui.setHealth(2,5);")
        hp = ev("JSON.stringify({pips:document.querySelectorAll('#hud-health .hp-pip').length,"
                "lost:document.querySelectorAll('#hud-health .hp-pip.lost').length,"
                "num:document.querySelector('#hud-health .hp-num b').textContent,"
                "low:document.getElementById('stage').classList.contains('low-health')})")
        hp = json.loads(hp)
        check("血槽段数与扣血", hp["pips"] == 5 and hp["lost"] == 3 and hp["num"] == "2", hp)
        check("低血量预警", hp["low"] is True, hp)
        ev("Gavel.app.ui.setHealth(5,5)")
        check("回满后预警解除", ev("document.getElementById('stage').classList.contains('low-health')") is False)

        # ---------------- 大字演出 ----------------
        ev("window.__fxp = Gavel.app.ui.fx('objection');")
        fx = ev("JSON.stringify({scene:!!document.querySelector('#fx .fx-scene.fx-objection'),"
                "word:(document.querySelector('#fx .fx-word')||{}).textContent,"
                "sub:(document.querySelector('#fx .fx-sub')||{}).textContent,"
                "voice:(document.querySelector('#fx .fx-voice')||{}).textContent})")
        fx = json.loads(fx)
        check("异议！电影演出", fx["scene"] and fx["word"] == "异议！" and fx["sub"] == "OBJECTION!", fx)
        check("语音占位显示", "objection" in (fx["voice"] or ""), fx)
        time.sleep(1.4)
        check("演出自动收场", ev("document.querySelectorAll('#fx .fx-scene').length") == 0)

        # ---------------- 开始游戏 ----------------
        ev("document.getElementById('btn-new').click()")
        time.sleep(0.7)
        check("进入游戏 HUD", ev("!document.getElementById('hud').classList.contains('hidden')") is True)
        check("游戏内不显示安装横幅", ev("document.getElementById('pwa-banner').classList.contains('hidden')") is True)
        check("BGM 曲目 ≥ 7", ev("Object.keys(Gavel.MUSIC_TRACKS || {}).length >= 7"))
        check("SFX 数量 ≥ 12", ev("(Gavel.Sound.SFX_NAMES || []).length >= 12"), ev("(Gavel.Sound.SFX_NAMES || []).length"))
        time.sleep(0.4)
        check("场景 music 自动切 BGM", ev("Gavel.app.ui.music.currentId") == "court_open", ev("Gavel.app.ui.music.currentId"))
        ev("Gavel.app.ui.setSceneMusic('trial_tension')")
        time.sleep(0.3)
        check("切换场景切 BGM", ev("Gavel.app.ui.music.currentId") == "trial_tension", ev("Gavel.app.ui.music.currentId"))
        ev("Gavel.app.ui.setSceneMusic('court_open')")
        ev("Gavel.app.ui.music.setVolume(0.2); Gavel.app.ui.music.setMuted(true)")
        check("BGM 音量/静音 API", ev("Gavel.app.ui.music.volume") == 0.2 and ev("Gavel.app.ui.music.muted") is True)
        ev("Gavel.app.ui.music.setMuted(false); Gavel.app.ui.music.setVolume(0.5)")
        for _ in range(12):
            ev("if (Gavel.app.ui.mode==='advance') Gavel.app.ui.onAdvance();")
            time.sleep(0.08)

        # ---------------- 存档槽 ----------------
        ev("window.__slotSave = Gavel.app.ui.openSlots('save');")
        time.sleep(0.35)
        check("存档界面打开", ev("!document.getElementById('modal').classList.contains('hidden')") is True)
        ev("document.querySelector('[data-slot=\"slot1\"] .mini-btn').click()")
        time.sleep(0.25)
        if ev("document.querySelector('[data-slot=\"slot1\"] .mini-btn').textContent.indexOf('确认') >= 0"):
            ev("document.querySelector('[data-slot=\"slot1\"] .mini-btn').click()")
        time.sleep(0.35)
        saved = ev("!!localStorage.getItem('gavel-echo:v1:slot1')")
        check("写入存档槽 1", saved is True)
        check("槽位摘要显示", ev("document.querySelector('[data-slot=\"slot1\"] .save-slot-main').textContent.length") > 6)
        ev("document.querySelector('#modal .modal-close').click()")
        time.sleep(0.2)
        ev("window.__loaded=null; Gavel.app.ui.openSlots('load').then(s=>window.__loaded=s);")
        time.sleep(0.3)
        ev("document.querySelector('[data-slot=\"slot1\"] .mini-btn').click()")
        time.sleep(0.3)
        check("从存档槽读取快照", ev("!!window.__loaded && !!window.__loaded.sceneId"), ev("window.__loaded && window.__loaded.sceneId"))
        if ev("!!window.__loaded"):
            ev("Gavel.app.game.loadSave(window.__loaded)")
            time.sleep(0.5)
            check("读档恢复到原步骤", ev("Gavel.app.game.stepIndex") == ev("window.__loaded.stepIndex"),
                  [ev("Gavel.app.game.stepIndex"), ev("window.__loaded.stepIndex")])

        # ---------------- 法庭记录 ----------------
        ev("Gavel.app.game.giveEvidence('autopsy');")
        time.sleep(0.2)
        ev("Gavel.app.game.openRecord();")
        time.sleep(0.35)
        check("记录界面有证物分页", ev("!!document.querySelector('.record-tab')"))
        check("新证物 NEW 标记", ev("!!document.querySelector('.ev-card[data-ev=\"autopsy\"].is-new')"))
        ev("document.querySelector('.ev-card[data-ev=\"autopsy\"]').click()")
        time.sleep(0.2)
        check("证物详情可拖动 3D", ev("!!document.querySelector('.ev-art.drag3d')"))
        ev("document.querySelector('#modal .modal-close').click()")
        time.sleep(0.2)

        # ---------------- 触屏手势 ----------------
        ev("Gavel.app.game.debugJump('trial1')")
        cross = False
        for _ in range(160):
            state = ev("JSON.stringify({cross:!document.getElementById('cross-layer').classList.contains('hidden'),"
                       "modal:!document.getElementById('modal').classList.contains('hidden'),"
                       "end:!document.getElementById('ending-screen').classList.contains('hidden')})")
            state = json.loads(state)
            if state["cross"]:
                cross = True
                break
            if state["modal"]:
                ev("document.querySelector('#modal .modal-close').click()")
            ev("if (Gavel.app.ui.mode==='advance') Gavel.app.ui.onAdvance();")
            time.sleep(0.09)
        if not check("进入证言询问", cross):
            return 1
        check("切场景跟随 music 字段", ev("Gavel.app.ui.music.currentId") == "trial_tension", ev("Gavel.app.ui.music.currentId"))
        ev("Gavel.app.game.health=3; Gavel.app.ui.setHealth(3,5); Gavel.app.ui.consult('钟楼三年前就停了。先想想十二响从哪里来。')")
        time.sleep(0.35)
        consult = json.loads(ev("JSON.stringify({open:!document.getElementById('modal').classList.contains('hidden'),"
                                "quote:(document.querySelector('.consult-quote')||{}).textContent||'',"
                                "meter:(document.querySelector('.consult-meter')||{}).textContent||'',"
                                "avatar:!!document.querySelector('.consult-avatar svg')})"))
        check("救场咨询引用问题证言", "问题证言" in consult["quote"] and "罐装啤酒" in consult["quote"], consult["quote"])
        check("咨询显示血量与连败", "3 / 5" in consult["meter"] and "连续失误" in consult["meter"], consult["meter"])
        check("咨询立绘渲染", consult["avatar"] is True)
        ev("[...document.querySelectorAll('#modal button')].find(b=>b.textContent==='我知道了').click()")
        time.sleep(0.25)
        check("咨询关闭回到证言", ev("!document.getElementById('cross-layer').classList.contains('hidden')") is True)
        rect = json.loads(ev("JSON.stringify((()=>{const r=document.querySelector('#cross-text').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})())"))
        x, y = rect["x"], rect["y"]

        def swipe(dx, dy):
            cdp(ws, 0, "Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]})
            for i in range(1, 5):
                cdp(ws, 0, "Input.dispatchTouchEvent", {"type": "touchMove",
                     "touchPoints": [{"x": x + dx * i / 4.0, "y": y + dy * i / 4.0, "id": 1}]})
                time.sleep(0.02)
            cdp(ws, 0, "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            time.sleep(0.4)

        swipe(-110, 0)
        check("左滑 = 追问", ev("document.getElementById('cross-layer').classList.contains('hidden')") is True)
        check("追问后继续对话", ev("!document.getElementById('dialogue').classList.contains('hidden')") is True)

        for _ in range(120):
            if ev("!document.getElementById('cross-layer').classList.contains('hidden')"):
                break
            ev("if (Gavel.app.ui.mode==='advance') Gavel.app.ui.onAdvance();")
            time.sleep(0.09)
        rect = json.loads(ev("JSON.stringify((()=>{const r=document.querySelector('#cross-text').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})())"))
        x, y = rect["x"], rect["y"]
        swipe(110, 0)
        check("右滑 = 出示证物", ev("!document.getElementById('modal').classList.contains('hidden')") is True)
        check("手势打开法庭记录", (ev("document.querySelector('#modal h2').textContent") or "") == "法庭记录")
        ev("document.querySelector('#modal .modal-close').click()")
        time.sleep(0.25)

        # ---------------- 横屏 ----------------
        cdp(ws, 0, "Emulation.setDeviceMetricsOverride", {
            "width": 844, "height": 390, "deviceScaleFactor": 2, "mobile": True
        })
        time.sleep(0.5)
        check("横屏状态同步", ev("document.body.dataset.orient") == "landscape", ev("document.body.dataset.orient"))
        layout = json.loads(ev("JSON.stringify((()=>{const d=document.getElementById('dialogue').getBoundingClientRect();"
                               "const h=document.getElementById('hud').getBoundingClientRect();"
                               "return {overflow:document.documentElement.scrollWidth-window.innerWidth,"
                               "dw:d.width,dy:d.bottom,ih:window.innerHeight,hw:h.width};})())"))
        check("横屏无横向溢出", layout["overflow"] <= 1, layout)
        check("横屏对话框在视口内", layout["dy"] <= layout["ih"] + 1 and layout["dw"] <= 844, layout)

        if errors:
            print("JS ERRORS:", errors[:6])
            return 1
        failed = [c for c in checks if not c[1]]
        print("\nUI E2E: %d/%d passed" % (len(checks) - len(failed), len(checks)))
        return 0 if not failed else 1
    finally:
        chrome.terminate()
        server.terminate()


if __name__ == "__main__":
    sys.exit(main())
