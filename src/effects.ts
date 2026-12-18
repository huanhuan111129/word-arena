import type {IAudio} from './audio/types'

const colors=['#ffac22','#ff462b','#36bcff','#30ef9a','#ff7834','#738cff','#c178ff','#31e7ff']
const tau=Math.PI*2
type Point={x:number,y:number}
type Cast={onHit?:()=>void,start:number,from:Point,to:Point,hero:number,tier:number,delay:number,hit:boolean,kind:'attack'|'heal'|'guard',target:HTMLElement}

function center(el:Element){
 const r=el.getBoundingClientRect()
 return {x:r.left+r.width*.5,y:r.top+r.height*.46}
}

// All paths use viewport coordinates, including the rotated second player.
export function effects(root:HTMLElement,ids:number[],audio:IAudio){
 const canvas=document.createElement('canvas')
 canvas.className='vfx'
 canvas.setAttribute('aria-hidden','true')
 root.appendChild(canvas)
 const c=canvas.getContext('2d')!
 let active:Cast[]=[],frame=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function reset(){
 cancelAnimationFrame(frame);frame=0;active=[]
 if(!c)return
 const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2800000/(innerWidth*innerHeight)))
 canvas.width=innerWidth*d;canvas.height=innerHeight*d
 c.setTransform(d,0,0,d,0,0);c.globalCompositeOperation='lighter'
 }
 reset()
 window.addEventListener('resize',reset)
 function glow(r:number,color:string){
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'white');g.addColorStop(.22,color);g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)
 }
 function ring(r:number,n:number,angle:number,color:string){
 c.save();c.rotate(angle);c.lineWidth=1.6;c.strokeStyle=color
 for(const size of [r,r*.88]){c.beginPath();c.arc(0,0,size,0,tau);c.stroke()}
 for(let i=0;i<n;i++){
 c.rotate(tau/n);c.beginPath();c.moveTo(0,-r*1.18);c.lineTo(r*.08,-r*.91);c.lineTo(0,-r*.58);c.lineTo(-r*.08,-r*.91);c.closePath();c.stroke()
 }
 c.restore()
 }
 function projectile(x:Cast,t:number,color:string){
 const special=x.tier===4
 const dx=x.to.x-x.from.x,dy=x.to.y-x.from.y
 const dist=Math.hypot(dx,dy),bow=Math.min(dist*.19,84)
 const path=(q:number)=>({x:x.from.x+dx*q-Math.sin(q*Math.PI)*dy*bow/dist,y:x.from.y+dy*q+Math.sin(q*Math.PI)*dx*bow/dist})
 const pos=path(t)
 // Tapered outer aura, bright core and an elemental spiral.
 for(let layer=0;layer<3;layer++){
 c.strokeStyle=layer===0?color+'48':layer===1?color:'#fff6dc'
 c.lineCap='round'
 let last=pos
 for(let i=1;i<=24;i++){
 const q=Math.max(0,t-i*(special ? .026 : .016)),p=path(q)
 const wave=layer===2?0:Math.sin(i*.56+t*12)*i*.36
 p.x+=wave*dy/dist;p.y-=wave*dx/dist
 c.lineWidth=Math.max(.45,(1-i/25)*[16,6,2][layer]*(special?2:1))
 c.beginPath();c.moveTo(last.x,last.y);c.lineTo(p.x,p.y);c.stroke();last=p
 }
 }
 c.translate(pos.x,pos.y);c.rotate(Math.atan2(dy,dx))
 const size=special?32:12+x.tier*2
 glow(size*1.6,color)
 c.strokeStyle='#fff4ce';c.lineWidth=2
 if(x.hero===4){
 // A serpentine flame dragon, with two horns and trailing whiskers.
 c.scale(size/30,size/30);c.fillStyle='#ffbc42'
 for(let j=12;j>=0;j--){
 c.beginPath();c.arc(-j*7,Math.sin(j*.59)*j*1.4,12-j*.7,0,tau);c.fill()
 }
 c.beginPath();c.moveTo(-6,0);c.lineTo(-26,-30);c.lineTo(9,-12);c.lineTo(30,1);c.lineTo(5,5);c.lineTo(22,15);c.lineTo(-11,11);c.fill();c.stroke()
 c.beginPath();c.moveTo(21,0);c.quadraticCurveTo(4,-32,-40,-16);c.stroke()
 c.fillStyle='white';c.fillRect(5,-7,7,3)
 }else if(x.hero===5){
 for(let j=0;j<3;j++){
 c.beginPath();c.arc(-size*j*.65,0,size*1.25,-1.45,1.45)
 c.lineWidth=5-j;c.stroke()
 }
 }else if(x.hero===7){
 c.fillStyle='#ffde76'
 for(let j=0;j<6;j++){c.rotate(tau/6);c.beginPath();c.moveTo(-4,-size*.7);c.lineTo(3,-size*1.65);c.lineTo(7,-size);c.fill()}
 ring(size*.85,6,-t*7,color)
 }else if(x.hero===2){
 for(let j=-1;j<=1;j++){
 c.beginPath();c.moveTo(size,0)
 for(let i=1;i<=9;i++)c.lineTo(size-i*size*.6,(Math.sin(43*t+i*5+j)*.55+j*.5)*size)
 c.stroke()
 }
 }else if(x.hero===0){
 c.fillStyle='#fff9cf';c.fillRect(-size*1.5,-3,size*2.7,6)
 for(let j=-1;j<=1;j++)c.strokeRect(j*size-4,-6,8,12)
 }else if(x.hero===3||x.hero===6){
 c.rotate(t*13);const n=x.hero===3?6:4
 for(let j=0;j<n;j++){c.rotate(tau/n);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(size,-size,size*1.25,0);c.quadraticCurveTo(size*.6,-size*.35,0,0);c.stroke()}
 }else ring(size,x.hero===1?8:3,t*8,color)
 }
 function burst(x:Cast,t:number,color:string){
 const special=x.tier===4,r=Math.min(145,innerWidth*.21)*(special?1.55:.65+.12*x.tier)
 c.translate(x.to.x,x.to.y)
 c.globalAlpha=1-t
 if(x.kind==='heal'){
 c.fillStyle=color
 for(let i=0;i<9;i++){
 const px=Math.sin(i*17)*r*.6,py=(.45-t+(i%3)*.18)*r
 c.fillRect(px-6,py-2,12,4);c.fillRect(px-2,py-6,4,12)
 }
 return
 }
 if(special||x.kind==='guard')ring(r*(.4+.5*Math.sqrt(t)),x.kind==='guard'?6:12,t*1.7,color)
 const reach=r*(1-Math.pow(1-t,3))
 c.lineWidth=3*(1-t)+.2;c.strokeStyle=color
 c.beginPath();c.arc(0,0,reach*.82,0,tau);c.stroke()
 if(t<.46){c.globalAlpha=(1-t/.46)*.44;glow(r*.65,color)}
 c.globalAlpha=(1-t)*(1-t)
 const n=special?48:14+x.tier*5
 for(let i=0;i<n;i++){
 const a=i*2.39996+x.hero,s=.46+Math.abs(Math.sin(i*7.1))*.83
 c.save();c.translate(Math.cos(a)*reach*s,Math.sin(a)*reach*s+t*t*32);c.rotate(a)
 c.fillStyle=i%3?color:'#fffbe9'
 const len=(special?38:23)*s*(1-t)
 c.beginPath();c.moveTo(-len,0);c.lineTo(0,-2);c.lineTo(len*.44,0);c.lineTo(0,2);c.fill();c.restore()
 }
 }
 function draw(now:number){
 c.clearRect(0,0,innerWidth,innerHeight)
 active=active.filter(x=>{
 const elapsed=Math.max(0,now-x.start),special=x.tier===4
 const color=x.kind==='heal'?'#60ffab':x.kind==='guard'?'#9defff':colors[x.hero]
 const after=elapsed-x.delay,duration=special?640:430
 c.save()
 if(after<0){
 const t=elapsed/x.delay
 if(special&&t<.54){
 c.translate(x.from.x,x.from.y)
 c.globalAlpha=.59;ring((.3+t)*Math.min(innerWidth*.15,130),8,t*5,color);c.globalAlpha=.22;glow(14+t*32,color)
 }else if(special||t>.46)projectile(x,special?(t-.54)/.46:(t-.46)/.54,color)
 }else{
 if(!x.hit&&x.kind==='attack'){
 x.hit=true; x.onHit?.()
 audio.play(special?'superHit':x.tier===3?'hit3':x.tier===2?'hit2':'hit1')
 x.target.classList.remove('struck');void x.target.offsetWidth;x.target.classList.add('struck')
 }
 if(after<duration)burst(x,after/duration,color)
 }
 c.restore()
 return after<duration
 })
 frame=active.length?requestAnimationFrame(draw):0
 }
 function cast(j:number,tier:number,kind:Cast['kind']='attack',onHit?:()=>void){
 if(reduced.matches||!c){
 onHit?.()
 if(kind==='attack')audio.play(tier===4?'superHit':tier===3?'hit3':tier===2?'hit2':'hit1')
 return
 }
 const head=(k:number)=>root.querySelector<HTMLElement>('.panel.p'+k+' .head')!
 const source=head(j),target=kind==='attack'?head(1-j):source
 const point=(h:HTMLElement)=>center(h.querySelector('.sprite')!)
 const from=point(source),to=point(target)
 if(tier===4)audio.play('superStart')
 active.push({onHit,start:performance.now(),hero:ids[j],tier,kind,target,from,to,hit:false,delay:kind!=='attack'?0:tier===4?690:315})
 if(!frame)frame=requestAnimationFrame(draw)
 }
 return {cast,reset,dispose(){window.removeEventListener('resize',reset);cancelAnimationFrame(frame);canvas.remove()}}
}

