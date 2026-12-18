import {actors} from './actors'
import {effects} from './effects'
import {createBattle} from './core/engine'
import {PLAYERS} from './core/types'
import type {Settings,WordList,BattleEvent} from './core/types'
import type {IAudio} from './audio/types'
type Game={ids:number[];root:HTMLElement;settings:Settings;audio:IAudio;list:WordList;mode:number;flip:boolean;team:string[][];images:string[];esc:(v:string)=>string;button:(a:string,label:string,c?:string)=>string;lobby:()=>void;start:()=>void}
export function fight(g:Game){
 const {root,settings,audio,list,mode,flip,team,images,esc,button,lobby,start}=g
 const config=settings.config,engine=createBattle(list.words,config),state=engine.state
 const names=PLAYERS.map((p,j)=>esc(j&&mode?'陪练 · '+team[j][0]:settings.names[p]||team[j][0]))
 const keys=['ASDF','JKL;']
 const pick=(s:string)=>root.querySelector<HTMLElement>(s)!
 const el=(j:number,s:string)=>pick('.panel.p'+j+' '+s)
 let frame=0,botAt=0,ended=false
 root.className='match'+(mode?' solo':'')+(flip&&!mode?' reverse':'')
 root.innerHTML=`<div class="field">${names.map((name,j)=>`<section class="panel p${j}">
 <div class="head"><div class="stage-art"><canvas class="sprite" width="464" height="368"></canvas></div><div class="move"></div><div class="hud"><div class="line"><strong>${j&&mode?'CPU':'P'+(j+1)}　${name}</strong><b class="hp"></b></div><div class="meter"><i></i></div><div class="line"><span class="combo"></span><span class="count"></span></div></div><div class="impact"></div></div>
 <div class="query"><h2></h2><div class="clock"><i></i></div></div>
 <div class="answers">${[0,1,2,3].map(k=>button('a'+j+k,`<kbd>${keys[j][k]}</kbd><span></span>`,'answer')).join('')}</div>
 ${button('s'+j,'','power')}</section>`).join('')}</div><div class="control">${button('pause','Ⅱ　暂停')}</div><div id="veil"></div>`
 const cast=actors(root,g.ids,team)
 const fx=effects(root,g.ids,audio)
 const seconds=[-1,-1]
 function refresh(){
 PLAYERS.forEach((id,j)=>{
 const p=state.players[id]
 el(j,'.hp').textContent=p.hp+' HP'
 el(j,'.meter i').style.width=100*p.hp/p.maxHp+'%'
 el(j,'.combo').textContent=(p.shields?'◆ 护盾　':'')+p.combo+' 连击'
 const power=el(j,'.power')
 power.classList.toggle('armed',p.superReady)
 power.style.setProperty('--charge',100*p.charge/config.superCharge+'%')
 el(j,'.head').classList.toggle('danger',p.hp<=p.maxHp*.25)
 power.textContent=team[j][2]+'　'+(p.superReady?'释放！':p.charge+'/'+config.superCharge)+(matchMedia('(pointer:fine) and (min-width:851px)').matches?(j?'  [P]':'  [Q]'):'')
 })
 }
 function impact(j:number,text:string){
 const label=el(j,'.impact');label.textContent=text;label.classList.remove('burst');void label.offsetWidth;label.classList.add('burst')
 }
 function handle(events:BattleEvent[]){
 if(!events.length)return
 for(const e of events){
 if('player' in e){
 const j=PLAYERS.indexOf(e.player)
 if(e.type==='question'){
 const q=e.question
 const title=el(j,'h2');title.textContent=q.prompt;title.className=q.prompt.length>11?'long':''
 q.options.forEach((opt,k)=>{
 const b=el(j,'[data-do=a'+j+k+']');b.className='answer'+(opt.length>8?' long':'');b.querySelector('span')!.textContent=opt
 })
 if(j)botAt=performance.now()+2300+Math.random()*2000
 }else if(e.type==='wrong'||e.type==='timeout'||e.type==='correct'){
 audio.play(e.type)
 if(e.type==='wrong')el(j,'[data-do=a'+j+e.chosen+']').classList.add('bad')
 el(j,'[data-do=a'+j+(e.type==='correct'?e.chosen:e.answerIndex)+']').classList.add('good')
 if(e.type==='timeout')impact(j,'时间到')
 }else if(e.type==='guard'){audio.play('guard');fx.cast(j,1,'guard');impact(j,'护盾抵挡')}
 else if(e.type==='heal'){audio.play('heal');fx.cast(j,1,'heal');impact(j,'+'+e.amount)}
 else if(e.type==='charge'&&e.ready)audio.play('chargeReady')
 }else if(e.type==='attack'||e.type==='super'){
 const j=PLAYERS.indexOf(e.from),special=e.type==='super'
 const guarded=events.some(v=>v.type==='guard'&&v.player===e.to)
 cast.players[j].play(special?'ultimate':'attack')
 fx.cast(j,special?4:e.tier,'attack',()=>{
 cast.players[1-j].play('hurt')
 if(!guarded)impact(1-j,'−'+e.damage)
 })
 }else if(e.type==='ko'){
 audio.play('ko');audio.stopBgm();ended=true;setTimeout(result,1260)
 }
 }
 refresh()
 }
 function loop(){
 if(ended||state.status!=='fighting')return
 const now=performance.now()
 handle(engine.update(now))
 if(mode&&now>=botAt&&state.status==='fighting'){
 const bot=state.players.p2
 if(bot.superReady){handle(engine.releaseSuper('p2',now));botAt=now+1200}
 if(now>=botAt&&bot.phase==='answering'&&bot.question&&state.status==='fighting'){
 const correct=bot.question.answerIndex
 handle(engine.answer('p2',Math.random()<.72?correct:(correct+1)%4,now))
 }
 }
 PLAYERS.forEach((id,j)=>{
 const t=config.timePerQuestion,remaining=Math.max(0,t-(now-state.players[id].questionStartedAt)/1000)
 el(j,'.clock i').style.transform='scaleX('+(t?Math.min(1,remaining/t):1)+')'
 const second=Math.ceil(remaining)
 if(second!==seconds[j]){
 seconds[j]=second
 const urgent=!!t&&second<=3&&second>0
 el(j,'.count').textContent=t?second+' 秒':'不限时'
 el(j,'.count').classList.toggle('urgent',urgent)
 if(urgent&&!(mode&&j)&&state.players[id].phase==='answering')audio.play('tick')
 }
 })
 if(!ended)frame=requestAnimationFrame(loop)
 }
 let pausedAt=0
 function pause(){
 if(state.status!=='fighting')return
 fx.reset();pausedAt=performance.now();engine.pause(pausedAt);cast.players.forEach(p=>p.pause(pausedAt));cancelAnimationFrame(frame);audio.stopBgm()
 pick('#veil').innerHTML=`<section class="shade"><article><h2>对战暂停</h2><p>${esc(list.name)} · ${list.words.length} 词</p><div class="tools">${button('resume','继续对战','gold')+button('retry','重新开始')+button('exit','返回选角')}</div></article></section>`
 }
 function resume(){
 if(state.status!=='paused')return
 const now=performance.now();botAt+=now-pausedAt;engine.resume(now);cast.players.forEach(p=>p.resume(now));pick('#veil').innerHTML='';audio.startBgm();loop()
 }
 function result(){
 cast.stop();fx.dispose()
 const summary=engine.summary(),winner=summary.winner==='p1'?0:1
 audio.play('victory')
 root.className='results'
 root.innerHTML=`<article><div class="crown">VICTORY</div><h2>${names[winner]} 获胜</h2><p>${esc(list.name)}　·　用时 ${Math.round(summary.durationMs/1000)} 秒</p><div class="reports">${PLAYERS.map((id,j)=>{
 const p=summary.players[id]
 return `<div class="report p${j}">${images[j]}<h3>${names[j]}</h3><strong>正确率 ${Math.round(p.accuracy*100)}%</strong><p>答对 ${p.correct}/${p.answered}　最高 ${p.maxCombo} 连击</p><p>复习 ${p.missedWords.length} 词</p>${p.missedWords.map(w=>`<div>${esc(w.en)} · ${esc(w.zh)}</div>`).join('')}</div>`
 }).join('')}</div><div class="tools">${button('exit','返回选角')+button('retry','再战一局','gold')}</div></article>`
 }
 function leave(retry:boolean){
 cast.stop();fx.dispose()
 cancelAnimationFrame(frame);audio.stopBgm()
 root.removeEventListener('pointerdown',tap);root.removeEventListener('click',click)
 document.removeEventListener('keydown',keyboard);document.removeEventListener('visibilitychange',visibility)
 if(retry)start();else lobby()
 }
 function move(j:number,k:number){
 if((mode&&j)||state.status!=='fighting')return
 const now=performance.now();handle(engine.update(now))
 handle(k===4?engine.releaseSuper(PLAYERS[j],now):engine.answer(PLAYERS[j],k,now))
 }
 function action(e:Event){return (e.target as HTMLElement).closest('button')?.dataset.do||''}
 function tap(e:PointerEvent){
 const a=action(e)
 if(e.button!==0)return
 if(a[0]==='a'||a[0]==='s')e.preventDefault()
 if(/^a[01][0-3]$/.test(a))move(+a[1],+a[2])
 if(/^s[01]$/.test(a))move(+a[1],4)
 }
 function click(e:MouseEvent){
 switch(action(e)){
 case 'pause':pause();break
 case 'resume':resume();break
 case 'exit':leave(false);break
 case 'retry':leave(true);break
 }
 }
 function keyboard(e:KeyboardEvent){
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'||e.code==='Escape'){e.preventDefault();if(state.status==='paused')resume();else pause();return}
 const i=['KeyA','KeyS','KeyD','KeyF','KeyQ','KeyJ','KeyK','KeyL','Semicolon','KeyP'].indexOf(e.code)
 if(i>=0)move(Math.floor(i/5),i%5)
 }
 function visibility(){if(document.hidden)pause()}
 root.addEventListener('pointerdown',tap);root.addEventListener('click',click)
 document.addEventListener('keydown',keyboard);document.addEventListener('visibilitychange',visibility)
 audio.play('fight');audio.startBgm();handle(engine.start(performance.now()));loop()
}
