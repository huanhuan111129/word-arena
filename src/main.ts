import {gallery} from './gallery'
import './styles/legend.css'
import {loadSettings,saveSettings,loadLists,saveList,deleteList,exportListsJson,importListsJson} from './core/storage'
import {parseWordText,serializeWords,validateForBattle} from './core/wordlist'
import {createAudio} from './audio/audio'
import {uid} from './ui/common/dom'
import type {WordList,QuestionMode} from './core/types'
import {fight} from './duel'

const heroes=[
 ['孙悟空','齐天大圣','金箍破阵'],['哪吒','三坛海会大神','乾坤烈焰'],['杨戬','二郎真君','天眼开山'],['铁扇公主','翠云山主','芭蕉神风'],
 ['朱元璋','洪武帝','龙腾九州'],['朱棣','永乐帝','雷霆北征'],['夜铃','灵猫刺客','千影飞星'],['曜狮','光甲战士','烈阳变身']]
const root=document.getElementById('app')!
const settings=loadSettings(), audio=createAudio()
let list=loadLists().find(l=>l.id===settings.lastListId)||loadLists()[0]
let picks=[0,2],side=0,mode=innerWidth<760?1:0,flip=true
try{flip=localStorage.getItem("legend-face")!=="same";const saved=JSON.parse(localStorage.getItem('legend-picks')||'null');if(Array.isArray(saved)&&saved.length===2&&saved.every(i=>Number.isInteger(i)&&heroes[i]))picks=saved}catch{}
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const button=(a:string,label:string,c='')=>`<button type="button" class="${c}" data-do="${a}">${label}</button>`
function save(){
 saveSettings(settings);audio.setMuted(settings.muted);audio.setBgmEnabled(settings.bgm)
 try{localStorage.setItem('legend-picks',JSON.stringify(picks));localStorage.setItem('legend-face',flip?'opposite':'same')}catch{}
}
audio.setMuted(settings.muted);audio.setBgmEnabled(settings.bgm)
const get=(s:string)=>root.querySelector<HTMLElement>(s)!
const art=(i:number)=>`<div class="art"><i class="h${i}" style="background-position:${i%2?'100%':'0'} ${i%4>1?'100%':'0'}"></i></div>`
const modeNames=['双人同屏','单人陪练']
const config=settings.config
const types={en2zh:'看英选中',zh2en:'看中选英',mixed:'混合题型'}
function lobby(){
 root.className='lobby'
 window.scrollTo(0,0)
 root.innerHTML=`<header><div class="brand"><b>战</b>单词擂台 <small>WORD ARENA</small></div><nav>${button('book','词库')+button('rules','玩法')+button('settings','设置')+button('full','全屏','full')}</nav></header>
 <main><div class="modes">${modeNames.map((s,i)=>button('m'+i,s,mode===i?'on':'')).join('')}</div>
 <div class="duo">${picks.map((i,j)=>button('side'+j,`${art(i)}<div class="who"><em>${mode&&j?'CPU':'P'+(j+1)}</em><strong>${heroes[i][0]}</strong><small>${heroes[i][1]}　/　${heroes[i][2]}</small></div>`,'fighter p'+j+(side===j?' focus':''))).join('')}
 <div class="vs">VS</div></div>
 <div class="choose"><span>为 <b>${side&&mode?'CPU':'P'+(side+1)}</b> 选择英雄</span><button class="gallery-link" data-do="gallery">招式图鉴　›</button></div>
 <div class="roster">${heroes.map(([n],i)=>button('pick'+i,art(i)+`<span>${n}</span>`+(picks.includes(i)?`<em>${picks[0]===i?'P1':mode?'CPU':'P2'}</em>`:''),'tile '+(picks.includes(i)?'picked p'+picks.indexOf(i):''))).join('')}</div>
 <div class="bar">${button('book',`<small>本局词库　›</small>${esc(list.name)} · ${list.words.length} 词`,'summary')+button('settings',`<small>${types[config.mode]}　›</small>${config.timePerQuestion?config.timePerQuestion+' 秒':'不限时'} · ${config.maxHp} HP`,'summary')+button('go','开始对战　›','gold')}</div></main>`
}
function modal(title:string,html:string){
 root.querySelector('.shade')?.remove()
 root.insertAdjacentHTML('beforeend',`<section class="shade"><article><div class="line"><h2>${title}</h2>${button('close','关闭')}</div>${html}<div role="status" id="message"></div></article></section>`)
}
function library(){
 modal('我的词库',`<div class="tools">${button('new','＋ 新建词库','gold')+button('export','导出自建')+button('import','导入 JSON')}</div>
 <input type="file" hidden id="file" accept=".json"><div class="books">${loadLists().map((l,i)=>`<div class="line">${button('use'+i,`${esc(l.name)}<small>${l.grade} · ${l.words.length} 词 ${l.id===list.id?' · 当前':''}</small>`,l.id===list.id?'on':'')+button('edit'+i,l.builtin?'查看 / 复制':'编辑')}</div>`).join('')}</div>`)
 get('#file').onchange=e=>{
 const file=(e.target as HTMLInputElement).files?.[0];if(!file)return
 const reader=new FileReader()
 reader.onload=()=>{if(!root.querySelector('#file'))return;const res=importListsJson(String(reader.result));library();get('#message').textContent=res.error||`已导入 ${res.added} 份，跳过 ${res.skipped} 份`}
 reader.readAsText(file)
 }
}
let editing:WordList|undefined
function editor(l?:WordList){
 editing=l
 modal(l?.builtin?'复制内置词库':'编辑词库',`<label>词库名称<input id="name" maxlength="35" value="${l?esc(l.name)+(l.builtin?' 副本':''):''}"></label>
 <label>年级<select id="grade">${['小学','初中','高中','其他'].map(n=>`<option ${l?.grade===n?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>每行一组英文和中文，至少 4 组，可从表格粘贴<textarea id="words" rows="9" placeholder="cat 猫&#10;dog 狗&#10;fish 鱼&#10;bird 鸟">${l?esc(serializeWords(l.words)):''}</textarea></label>
 <div class="tools">${button('save','保存并使用','gold')+button('book','返回')+(l&&!l.builtin?button('remove','删除'):'')}</div>`)
}
function options(){
 const select=(id:string,label:string,opts:Record<string,string>,value:string|number)=>`<label>${label}<select id="${id}">${Object.keys(opts).map(k=>`<option value="${k}" ${k===String(value)?'selected':''}>${opts[k]}</option>`).join('')}</select></label>`
 modal('对战设置',`<div class="fields">${select('type','题型',types,config.mode)+select('time','每题限时',{0:'不限时',5:'5 秒',8:'8 秒',10:'10 秒',15:'15 秒'},config.timePerQuestion)+select('hp','血量',{1200:'短局 · 1200',2000:'标准 · 2000',3000:'长局 · 3000'},config.maxHp)+select('flip','竖屏双人',{0:'同向看屏',1:'面对面坐'},+flip)}
 ${['p1','p2'].map((k,i)=>`<label>玩家 ${i+1}<input id="${k}" maxlength="8" placeholder="使用英雄名" value="${esc(i?settings.names.p2:settings.names.p1)}"></label>`).join('')}
 ${select('audio','声音',{0:'静音',1:'仅音效',2:'音乐和音效'},settings.muted?0:settings.bgm?2:1)}</div>${button('apply','保存设置','gold')}`)
}
function value(id:string){return (get('#'+id) as HTMLInputElement).value.trim()}
function start(){
 const error=validateForBattle(list.words)
 if(error){modal('词库需要补充',esc(error)+button('book','选择词库'));return}
 settings.lastListId=list.id;save()
 window.scrollTo(0,0)
 fight({ids:picks.slice(),root,settings,audio,list,mode,flip,team:picks.map(i=>heroes[i]),images:picks.map(art),esc,button,lobby,start})
}
root.addEventListener('pointerdown',()=>audio.unlock())
root.addEventListener('click',e=>{
 if(root.className!=='lobby')return
 const a=(e.target as HTMLElement).closest('button')?.dataset.do;if(!a)return
 audio.unlock();audio.play('tap')
 const i=Number(a.replace(/^[a-z]+/,''))
 if(a.startsWith('pick')){
 if(picks[1-side]===i)picks[1-side]=picks[side]
 const y=window.scrollY;picks[side]=i;side=1-side;save();lobby();window.scrollTo(0,y)
 }else if(a.startsWith('side')){side=i;lobby()}
 else if(/^m[01]$/.test(a)){mode=i;lobby()}
 else if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
 else if(a==='gallery')gallery(root,heroes,lobby)
 else if(a==='go')start()
 else if(a==='close')lobby()
 else if(a==='settings')options()
 else if(a==='rules')modal('对战玩法',`<p>两边独立答题。连续答对造成 100、150、220 点伤害。答错或超时，对手回复 100 点生命。</p><p>每答对 3 题点亮绝招，按下可造成 300 点伤害。护盾能挡下一次致命普通攻击，挡不住绝招。</p><p>电脑左边按 A S D F，右边按 J K L 分号。绝招用 Q 和 P，空格暂停。</p><p>手机竖屏下方为 P1，上方为 P2。双人竖屏默认面对面，设置里可改为同向。单人陪练由电脑自动答题。</p>`)
 else if(a==='apply'){
 config.mode=value('type') as QuestionMode;config.timePerQuestion=+value('time');config.maxHp=+value('hp');flip=!!+value('flip')
 settings.names={p1:value('p1'),p2:value('p2')};settings.muted=value('audio')==='0';settings.bgm=value('audio')==='2';save();lobby()
 }else if(a==='book')library()
 else if(a.startsWith('use')){list=loadLists()[i];settings.lastListId=list.id;save();lobby()}
 else if(a.startsWith('edit'))editor(loadLists()[i])
 else if(a==='new')editor()
 else if(a==='import')get('#file').click()
 else if(a==='export'){
 const link=document.createElement('a');link.download='单词擂台词库.json';link.href=URL.createObjectURL(new Blob([exportListsJson(loadLists().filter(l=>!l.builtin))],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
 }else if(a==='remove'&&editing&&!editing.builtin&&confirm('确认删除这份词库？')){
 deleteList(editing.id);if(list.id===editing.id)list=loadLists()[0];lobby();library()
 }else if(a==='save'){
 const {words,errors,duplicates}=parseWordText(value('words')),name=value('name')
 const error=!name?'请输入词库名称':errors.length?'第 '+errors[0].line+' 行：'+errors[0].reason:duplicates.length?'重复单词：'+duplicates[0]:validateForBattle(words)
 if(error){get('#message').textContent=error;return}
 const prev=editing&&!editing.builtin?editing:null
 list={name,id:prev?.id||uid('custom-'),grade:value('grade') as WordList['grade'],unit:prev?.unit||'',words,builtin:false,createdAt:prev?.createdAt||Date.now(),updatedAt:Date.now()}
 saveList(list);settings.lastListId=list.id;save();lobby()
 }
})
if(location.hash==='#gallery'||/\/moves(?:\.html)?\/?$/.test(location.pathname))gallery(root,heroes,lobby)
else lobby()
