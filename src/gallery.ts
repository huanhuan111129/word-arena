import {clips,paint,moves,type Clip} from './sprites'

export function gallery(root:HTMLElement,heroes:string[][],back:()=>void){
 const actions=Object.keys(clips) as Clip[]
 let id=0,clip:Clip='ultimate',frame=0,playing=true,previous=-1,time=0,request=0
 root.className='showcase'
 root.innerHTML=`<article><div class="line"><h2>招式图鉴</h2><button id="return">返回选角</button></div>
 <div class="line"><select aria-label="英雄">${heroes.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}</select>
 <strong></strong></div>
 <div class="demo"><canvas width="464" height="368"></canvas></div>
 <div class="tools">${['待机','普攻','受击','绝招'].map((s,j)=>`<button data-index="${j}">${s}</button>`).join('')}</div>
 <div class="line"><input type="range" aria-label="动画帧" min="0" value="0"><output></output></div>
 <div class="tools"><button id="before">上一帧</button><button id="run">暂停</button><button id="next">下一帧</button></div>
 </article>`
 const canvas=root.querySelector('canvas')!,ctx=canvas.getContext('2d')!,slider=root.querySelector('input')!

 const run=root.querySelector('#run')!
 function draw(){
 paint(ctx,id,clip,frame)
 slider.value=String(frame)
 root.querySelector('output')!.textContent=(frame+1)+' / '+clips[clip][0]
 }
 function change(){
 frame=0;time=0;previous=-1;slider.max=String(clips[clip][0]-1)
 root.querySelector('strong')!.textContent=clip==='attack'?moves[id]:clip==='ultimate'?heroes[id][2]:heroes[id][1]
 root.querySelectorAll<HTMLElement>('[data-index]').forEach((b,j)=>b.classList.toggle('on',actions[j]===clip))
 draw()
 }
 function toggle(value:boolean){playing=value;previous=-1;time=0;run.textContent=playing?'暂停':'播放'}
 function tick(now:number){
 if(playing){
 const [n,duration]=clips[clip]
 if(previous!==-1)time+=Math.min(now-previous,100)
 previous=now
 if(time>=duration/n){frame=(frame+Math.floor(time*n/duration))%n;time%=duration/n;draw()}
 }
 request=requestAnimationFrame(tick)
 }
 root.querySelector('select')!.onchange=e=>{id=Number((e.target as HTMLSelectElement).value);change()}
 slider.oninput=()=>{toggle(false);frame=Number(slider.value);draw()}
 root.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 if(b.id==='return'){cancelAnimationFrame(request);back();return}
 if(b.id==='run'){toggle(!playing);return}
 if(b.dataset.index!==undefined){clip=actions[Number(b.dataset.index)];toggle(true);change();return}
 const n=clips[clip][0]
 toggle(false);frame=(frame+n+(b.id==='next'?1:-1))%n;draw()
 })
 change();request=requestAnimationFrame(tick)
}
