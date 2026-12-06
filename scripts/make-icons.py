"""Generate the original Bookling icons (an open book with a round creature peeking out).
Requires Pillow. Run from the repo root:  python scripts/make-icons.py
The art is original: it is not based on any existing character.
"""
from pathlib import Path
from PIL import Image, ImageDraw

BG = (228, 87, 46)        # accent orange
PAGE = (255, 248, 238)
PAGE_SHADE = (236, 220, 196)
BODY = (255, 196, 61)
BODY_SHADE = (240, 165, 30)
INK = (35, 32, 28)
BASE = 1024               # draw big, then downsample for clean edges


def art(size_pad):
    """Draw the artwork on a BASE x BASE canvas. size_pad = fraction of the canvas left empty on each side."""
    im = Image.new("RGBA", (BASE, BASE), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = (1 - 2 * size_pad)            # content scale
    ox = oy = size_pad * BASE

    def P(x, y):                      # map 0..1000 design space to canvas
        return (ox + x / 1000 * BASE * s, oy + y / 1000 * BASE * s)

    def box(x0, y0, x1, y1):
        return [*P(x0, y0), *P(x1, y1)]

    # creature body (round) peeking above the book
    d.ellipse(box(300, 190, 700, 590), fill=BODY)
    d.ellipse(box(330, 215, 670, 560), fill=BODY)
    d.pieslice(box(300, 190, 700, 590), 20, 160, fill=BODY_SHADE)  # soft belly shade
    d.ellipse(box(300, 190, 700, 590), outline=None)
    d.ellipse(box(300, 190, 700, 570), fill=BODY)                  # redraw top to keep shade low
    # leaf sprout on top
    d.polygon([P(500, 195), P(560, 95), P(640, 130), P(580, 215)], fill=(76, 175, 80))
    d.polygon([P(500, 195), P(440, 110), P(370, 150), P(430, 215)], fill=(56, 142, 60))
    # eyes
    for cx in (425, 575):
        d.ellipse(box(cx - 32, 360, cx + 32, 440), fill=INK)
        d.ellipse(box(cx - 12, 372, cx + 8, 392), fill=(255, 255, 255))
    # smile
    d.arc(box(445, 400, 555, 480), 20, 160, fill=INK, width=int(14 * BASE / 1000 * s))
    # open book: two pages with a spine
    left = [P(110, 560), P(500, 610), P(500, 880), P(110, 820)]
    right = [P(890, 560), P(500, 610), P(500, 880), P(890, 820)]
    d.polygon(left, fill=PAGE)
    d.polygon(right, fill=PAGE)
    d.polygon([P(500, 610), P(890, 560), P(890, 575), P(500, 626)], fill=PAGE_SHADE)
    d.polygon([P(110, 560), P(500, 610), P(500, 626), P(110, 575)], fill=PAGE_SHADE)
    d.line([P(500, 610), P(500, 880)], fill=PAGE_SHADE, width=int(10 * BASE / 1000 * s))
    # text lines on the pages
    for i, y in enumerate((655, 705, 755)):
        d.line([P(170, y + i * 4), P(450, y + 28)], fill=PAGE_SHADE, width=int(9 * BASE / 1000 * s))
        d.line([P(550, y + 28), P(830, y + i * 4)], fill=PAGE_SHADE, width=int(9 * BASE / 1000 * s))
    return im


def finish(content, out, size, rounded):
    bg = Image.new("RGBA", (BASE, BASE), BG + (255,))
    bg.alpha_composite(content)
    if rounded:                        # "any" icons get rounded corners; maskable stays full-bleed
        mask = Image.new("L", (BASE, BASE), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, BASE - 1, BASE - 1], radius=int(BASE * 0.22), fill=255)
        clear = Image.new("RGBA", (BASE, BASE), (0, 0, 0, 0))
        bg = Image.composite(bg, clear, mask)
    bg.resize((size, size), Image.LANCZOS).save(out, optimize=True)


def main():
    out = Path(__file__).resolve().parent.parent / "icons"
    out.mkdir(exist_ok=True)
    regular = art(0.10)
    maskable = art(0.22)               # keeps the art inside the 80% safe zone for adaptive icons
    finish(regular, out / "icon-192.png", 192, True)
    finish(regular, out / "icon-512.png", 512, True)
    finish(maskable, out / "icon-maskable-512.png", 512, False)
    finish(regular, out / "apple-touch-icon.png", 180, False)   # iOS rounds it itself
    finish(regular, out / "favicon-32.png", 32, True)
    print("icons written to", out)


if __name__ == "__main__":
    main()
