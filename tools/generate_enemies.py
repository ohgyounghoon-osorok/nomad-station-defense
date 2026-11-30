"""Create hostile machine variants using the original enemy pixel-art palette."""
from pathlib import Path
from io import BytesIO
import base64
import re
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'sprites'/'enemies';OUT.mkdir(parents=True,exist_ok=True)
SOURCE=(ROOT/'assets.js').read_text()
INK=(31,18,49,255); RED=(246,57,106,255); PURPLE=(135,69,208,255)
METAL=(78,64,123,255); GLOW=(255,161,213,255)

def base(name):
    pattern=r"['\"]sprites/enemies/"+name+r"\.png['\"]\s*:\s*['\"]data:image/png;base64,([^'\"]+)"
    m=re.search(pattern,SOURCE)
    if not m: raise ValueError(name)
    return Image.open(BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')

def draw(name,source,shape):
    im=base(source);d=ImageDraw.Draw(im)
    if shape=='prowler':
        for dx in (0,42):
            d.polygon([(dx+4,33),(dx+1,48),(dx+8,53),(dx+13,45),(dx+11,37)],fill=METAL,outline=INK)
            d.line((dx+5,43,dx+9,48),fill=RED,width=2)
        d.polygon([(23,14),(30,5),(33,18)],fill=PURPLE,outline=INK)
    elif shape=='jammer':
        for x in (9,51):
            d.line((x,30,x,13),fill=METAL,width=4)
            d.ellipse((x-5,7,x+5,16),fill=INK)
            d.ellipse((x-3,9,x+3,15),fill=GLOW)
        d.arc((10,2,55,39),188,349,fill=PURPLE,width=3)
    elif shape=='skimmer':
        d.polygon([(2,31),(18,21),(22,40),(4,48)],fill=PURPLE,outline=INK)
        d.polygon([(45,23),(61,31),(60,49),(42,40)],fill=PURPLE,outline=INK)
        d.line((11,33,16,37),fill=GLOW,width=3)
        d.line((50,37,55,33),fill=GLOW,width=3)
    elif shape=='bulwark':
        d.polygon([(3,17),(14,15),(18,46),(9,53),(2,43)],fill=METAL,outline=INK)
        d.polygon([(48,17),(59,15),(63,42),(55,53),(46,46)],fill=METAL,outline=INK)
        d.rectangle((4,30,10,38),fill=RED,outline=INK)
        d.rectangle((54,30,60,38),fill=RED,outline=INK)
        d.polygon([(27,7),(34,2),(41,10),(38,20),(28,19)],fill=PURPLE,outline=INK)
    elif shape=='matriarch':
        for x in (2,53):
            d.polygon([(x,15),(x+8,5),(x+9,20),(x+4,30)],fill=METAL,outline=INK)
            d.line((x+4,13,x+7,18),fill=RED,width=2)
        d.polygon([(19,18),(31,2),(44,18),(49,33),(15,33)],fill=PURPLE,outline=INK)
        d.ellipse((24,15,39,30),fill=INK)
        d.ellipse((28,18,35,26),fill=RED)
        d.ellipse((30,19,33,22),fill=GLOW)
        for x in (7,51):
            d.polygon([(x,43),(x-4,57),(x+5,53)],fill=METAL,outline=INK)
    im.save(OUT/(name+'.png'))

for variant in [('prowler','scutter','prowler'),('jammer','plasma','jammer'),('skimmer','hover','skimmer'),('bulwark','shield','bulwark'),('matriarch','spider','matriarch')]:
    draw(*variant)
