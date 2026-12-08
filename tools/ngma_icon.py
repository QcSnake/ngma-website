"""Builds the NGMA PNG/ICO icon set (N + green forward chevron).

logo.svg, favicon.svg and site.webmanifest are edited by hand.
Original notes (from the portfolio version) follow.


Market ar samma banor som ligger i sidhuvudet: M, en stapel, och ett
gront K. Varje ikonstorlek ritas for sig i stallet for att skalas ner
fran en stor bild, sa 16x16 far tjockare streck och ar lasbart. Allt
ritas i 8x och provas ner, annars blir diagonalerna taggiga.

    pip install pillow
    python tools/mk_icon.py

Skriver images/favicon.svg, images/logo.svg, images/favicon.ico,
images/apple-touch-icon.png, images/icon-192.png, images/icon-512.png
och site.webmanifest. Kor om det har om market andras.
"""
import io
import json
import struct
from pathlib import Path

from PIL import Image, ImageDraw

BG = (10, 10, 10, 255)
INK = (255, 255, 255, 255)
GRON = (65, 137, 221, 255)  # Somali blue #4189DD
SS = 8  # overprovning

# banorna i ett rutnat pa 64 enheter, identiska med sidhuvudets svg
M = [(13, 45.5), (13, 18.5), (30, 45.5), (30, 18.5)]  # N
BAR = [(39, 18.5), (39, 45.5)]
K = [(40, 18.5), (51, 32), (40, 45.5)]  # forward chevron


def rita(size, sw=5.0, pad=6.0):
    """En ikon i angiven storlek. sw ar strecktjockleken i rutnatets
    enheter, pad marginalen runt market. Market centreras alltid."""
    W = size * SS
    im = Image.new("RGBA", (W, W), BG)
    d = ImageDraw.Draw(im)
    banor = [(M, INK), (K, GRON)]

    xs = [p[0] for b, _ in banor for p in b]
    ys = [p[1] for b, _ in banor for p in b]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    bw, bh = x1 - x0, y1 - y0
    inner = 64 - 2 * pad
    k = min(inner / (bw + sw), inner / (bh + sw))
    ox = (64 - bw * k) / 2 - x0 * k
    oy = (64 - bh * k) / 2 - y0 * k
    u = W / 64.0

    def T(p):
        return ((p[0] * k + ox) * u, (p[1] * k + oy) * u)

    for bana, farg in banor:
        d.line([T(p) for p in bana], fill=farg,
               width=max(1, round(sw * k * u)), joint="curve")
    return im.resize((size, size), Image.LANCZOS)


def skriv_ico(sokvag, ritningar):
    """ICO for hand, med en png per storlek. PIL:s egen ICO-skrivare
    provar bara ner basbilden, vilket ger mos vid 16 px."""
    pngs = []
    for im in ritningar:
        buf = io.BytesIO()
        im.save(buf, format="PNG")
        pngs.append((im.width, buf.getvalue()))

    ut = io.BytesIO()
    ut.write(struct.pack("<HHH", 0, 1, len(pngs)))
    offset = 6 + 16 * len(pngs)
    for n, data in pngs:
        ut.write(struct.pack("<BBBBHHII", n % 256, n % 256, 0, 0, 1, 32,
                             len(data), offset))
        offset += len(data)
    for _, data in pngs:
        ut.write(data)
    Path(sokvag).write_bytes(ut.getvalue())


def svg(pad=6.0, sw=5.0):
    """Samma inramning som rasterikonerna, uttryckt som en transform."""
    x0, x1, y0, y1 = 13.0, 51.0, 18.5, 45.5
    bw, bh = x1 - x0, y1 - y0
    k = min((64 - 2 * pad) / (bw + sw), (64 - 2 * pad) / (bh + sw))
    ox = (64 - bw * k) / 2 - x0 * k
    oy = (64 - bh * k) / 2 - y0 * k
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" '
        'width="64" height="64" role="img" aria-label="MK">\n'
        '  <rect width="64" height="64" fill="#0a0a0a"/>\n'
        f'  <g transform="translate({ox:.2f} {oy:.2f}) scale({k:.4f})" '
        'fill="none" stroke-width="5" stroke-linecap="butt" '
        'stroke-linejoin="miter">\n'
        '    <polyline points="13,45.5 13,18.5 21.5,31 30,18.5 30,45.5" '
        'stroke="#ffffff"/>\n'
        '    <path d="M39 18.5 V45.5" stroke="#ffffff"/>\n'
        '    <polyline points="51,18.5 40,32 51,45.5" stroke="#2fae72"/>\n'
        '  </g>\n</svg>\n'
    )


def bygg():
    out = Path("images")
    rita(180, 5.0, 11).convert("RGB").save(out / "apple-touch-icon.png")
    rita(192, 5.0, 9).convert("RGB").save(out / "icon-192.png")
    rita(512, 5.0, 9).convert("RGB").save(out / "icon-512.png")
    # 16 och 32 far tjockare streck an 48, annars forsvinner de
    skriv_ico(out / "favicon.ico",
              [rita(16, 5.6, 6), rita(32, 5.2, 6), rita(48, 5.0, 6)])

    print("ikoner byggda")


if __name__ == "__main__":
    bygg()
