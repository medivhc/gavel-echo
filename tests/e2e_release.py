#!/usr/bin/env python3
"""发布链路冒烟：打包 dist → 静态服务 → Chrome 首屏启动。

专测 8021 事故：vendor/js-yaml.min.js 缺失时，页面会停在 loading。
用法：python3 tests/e2e_release.py
"""
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = "/home/appen/google-chrome/opt/google/chrome/chrome"
checks = []


def check(name, cond, extra=""):
    checks.append(bool(cond))
    print(("  OK  " if cond else "  FAIL") + " " + name + ((" · " + str(extra)) if extra and not cond else ""))


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def main():
    tmp = tempfile.mkdtemp(prefix="gavel-release-")
    dist = os.path.join(tmp, "dist")
    server = None
    try:
        print("1) 打包 + 清单自检")
        r = subprocess.run(["node", "tools/package.mjs", dist], cwd=ROOT, capture_output=True, text=True)
        check("package + check-build", r.returncode == 0, (r.stdout + r.stderr)[-500:])
        vendor = os.path.join(dist, "vendor", "js-yaml.min.js")
        check("发布包含 vendor/js-yaml.min.js", os.path.isfile(vendor) and os.path.getsize(vendor) > 1000)
        if os.path.isfile(vendor):
            code = open(vendor, encoding="utf-8").read()
            check("vendor 内容含 jsyaml", "jsyaml" in code)
        index = open(os.path.join(dist, "index.html"), encoding="utf-8").read()
        check("vendor 先于 story/main", index.find("vendor/js-yaml.min.js") < index.find("js/story.js") < index.find("js/main.js"))

        print("2) 静态服务 + Chrome 首屏")
        port = free_port()
        server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--directory", dist],
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        url = "http://127.0.0.1:%d/index.html" % port
        time.sleep(0.8)
        profile = os.path.join(tmp, "chrome")
        r = subprocess.run([
            CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
            "--user-data-dir=" + profile, "--virtual-time-budget=9000", "--dump-dom", url
        ], capture_output=True, text=True, timeout=60)
        dom = r.stdout
        check("Chrome 返回 DOM", bool(dom))
        check("loading 已完成（vendor/YAML 正常）", re.search(r'id="loading"[^>]*class="[^"]*done', dom) is not None)
        check("标题页已渲染", 'id="title-screen"' in dom and "回声法庭" in dom)
        check("剧本标题已加载", "停摆的第十二响" in dom)
        if r.stderr and "ERROR" in r.stderr and not dom:
            print("CHROME STDERR:", r.stderr[-400:])
    finally:
        if server:
            server.terminate()
        shutil.rmtree(tmp, ignore_errors=True)

    passed = sum(1 for c in checks if c)
    print("\n发布冒烟：%d/%d 通过" % (passed, len(checks)))
    return 0 if passed == len(checks) else 1


if __name__ == "__main__":
    sys.exit(main())
