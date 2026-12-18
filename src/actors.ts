import {clips,frameAt,paint,moves,type Clip} from './sprites'

// The two players have independent timelines. A finishing move cannot
// be erased by an incoming strike; play a short reaction on its recovery.
export function actors(root:HTMLElement,ids:number[],names:string[][]){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const players=ids.map((id,j)=>{
 const head=root.querySelector<HTMLElement>('.panel.p'+j+' .head')!
 const canvas=head.querySelector('canvas')!,ctx=canvas.getContext('2d')!
 const tag=head.querySelector<HTMLElement>('.move')!
 let action:Clip='idle',start=performance.now(),last='',queued=false,paused=0,followUp=false
 function play(next:Clip,now=performance.now()){
 if(next==='hurt'&&action!=='idle'&&action!=='hurt'&&now-start<clips[action][1]*.78){
 queued=true;return
 }
 if(next==='attack'&&action==='ultimate'&&now-start<715){followUp=true;return}
 queued=false;followUp=false;action=next;start=now
 head.dataset.action=next
 tag.textContent=next==='ultimate'?names[j][2]:next==='attack'?moves[id]:''
 }
 function update(now:number){
 if(paused)return
 let t=Math.max(0,now-start)
 if(followUp&&t>=715){play('attack',now);t=0}
 if(action!=='idle'&&t>=clips[action][1]){
 play(queued?'hurt':'idle',now);t=0
 }
 const [n,duration]=clips[action]
 const f=reduced.matches?(action==='idle'?0:2):frameAt(action,t)
 if(last===action+f)return
 last=action+f
 paint(ctx,id,action,f);canvas.dataset.cell=last
 }
 return {play,update,pause(now:number){paused=now},resume(now:number){start+=now-paused;paused=0}}
 })
 let frame=0
 function tick(now:number){players.forEach(p=>p.update(now));frame=requestAnimationFrame(tick)}
 tick(performance.now())
 return {players,stop(){cancelAnimationFrame(frame)}}
}
