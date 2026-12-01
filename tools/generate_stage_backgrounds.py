"""Stage-specific pixel-art backdrops derived from the established Mars scene."""
from pathlib import Path
from io import BytesIO
import base64
import re
from PIL import Image, ImageDraw, ImageEnhance

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'background';OUT.mkdir(exist_ok=True)
s=(ROOT/'assets.js').read_text()
m=re.search(r"['\"]background/mars_battlefield_draft.png['\"]\s*:\s*['\"]data:image/png;base64,([^'\"]+)",s)
if not m:raise RuntimeError('Missing original Mars art')
base=Image.open(BytesIO(base64.b64decode(m.group(1)))).convert('RGB')
W,H=base.size


def stage(tint,name):
    image=Image.blend(base,Image.new('RGB',base.size,tint),.28)
    d=ImageDraw.Draw(image)
    ink='#292436';panel='#646272';shine='#dbd3bb';orange='#f6a34b';blue='#66c8ff'
    def box(x0,y0,x1,y1,fill,outline=ink,width=4):d.rectangle((x0,y0,x1,y1),fill=fill,outline=outline,width=width)
    def beams(x,y,width,height,color=panel):
        box(x,y,x+width,y+height,color)
        for yy in range(y+14,y+height,24):d.line((x+5,yy,x+width-5,yy),fill=shine,width=2)
    if name=='quarry':
        # Industrial extraction yard: gantry, crusher, drill towers, ore wagons.
        box(0,125,300,353,'#565268');box(16,151,260,320,'#303f53')
        for x in range(36,260,47):box(x,182,x+22,205,orange,width=2)
        box(322,151,725,349,'#535064');box(348,177,700,328,'#666879')
        for x in range(365,686,46):box(x,200,x+20,221,'#efb454',width=2)
        box(412,96,467,340,'#656272');box(570,78,620,340,'#656272')
        for x in (431,588):box(x,111,x+17,322,'#2b3648',width=2)
        box(398,82,638,106,'#6f6b78');box(380,103,654,113,orange,width=2)
        d.line((456,112,456,267),fill=shine,width=6);box(438,260,474,284,'#eb9a3d')
        box(817,165,1220,346,'#484858');box(836,186,1188,325,'#696979')
        box(888,124,1034,165,'#545466');box(935,75,977,153,'#59586b')
        for x in range(858,1180,43):box(x,215,x+18,237,'#f5a750',width=2)
        d.polygon([(0,338),(260,338),(405,441),(370,458),(245,367),(0,367)],fill='#33323e',outline=ink,width=5)
        for x in range(25,320,46):d.line((x,346,x+68,400),fill=orange,width=5)
        for x in (145,1035):
            box(x-45,373,x+45,421,'#55576a');box(x-38,379,x+38,407,'#d3aa64')
            for j in range(3):box(x-32+j*25,410,x-13+j*25,430,'#393747',width=2)
        d.line((0,501,W,501),fill='#3d323e',width=12)
        for x in range(0,W,55):d.line((x,495,x+28,506),fill='#d0995b',width=5)
    else:
        # Communications outpost: darkened skyline, three dishes and lit cable runs.
        box(0,144,301,351,'#363f58');box(38,179,255,335,'#48536c')
        for x in range(54,245,48):box(x,211,x+24,238,blue,width=2)
        box(358,184,827,352,'#343f58');box(394,214,792,335,'#4c576b')
        for x in range(418,781,38):box(x,238,x+13,263,blue,width=2)
        box(864,132,1220,351,'#353e55');box(887,174,1180,331,'#49516a')
        for x in range(909,1170,55):box(x,215,x+21,243,blue,width=2)
        for x,y,r in ((167,95,73),(635,90,90),(1062,83,75)):
            d.line((x,250,x,y+36),fill=ink,width=22);d.line((x,250,x,y+36),fill='#7d889b',width=15)
            d.ellipse((x-r,y-r//3,x+r,y+r//3),fill='#303c5d',outline=shine,width=7)
            d.arc((x-r+12,y-r//3+6,x+r-12,y+r//3-6),195,350,fill=blue,width=6)
            box(x-12,y-11,x+12,y+11,'#b8cbde',width=2)
            d.line((x+11,y-7,x+r//2,y-r//2),fill=ink,width=8)
        for yy in (389,421):
            d.line((0,yy,W,yy),fill='#333c52',width=12)
            for x in range(28,W,95):box(x,yy-6,x+22,yy+4,blue,width=2)
        box(523,360,718,407,'#424b66')
        for x in (548,604,659):box(x,370,x+27,387,blue,width=2)
    # Keep strong pixel edges and the same ground texture as the original game.
    image.quantize(colors=256,method=Image.Quantize.MEDIANCUT).save(OUT/(name+'.png'),optimize=True)

stage('#8d6a45','quarry')
stage('#193858','relay')

# Later sectors retain the established terrain but have distinct silhouettes,
# lighting, structure spacing, and foreground markers.
sectors=[
 ('solar','#b68c3c','#eac566','solar'),('canyon','#7b4039','#f5a86e','canyon'),
 ('lab','#405a70','#8ce4e6','lab'),('ice','#677c8e','#c3ebf5','ice'),
 ('forge','#62363d','#ff9252','forge'),('vault','#39385c','#bdabf1','vault'),
 ('core','#252c52','#ff7285','core')]
for number,(name,tint,light,kind) in enumerate(sectors,4):
    im=Image.blend(base,Image.new('RGB',base.size,tint),.42)
    d=ImageDraw.Draw(im)
    # Distinct skyline with a common pixel-art construction language.
    for i in range(5):
        x=38+i*247+(number%2)*21;y=145+(i%3)*31;top=y+(i%2)*42
        if kind in ('canyon','ice'):
            d.polygon([(x-25,350),(x+35,top-42),(x+125,top),(x+180,350)],fill='#6b5365' if kind=='canyon' else '#899aa8',outline='#2d3046',width=6)
            d.line((x+35,top-42,x+80,350),fill=light,width=5)
        elif kind=='solar':
            d.rectangle((x,top,x+160,top+22),fill='#33445a',outline='#242b3d',width=5)
            for j in range(5):d.rectangle((x+8+j*30,top+4,x+28+j*30,top+17),fill='#d9a64e')
            d.line((x+80,top+23,x+80,350),fill='#495269',width=20)
        elif kind=='core':
            d.ellipse((x+15,top-65,x+145,top+66),fill='#683c58',outline=light,width=9)
            d.rectangle((x+70,top-95,x+90,350),fill='#303b5a',outline='#20283c',width=5)
        else:
            d.rectangle((x,top,x+166,352),fill='#35445a' if kind=='lab' else '#494054',outline='#252a3c',width=7)
            for j in range(3):d.rectangle((x+20+j*46,top+34,x+46+j*46,top+62),fill=light,outline='#252a3c',width=3)
            if kind=='vault':d.arc((x-12,top-50,x+178,top+24),180,360,fill=light,width=9)
            if kind=='forge':d.polygon([(x+75,top),(x+100,top-70),(x+125,top)],fill='#e17a4b')
    for x in range(10,W,135):
        d.rectangle((x,385,x+50,390),fill=light)
        d.line((x+24,390,x+24,425),fill='#30364a',width=8)
    im.quantize(colors=256,method=Image.Quantize.MEDIANCUT).save(OUT/(name+'.png'),optimize=True)