#!/usr/bin/env python3
"""生成 PWA 图标（纯标准库，无外部素材）。
用法：python3 tools/make-icons.py
输出：icons/icon-512.png、icon-192.png、maskable-512.png、apple-touch-icon.png
"""
import math
import os
import struct
import zlib

SIZE = 512


def blend(buf, x, y, color, alpha=1.0):
    if x < 0 or y < 0 or x >= SIZE or y >= SIZE or alpha <= 0:
        return
    i = (y * SIZE + x) * 4
    a = min(1.0, alpha)
    for c in range(3):
        buf[i + c] = int(buf[i + c] * (1 - a) + color[c] * a)
    buf[i + 3] = max(buf[i + 3], int(255 * a))


def fill_poly(buf, pts, color):
    ys = [p[1] for p in pts]
    for y in range(max(0, int(min(ys))), min(SIZE, int(max(ys)) + 1)):
        xs = []
        n = len(pts)
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            if (y1 <= y < y2) or (y2 <= y < y1):
                t = (y - y1) / float(y2 - y1)
                xs.append(x1 + (x2 - x1) * t)
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            for x in range(max(0, int(xs[i])), min(SIZE, int(xs[i + 1]) + 1)):
                blend(buf, x, y, color, 1)


def line(buf, x1, y1, x2, y2, width, color, alpha=1.0):
    half = width / 2.0
    dx, dy = x2 - x1, y2 - y1
    length = math.hypot(dx, dy) or 1
    minx = int(min(x1, x2) - half - 1)
    maxx = int(max(x1, x2) + half + 1)
    miny = int(min(y1, y2) - half - 1)
    maxy = int(max(y1, y2) + half + 1)
    for y in range(max(0, miny), min(SIZE, maxy + 1)):
        for x in range(max(0, minx), min(SIZE, maxx + 1)):
            t = ((x - x1) * dx + (y - y1) * dy) / (length * length)
            t = max(0.0, min(1.0, t))
            px, py = x1 + dx * t, y1 + dy * t
            d = math.hypot(x - px, y - py)
            if d <= half:
                aa = min(1.0, half - d + 0.5)
                blend(buf, x, y, color, aa * alpha)


def disc(buf, cx, cy, r, color, alpha=1.0):
    for y in range(max(0, int(cy - r - 1)), min(SIZE, int(cy + r + 2))):
        for x in range(max(0, int(cx - r - 1)), min(SIZE, int(cx + r + 2))):
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                blend(buf, x, y, color, min(1.0, r - d + 0.5) * alpha)


def ring(buf, cx, cy, r, width, color, alpha=1.0):
    for y in range(max(0, int(cy - r - width)), min(SIZE, int(cy + r + width + 1))):
        for x in range(max(0, int(cx - r - width)), min(SIZE, int(cx + r + width + 1))):
            d = math.hypot(x - cx, y - cy)
            if abs(d - r) <= width / 2.0:
                blend(buf, x, y, color, min(1.0, width / 2.0 - abs(d - r) + 0.5) * alpha)


def rounded_rect(buf, x, y, w, h, r, color, alpha=1.0):
    for yy in range(max(0, y), min(SIZE, y + h)):
        for xx in range(max(0, x), min(SIZE, x + w)):
            cx = min(max(xx, x + r), x + w - r)
            cy = min(max(yy, y + r), y + h - r)
            d = math.hypot(xx - cx, yy - cy)
            if d <= r:
                blend(buf, xx, yy, color, min(1.0, r - d + 0.5) * alpha)


def rounded_stroke(buf, x, y, w, h, r, width, color, alpha=1.0):
    cx0, cy0 = x + w / 2.0, y + h / 2.0
    hx, hy = w / 2.0 - r, h / 2.0 - r
    for yy in range(max(0, y - 2), min(SIZE, y + h + 2)):
        for xx in range(max(0, x - 2), min(SIZE, x + w + 2)):
            qx = abs(xx - cx0) - hx
            qy = abs(yy - cy0) - hy
            d = math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r
            if abs(d) <= width / 2.0:
                blend(buf, xx, yy, color, min(1.0, width / 2.0 - abs(d) + 0.5) * alpha)


