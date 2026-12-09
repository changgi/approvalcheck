#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Approvalcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Approvalcheck">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="12" y="12" width="24" height="30" rx="3" fill="#f6f3e9"/>\n'
    '<rect x="17" y="18" width="14" height="2.6" rx="1.3" fill="#8a8f9c"/>\n'
    '<rect x="17" y="24" width="10" height="2.6" rx="1.3" fill="#8a8f9c"/>\n'
    '<circle cx="42" cy="22" r="4" fill="none" stroke="#a13f26" stroke-width="2.4"/>\n'
    '<circle cx="42" cy="34" r="4" fill="none" stroke="#a13f26" stroke-width="2.4"/>\n'
    '<path d="M42 26v4" stroke="#a13f26" stroke-width="2.4"/>\n'
    '<path d="M24 50h22" stroke="#a13f26" stroke-width="2.4" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([12 * s, 12 * s, 36 * s, 42 * s], radius=max(1, int(3 * s)), fill=(246, 243, 233))
        d.rectangle([17 * s, 18 * s, 31 * s, 20.6 * s], fill=(138, 143, 156))
        d.rectangle([17 * s, 24 * s, 27 * s, 26.6 * s], fill=(138, 143, 156))
        w = max(1, int(2.4 * s))
        d.ellipse([38 * s, 18 * s, 46 * s, 26 * s], outline=SIGNAL, width=w)
        d.ellipse([38 * s, 30 * s, 46 * s, 38 * s], outline=SIGNAL, width=w)
        d.line([42 * s, 26 * s, 42 * s, 30 * s], fill=SIGNAL, width=w)
        d.line([24 * s, 50 * s, 46 * s, 50 * s], fill=SIGNAL, width=w)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([76, 63, 100, 96], radius=3, fill=(246, 243, 233))
    d.rectangle([81, 70, 95, 73], fill=(138, 143, 156))
    d.ellipse([101, 64, 111, 74], outline=SIGNAL, width=3)
    d.ellipse([101, 80, 111, 90], outline=SIGNAL, width=3)
    d.line([106, 74, 106, 80], fill=SIGNAL, width=3)
    d.text((136, 50), "Approvalcheck", font=serif_b(38), fill=INK)
    d.text((138, 106), "결재선 판정 · signature line check", font=sans(17), fill=MUT)

    d.text((64, 168), "이 결재는", font=serif_b(52), fill=INK)
    d.text((64, 234), "순서대로 갔나", font=serif_b(52), fill=INK)
    d.text((64, 330), "단계 순서·직급 상향·일시·완결·대결과 후결·협조·시행·반려를", font=sans(21), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 끊긴 결재선을 행 번호로 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛공단 결재 대장", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(247, 230, 224), outline=SIGNAL, width=2)
    d.text((794, 206), "F", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "32.6", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.96, "ok"), (2, 0.95, "ok"), (3, 0.96, "ok"), (4, 0.94, "ok"),
            (5, 0.88, "mid"), (6, 0.95, "ok"), (7, 0.83, "mid"), (8, 0.96, "ok")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 13], radius=5, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 13], radius=5, fill=col)
        y += 21
    d.text((770, 474), "13문서 · 37단계 · 지적 21건 · 미결 1", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/approvalcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
