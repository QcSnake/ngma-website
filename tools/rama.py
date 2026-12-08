"""Ramar in en skarmbild som ett objekt pa ett 16:9-falt.

Tva av skarmbilderna var ett litet fonster mitt i ett stort tomt falt.
I fullbredd forstorar sidan bara tomrummet. Det har hittar sjalva
innehallet, beskar till det, och satter det centrerat pa ett falt i
appens egen bakgrundsfarg. Originalen ror den aldrig.

    pip install pillow
    python tools/rama.py
"""
from PIL import Image, ImageChops


def innehall(im, tol=14):
    """Ramen runt allt som skiljer sig fran hornfargen, plus fargen."""
    bg = im.getpixel((2, 2))
    d = ImageChops.difference(im, Image.new("RGB", im.size, bg))
    r, g, b = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b)
    return m.point(lambda v: 255 if v > tol else 0).getbbox(), bg


def rama(src, dst, hojd=0.76, bredd=1920, tol=14):
    """hojd ar hur stor andel av faltets hojd objektet ska ta."""
    im = Image.open(src).convert("RGB")
    box, bg = innehall(im, tol)
    obj = im.crop(box)
    H = round(bredd * 9 / 16)
    k = min(H * hojd / obj.height, bredd * 0.82 / obj.width)
    obj = obj.resize((max(1, round(obj.width * k)),
                      max(1, round(obj.height * k))), Image.LANCZOS)
    duk = Image.new("RGB", (bredd, H), bg)
    duk.paste(obj, ((bredd - obj.width) // 2, (H - obj.height) // 2))
    duk.save(dst, optimize=True)
    print(dst, "innehall", box, "falt", bg)


if __name__ == "__main__":
    rama("images/Auto-mail.png", "images/auto-mail-ram.png", hojd=0.80)
    rama("images/Tictactoe.png", "images/tictactoe-ram.png")
