// Build with a dead rooms address first: VITE_ROOMS_URL=http://localhost:9999 npx vite build --outDir /tmp/dead
import { chromium } from 'playwright-core'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2'}
const s=http.createServer((q,r)=>{let f='/tmp/dead'+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(d)})}).listen(8799)
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})
await p.goto('http://localhost:8799/'); await p.getByRole('button',{name:'ويه أصدقائك'}).tap(); await p.waitForTimeout(1200)
await p.screenshot({path:'/tmp/dead-room.png'}); await p.locator('input').first().fill('Ali'); await p.getByRole('button',{name:'افتح غرفة'}).tap(); await p.waitForTimeout(6000); await p.screenshot({path:'/tmp/dead-wait.png'}); console.log((await p.locator('main').innerText()).replace(/\n+/g,' | '))
await p.getByRole('button',{name:'الرئيسية'}).tap(); await p.waitForTimeout(1200); await p.getByRole('button',{name:'صمّم رجل الثلج'}).tap(); await p.waitForTimeout(1200); await p.getByRole('button',{name:'المبدع'}).tap(); await p.getByRole('button',{name:'جاهزة'}).tap(); await p.waitForFunction(()=>[...document.images].some(i=>i.src.startsWith('blob:')&&i.naturalWidth===1080&&i.naturalHeight===1920),null,{timeout:15000}); console.log('solo card OK while rooms are down')
await b.close(); s.close()
