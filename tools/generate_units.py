"""Generate distinct expansion sprites from the game's original pixel-art palette."""
from pathlib import Path
from io import BytesIO
import base64
import re
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'sprites' / 'allies'
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = (ROOT / 'assets.js').read_text()
INK = (26, 33, 48, 255)
STEEL = (108, 122, 131, 255)
LIGHT = (231, 239, 225, 255)


def base(name):
    pattern = r"['\"]sprites/allies/" + name + r"\.png['\"]\s*:\s*['\"]data:image/png;base64,([^'\"]+)"
    match = re.search(pattern, SOURCE)
    if not match:
        raise ValueError('Missing source sprite: ' + name)
    return Image.open(BytesIO(base64.b64decode(match.group(1)))).convert('RGBA')


def paint(name, source, accent, shape):
    im = base(source)
    pixels = im.load()
    # Shift only the warm orange armor paint, keeping every original highlight,
    # shaded edge and blue visor pixel from the source sprite.
    for y in range(64):
        for x in range(64):
            r, g, b, a = pixels[x, y]
            if a and r > 115 and r > g * 1.22 and g > b * 1.22:
                v = min(1.4, max(.5, r / 215))
                pixels[x, y] = (*[min(255, round(c * v)) for c in accent], a)
    d = ImageDraw.Draw(im)
    c = (*accent, 255)

    def rect(p, fill, outline=INK):
        d.rectangle(p, fill=fill, outline=outline)

    if shape == 'scout':
        d.polygon([(7, 35), (2, 28), (5, 45), (15, 47)], fill=c, outline=INK)
        d.polygon([(51, 35), (61, 27), (58, 46), (49, 47)], fill=c, outline=INK)
        rect((29, 11, 31, 25), STEEL)
        rect((25, 8, 36, 13), LIGHT)
        rect((28, 9, 33, 11), c, None)
    elif shape == 'sniper':
        rect((42, 32, 61, 38), STEEL)
        rect((50, 28, 59, 31), INK)
        rect((51, 29, 58, 30), c, None)
        rect((57, 38, 59, 42), LIGHT)
        d.line((39, 36, 61, 36), fill=LIGHT, width=2)
    elif shape == 'heavy':
        d.polygon([(7, 23), (1, 30), (3, 49), (15, 54), (22, 47), (19, 27)], fill=INK)
        d.polygon([(7, 27), (4, 32), (6, 46), (14, 50), (19, 45), (17, 29)], fill=c)
        rect((8, 33, 14, 40), LIGHT)
        rect((24, 14, 34, 18), STEEL)
    elif shape == 'emp':
        for x in (9, 52):
            rect((x-2, 26, x+2, 40), STEEL)
            rect((x-4, 25, x+4, 28), c)
            rect((x-4, 37, x+4, 40), c)
        d.arc((12, 5, 53, 43), 200, 330, fill=c, width=3)
    elif shape == 'titan':
        rect((0, 17, 17, 34), STEEL)
        rect((45, 17, 63, 34), STEEL)
        for x in (4, 10, 50, 56):
            rect((x, 21, x+4, 27), INK, c)
        rect((28, 11, 38, 14), c)
    elif shape == 'omega':
        rect((44, 29, 62, 39), STEEL)
        rect((55, 31, 62, 37), c)
        d.line((44, 33, 63, 33), fill=LIGHT, width=2)
        rect((8, 17, 12, 32), c)
    elif shape == 'sentinel':
        d.ellipse((3, 4, 31, 21), fill=INK)
        d.ellipse((5, 5, 28, 18), fill=c)
        d.ellipse((9, 7, 25, 16), fill=STEEL)
        d.ellipse((14, 10, 20, 14), fill=LIGHT)
        rect((20, 18, 23, 29), STEEL)
    elif shape == 'atlas':
        rect((1, 45, 62, 58), INK)
        rect((4, 48, 59, 55), STEEL)
        for x in range(7, 57, 10):
            rect((x, 49, x+4, 54), c, None)
        rect((6, 22, 22, 37), STEEL)
        rect((42, 22, 59, 37), STEEL)
    elif shape == 'nova':
        for x in (4, 48):
            rect((x, 12, x+11, 34), STEEL)
            rect((x+3, 13, x+8, 21), c)
            d.polygon([(x+2, 34), (x+5, 44), (x+9, 34)], fill=c, outline=INK)
    elif shape == 'eclipse':
        d.polygon([(12, 28), (0, 15), (3, 47), (19, 51)], fill=c, outline=INK)
        d.polygon([(44, 28), (63, 14), (60, 47), (47, 51)], fill=c, outline=INK)
        d.line((5, 36, 15, 42), fill=LIGHT, width=2)
        d.line((50, 42, 59, 35), fill=LIGHT, width=2)
    im.save(OUT / (name + '.png'))


for item in [
    ('scout', 'support', (59, 211, 173), 'scout'),
    ('sniper', 'gunner', (52, 159, 237), 'sniper'),
    ('heavy', 'guardian', (220, 159, 65), 'heavy'),
    ('emp', 'support', (152, 100, 241), 'emp'),
    ('titan', 'missile', (234, 94, 66), 'titan'),
    ('omega', 'gunner', (233, 78, 84), 'omega'),
    ('sentinel', 'support', (85, 207, 116), 'sentinel'),
    ('atlas', 'guardian', (226, 176, 80), 'atlas'),
    ('nova', 'missile', (235, 104, 169), 'nova'),
    ('eclipse', 'gunner', (129, 107, 237), 'eclipse'),
]:
    paint(*item)
