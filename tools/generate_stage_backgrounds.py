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