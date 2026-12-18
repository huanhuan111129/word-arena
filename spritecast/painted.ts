// Each row is a SpriteCast four-moment hand-painted sequence.
// Timing keys are exposures, not synthetic or interpolated poses.
import h0 from './assets/painted/0.webp'
import h1 from './assets/painted/1.webp'
import h2 from './assets/painted/2.webp'
import h3 from './assets/painted/3.webp'
import h4 from './assets/painted/4.webp'
import h5 from './assets/painted/5.webp'
import h6 from './assets/painted/6.webp'
import h7 from './assets/painted/7.webp'
export const clips={idle:[4,1350],attack:[4,480],hurt:[4,360],ultimate:[4,960]}
export type Clip=keyof typeof clips
export const moves=['横扫千军','掷乾坤圈','银戟突刺','翠羽扇舞','天子挥剑','霜刃上挑','飞星投掷','光甲重拳']
const offsets:Record<Clip,number>={idle:0,attack:1,hurt:2,ultimate:3}
const timing:Record<Clip,number[]>={
 idle:[0,.32,.59,.72],attack:[0,.25,.44,.72],hurt:[0,.12,.52,.76],ultimate:[0,.20,.43,.78]
}
const urls=[h0,h1,h2,h3,h4,h5,h6,h7]
const cache=new Map<number,HTMLImageElement>()
const requests=new WeakMap<CanvasRenderingContext2D,number>()
export function frameAt(clip:Clip,ms:number){
 const t=ms/clips[clip][1]%1
 const keys=timing[clip]
 return t<keys[1]?0:t<keys[2]?1:t<keys[3]?2:3
}
export function paint(c:CanvasRenderingContext2D,id:number,clip:Clip,frame:number){
 let img=cache.get(id)
 if(!img){
 img=new Image()
 img.src=urls[id]
 if(cache.size>=3)cache.delete(cache.keys().next().value as number)
 cache.set(id,img)
 }
 const picture=img
 const token=(requests.get(c)||0)+1
 requests.set(c,token)
 const render=()=>{
 if(requests.get(c)!==token)return
 const w=c.canvas.width,h=c.canvas.height
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(picture,frame*464,offsets[clip]*368,464,368,0,0,w,h)
 c.restore()
 }
 if(picture.complete&&picture.naturalWidth)render()
 else picture.addEventListener('load',render,{once:true})
}
