"""SpriteCast manual drawing adapter. Store the jobs without starting a web server."""
import os,sys,json
from pathlib import Path
from types import SimpleNamespace
os.environ['SPRITECAST_DRAW']='manual'
sys.path.insert(0,str(Path(sys.argv[1]).resolve()/'scripts'))
import creature,manualdraw
root=Path(__file__).parent
heroes=[
('Sun Wukong, golden simian face monkey warrior in ornate gold armor and red scarf, gold staff','staff back / swing staff horizontally / hard forward staff thrust / withdraw staff','crouch coil / leap with staff overhead / descending golden smash / land low'),
('Nezha youthful warrior with twin black hair buns, red silk sash, golden hoop and flame wheels at feet','draw hoop back / step and swing / throw gold ring / catch','cross arms / rise on flame wheels / spin ring in fire / landing'),
('Erlang Shen third eye god, long black hair silver armor blue robe, three-pointed spear','coil / thrust trident / overextend in lunge / return','hand to forehead / third eye glows / brilliant blue eye ray / kneel and recover'),
('Princess Iron Fan, adult jade queen, golden floral crown, emerald flowing hanfu and green fan','draw fan / open fan / sweep right / fold','turn sideways / lift fan overhead / huge gust of jade leaves / settle back'),
('Zhu Yuanzhang mature Ming founder black winged hat goatee crimson dragon robe','draw gilded sword / raise / cut forward / retract','gather hands / lift both arms / release small golden dragon from palm / sleeves fall'),
('Zhu Di, bearded general in navy and gold armor ornate helmet blue blade','lower sword / upward cut / high guard / reset','charge blade / lift to lightning / heavy blue lightning slash / knee down'),
('white anthropomorphic cat ninja with bright cyan eyes purple hood and cloak standing on two legs','reach for star / wind up / throw shuriken / pull back','crouch / rise in spin / hurl three glowing purple ninja stars / land'),
('cobalt orange armored lion helmet solar mecha fighter with glowing visor','guard / wind up / rocket fist punch / withdraw','gather sun energy / unfold gold fins / launch bright cyan fist beam / guard')]
class Captured(Exception):pass
def capture(prompt,imgs,out,size):
 job=manualdraw.for_app(prompt,list(imgs),'landscape (3:2)')
 out.with_suffix('.txt').write_text(job[0],encoding='utf8')
 raise Captured
manualdraw.draw=capture
for i,(name,move,ult) in enumerate(heroes):
 d=root/str(i)
 poses=['breathing at rest. relaxed combat stance / inhale shoulders up / blink cloth lifted / exhale cloth falls',move,'taking damage: brace / torso reels back / stagger backward, knee bent / regain guard',ult]
 spec=dict(name=str(i),person=True,what=name,height=280,sheets={a:dict(height=280,moments=b) for a,b in zip(['idle','attack','hurt','ultimate'],poses)})
 (d/'hero.json').write_text(json.dumps(spec,indent=2))
 for k in spec['sheets']:
  try:creature.sheet(spec,d,root,SimpleNamespace(again=True,yes=True),k)
  except Captured:pass
 (d/'prompt.txt').write_text(name+'\n'+'\n'.join(f'Row {j+1}: {v}' for j,v in enumerate(poses)))