def make(maskable=False):
    buf = bytearray(SIZE * SIZE * 4)
    bg = (23, 18, 16)
    gold = (216, 180, 90)
    gold_soft = (240, 214, 150)
    dark = (12, 11, 9)
    rounded_rect(buf, 0, 0, SIZE, SIZE, 96 if not maskable else 0, bg, 1)
    pad = 0.16 if maskable else 0.08
    box = int(SIZE * (1 - pad * 2))
    ox, oy = (SIZE - box) // 2, (SIZE - box) // 2
    s = box / 512.0

    def X(v):
        return int(ox + v * s)

    def Y(v):
        return int(oy + v * s)

    def W(v):
        return max(1, int(v * s))

    rounded_rect(buf, X(36), Y(36), W(440), W(440), int(24 * s), (31, 25, 20), 1)
    rounded_stroke(buf, X(36), Y(36), W(440), W(440), int(24 * s), max(1, int(6 * s)), gold, 0.9)
    ring(buf, X(256), Y(256), int(206 * s), max(1, int(3 * s)), gold, 0.35)

    # 天平
    line(buf, X(256), Y(150), X(256), Y(382), W(13), gold, 1)          # 立柱
    line(buf, X(140), Y(196), X(372), Y(196), W(12), gold, 1)          # 横梁
    disc(buf, X(256), Y(142), W(18), gold_soft, 1)
    disc(buf, X(256), Y(142), W(8), dark, 1)
    disc(buf, X(140), Y(196), W(9), gold_soft, 1)
    disc(buf, X(372), Y(196), W(9), gold_soft, 1)
    # 链
    line(buf, X(140), Y(196), X(104), Y(266), W(5), gold, 0.9)
    line(buf, X(140), Y(196), X(176), Y(266), W(5), gold, 0.9)
    line(buf, X(372), Y(196), X(336), Y(266), W(5), gold, 0.9)
    line(buf, X(372), Y(196), X(408), Y(266), W(5), gold, 0.9)
    # 托盘
    fill_poly(buf, [(X(82), Y(264)), (X(198), Y(264)), (X(176), Y(310)), (X(104), Y(310))], gold_soft)
    fill_poly(buf, [(X(314), Y(264)), (X(430), Y(264)), (X(408), Y(310)), (X(336), Y(310))], gold_soft)
    line(buf, X(82), Y(264), X(198), Y(264), W(7), gold, 1)
    line(buf, X(314), Y(264), X(430), Y(264), W(7), gold, 1)
    # 底座
    fill_poly(buf, [(X(186), Y(392)), (X(326), Y(392)), (X(302), Y(362)), (X(210), Y(362))], gold)
    line(buf, X(180), Y(396), X(332), Y(396), W(10), gold_soft, 1)
    # 顶部小装饰
    disc(buf, X(256), Y(112), W(7), gold_soft, 0.75)

    # 右下角法槌
    line(buf, X(338), Y(352), X(420), Y(270), W(16), gold, 0.95)
    fill_poly(buf, [(X(406), Y(246)), (X(448), Y(288)), (X(424), Y(312)), (X(382), Y(270))], gold_soft)
    line(buf, X(382), Y(270), X(448), Y(288), W(4), dark, 0.35)

    return buf


def write_png(path, buf, size=512):
    rows = []
    for y in range(size):
        row = buf[(y * size) * 4:(y + 1) * size * 4]
        rows.append(b"\x00" + bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def downsample(buf, size):
    out = bytearray(size * size * 4)
    for y in range(size):
        sy = int(y * SIZE / size)
        for x in range(size):
            sx = int(x * SIZE / size)
            si = (sy * SIZE + sx) * 4
            di = (y * size + x) * 4
            out[di:di + 4] = buf[si:si + 4]
    return out


def main():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = os.path.join(here, "icons")
    os.makedirs(out, exist_ok=True)
    normal = make(False)
    mask = make(True)
    write_png(os.path.join(out, "icon-512.png"), normal, SIZE)
    write_png(os.path.join(out, "maskable-512.png"), mask, SIZE)
    for size, name in ((192, "icon-192.png"), (180, "apple-touch-icon.png")):
        write_png(os.path.join(out, name), downsample(normal, size), size)
    print("icons written:", sorted(os.listdir(out)))


if __name__ == "__main__":
    main()
