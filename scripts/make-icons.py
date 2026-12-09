"""Generate the Bookling icons: a strawberry on the same light red as the berry sticker card.
Requires Pillow. Run from the repo root:  python scripts/make-icons.py

The strawberry is the Noto Emoji image U+1F353 (tag v2.047, Apache License 2.0),
https://github.com/googlefonts/noto-emoji, kept in scripts/art/.
Give the output files a new suffix when the art changes, so installed apps notice it.
"""
from pathlib import Path
from PIL import Image, ImageDraw

TOP = (255, 227, 232)     # #ffe3e8, as in .sticker (css/style.css)
BOTTOM = (255, 194, 205)  # #ffc2cd
BASE = 1024               # compose big, then downsample for clean edges
SUFFIX = "-v2"
HERE = Path(__file__).resolve().parent


def background():
    ramp = Image.new("RGB", (1, 2))
    ramp.putpixel((0, 0), TOP)
    ramp.putpixel((0, 1), BOTTOM)
    return ramp.resize((BASE, BASE), Image.BILINEAR).convert("RGBA")


def finish(berry, out, size, fill, rounded):
    """fill = fraction of the canvas taken by the strawberry's longest side."""
    scale = BASE * fill / max(berry.size)
    art = berry.resize((round(berry.width * scale), round(berry.height * scale)), Image.LANCZOS)
    im = background()
    im.alpha_composite(art, ((BASE - art.width) // 2, (BASE - art.height) // 2))
    if rounded:                        # "any" icons get rounded corners; maskable stays full-bleed
        mask = Image.new("L", (BASE, BASE), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, BASE - 1, BASE - 1], radius=int(BASE * 0.22), fill=255)
        im = Image.composite(im, Image.new("RGBA", (BASE, BASE), (0, 0, 0, 0)), mask)
    im.resize((size, size), Image.LANCZOS).save(out, optimize=True)


def main():
    out = HERE.parent / "icons"
    out.mkdir(exist_ok=True)
    berry = Image.open(HERE / "art" / "noto-strawberry.png").convert("RGBA")
    berry = berry.crop(berry.getbbox())
    finish(berry, out / f"icon-192{SUFFIX}.png", 192, 0.72, True)
    finish(berry, out / f"icon-512{SUFFIX}.png", 512, 0.72, True)
    finish(berry, out / f"icon-maskable-512{SUFFIX}.png", 512, 0.58, False)  # inside the 80% safe zone
    finish(berry, out / f"apple-touch-icon{SUFFIX}.png", 180, 0.70, False)   # iOS rounds it itself
    finish(berry, out / f"favicon-32{SUFFIX}.png", 32, 0.90, True)
    print("icons written to", out)


if __name__ == "__main__":
    main()
