"""Generate the link-preview image (Open Graph / Twitter card): icons/social.png, 1200x630.
Requires Pillow. Run from the repo root:  python scripts/make-social.py
Uses the same strawberry (Noto Emoji, Apache License 2.0) and colours as scripts/make-icons.py.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
TOP, BOTTOM = (255, 227, 232), (255, 194, 205)
INK, MUTED = (35, 32, 28), (122, 115, 104)
HERE = Path(__file__).resolve().parent
FONTS = ["C:/Windows/Fonts/segoeuib.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
FONTS_REG = ["C:/Windows/Fonts/segoeui.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def font(paths, size):
    for p in paths:
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default()


def main():
    ramp = Image.new("RGB", (1, 2))
    ramp.putpixel((0, 0), TOP)
    ramp.putpixel((0, 1), BOTTOM)
    im = ramp.resize((W, H), Image.BILINEAR).convert("RGBA")

    berry = Image.open(HERE / "art" / "noto-strawberry.png").convert("RGBA")
    berry = berry.crop(berry.getbbox())
    size = 420
    scale = size / max(berry.size)
    berry = berry.resize((round(berry.width * scale), round(berry.height * scale)), Image.LANCZOS)
    im.alpha_composite(berry, (110, (H - berry.height) // 2))

    d = ImageDraw.Draw(im)
    d.text((600, 190), "Bookling", font=font(FONTS, 118), fill=INK)
    small = font(FONTS_REG, 40)
    for i, line in enumerate(["Read books and manga to", "feed and evolve your", "virtual pet."]):
        d.text((604, 340 + i * 56), line, font=small, fill=MUTED)

    out = HERE.parent / "icons" / "social.png"
    im.convert("RGB").save(out, optimize=True)
    print("written", out)


if __name__ == "__main__":
    main()
