// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
const {chromium}=require(process.env.PW||'playwright-core'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{pathToFileURL}=require('url');const root=path.resolve(__dirname,'..'),output=path.resolve(process.argv[2]||'test-results/stability.json'),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:960,height:640}}),errors=[],requests=[],samples=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))requests.push(r.url())});const start=new Date().toISOString(),version=b.version();let loops=0,completed=false;try{
 await p.goto(pathToFileURL(path.join(root,'index.html')).href+'?lang=en');await p.locator('canvas').focus();await p.evaluate(()=>{window.metrics={frames:0,start:performance.now(),last:performance.now(),gaps:0,maxGap:0};function sample(now){const gap=now-metrics.last;metrics.frames++;if(gap>100)metrics.gaps++;metrics.maxGap=Math.max(metrics.maxGap,gap);metrics.last=now;requestAnimationFrame(sample)}requestAnimationFrame(sample)});
 const enter=async stage=>{for(const k of ['ArrowDown','ArrowDown','ArrowDown','Enter'])await p.keyboard.press(k);for(let i=0;i<stage;i++)await p.keyboard.press('u');await p.keyboard.press('Enter');await p.waitForFunction(()=>practice&&mode==='fight')};
 await enter(0);const deadline=Date.now()+302000;let last=0;
 while(Date.now()<deadline){
 if(loops>0&&loops%90===0){await p.keyboard.press('Escape');await p.keyboard.press('q');await enter(Math.floor(loops/90)%3)}
 if(loops%15===0){await p.keyboard.press('r');await p.keyboard.press('u')}
 if(loops%25===0){await p.locator('#language').click();await p.locator('canvas').focus()}
 if(loops%40===0){await p.keyboard.press('Escape');await p.keyboard.press('Enter');await p.setViewportSize({width:loops%80===0?960:1280,height:loops%80===0?640:800})}
 await p.keyboard.press(['j','k','l','i','w','s'][loops%6]);await p.waitForTimeout(550);loops++;
 if(Date.now()-last>10000){last=Date.now();samples.push(await p.evaluate(()=>({ms:performance.now(),frames:metrics.frames,gaps:metrics.gaps,maxGap:metrics.maxGap,heap:performance.memory?.usedJSHeapSize??null,shots:shots.length,particles:fx.length,audioNodes,queue:players.reduce((n,p)=>n+p.queue.length,0),mode,lang,arena,record})));console.log('sample',samples.length,samples.at(-1))}
 }completed=true;
 }catch(e){errors.push(String(e))}finally{await b.close();let report={started:start,finished:new Date().toISOString(),browser:version,indexSha256:hash(path.join(root,'index.html')),testSha256:hash(__filename),samples,loops,errors,requests,completed};fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2));console.log('STABILITY',report.finished,loops,completed,errors,requests);if(!completed||errors.length||requests.length)process.exitCode=1}})().catch(e=>{console.error(e);process.exitCode=1})
