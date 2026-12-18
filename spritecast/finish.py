"""Finish 4 stacked SpriteCast manual sheets, then pack on one common baseline."""
from pathlib import Path
import sys,os,json,subprocess
os.environ['SPRITECAST_KEY']='white'
sys.path.insert(0,str(Path(sys.argv[1]).resolve()/'scripts'))
import creature
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parent
assets=root.parent/'src/assets/painted'
assets.mkdir(exist_ok=True)
def split(counts):
    cuts=[0]
    for j in range(1,4):
        mid=len(counts)*j/4
        lo,hi=int(mid-len(counts)*.059),int(mid+len(counts)*.059)
        cuts.append(min(range(lo,hi),key=lambda k:counts[k]+abs(mid-k)*.046))
    return cuts+[len(counts)]
def finish(i):
    d=root/str(i)
    spec=json.loads((d/'hero.json').read_text())
    im=Image.open(d/'drawn.png').convert('RGB')
    cuts=split(creature.CL.white_key(im).sum(1))
    frames=[]
    for a,(name,params) in enumerate(spec['sheets'].items()):
        row=im.crop((0,cuts[a],im.width,cuts[a+1]))
        row.save(d/(name+'-drawn.png'))
        # Keep every row in original source scale, even the jump or crouch.
        mask=creature.CL.white_key(row)
        part=mask[:,:im.width//4]
        b=np.where(part.sum(1)>2)[0]
        params['height']=int(b[-1]-b[0]+1)
        creature.cut_sheet(spec,d,name)
        strip=Image.open(d/'out'/(name+'.png')).convert('RGBA')
        cw=strip.width//4
        for j in range(4):
            f=strip.crop((cw*j,0,cw*(j+1),strip.height))
            frames.append(f.crop(f.getbbox()))
    scale=min(348/max(f.height for f in frames),452/max(f.width for f in frames))
    atlas=Image.new('RGBA',(464*4,368*4))
    for j,f in enumerate(frames):
        sz=tuple(round(s*scale) for s in f.size)
        f=f.resize(sz,Image.Resampling.LANCZOS)
        atlas.alpha_composite(f,(j%4*464+(464-f.width)//2,j//4*368+356-f.height))
    out=d/'painted.png'
    atlas.save(out)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(out),'-c:v','libwebp','-quality','90',str(assets/f'{i}.webp')],check=True)
    print(i,cuts,[(f.width,f.height) for f in frames])
for i in sys.argv[2:]:finish(i)

