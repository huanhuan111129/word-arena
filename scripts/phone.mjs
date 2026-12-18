import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('../dist/index.html',import.meta.url))
const srv=createServer((req,res)=>{
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method)){
 res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
 res.end(req.method==='HEAD'?undefined:html)
})
srv.listen(5189,'0.0.0.0',()=>{
 console.log('请仅在可信局域网使用。手机连接同一 Wi-Fi 后，用浏览器打开电脑的局域网地址。按 Ctrl+C 停止。')
 for(const rows of Object.values(networkInterfaces()))for(const a of rows||[]){
 if(!a.internal&&a.family==='IPv4')console.log('http://'+a.address+':5189/')
 }
})
