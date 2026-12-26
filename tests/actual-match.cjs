// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
const {chromium}=require(process.env.PW||'playwright-core'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),channel=process.argv[2]||'chrome',out=path.resolve(process.argv[3]||'test-results/actual-match'),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({channel,headless:true}),p=await b.newPage({viewport:{width:1280,height:800}}),errors=[],requests=[],sequence=[],matches=[],started=new Date().toISOString(),version=b.version(),url=pathToFileURL(path.join(root,'index.html')).href+'?lang=en';p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))requests.push(r.url())});const wait=m=>p.waitForTimeout(m),press=k=>p.keyboard.press(k),hold=async(k,ms)=>{await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k)},state=()=>p.evaluate('({mode,count,out,hp:players.map(p=>p.hp),mp:players.map(p=>p.mp),x:players.map(p=>p.x),moves:players.map(p=>p.m),age:players.map(p=>p.age),score:[...score],winner,level,round,wins,record,damage:players[0]?.damage||0,arena})'),shot=n=>p.screenshot({path:path.join(out,n+'.png')});
 async function menu(n,stage=0){await p.goto(url);await p.locator('canvas').focus();await press('ArrowLeft');for(let i=0;i<n;i++)await press('ArrowDown');await press('Enter');await wait(120);if(n===0||n===2){await press('ArrowRight');await press('ArrowRight')}for(let i=0;i<stage;i++)await press('u');await shot('pick-'+n);await press('Enter');if(n===1)await press('Enter');await p.waitForFunction(()=>mode==='fight');await p.waitForFunction(()=>count===0,{},{timeout:6500})}
 async function combo(){await press('j');await wait(70);await press('k');await wait(85);await press('l');await wait(310)}
 async function strike(s){
 const d=Math.abs(s.x[0]-s.x[1]);if(s.mp[0]>=100){await press('i');await wait(420)}
 else if(d>100){await press('l');await wait(220);await hold(s.x[0]<s.x[1]?'d':'a',190)}
 else if(d>57){await hold(s.x[0]<s.x[1]?'d':'a',180);await combo()}
 else await combo();
 }
 try{
 await menu(3);await shot('training-start');for(let j=0;j<10;j++){
 if(j===1)await press('j');if(j===3)await press('k');if(j===5)await press('l');await wait(55);await shot('combo-'+String(j).padStart(2,'0'));sequence.push({frame:j,...await state()})}
 await press('r');await press('i');for(let j=0;j<7;j++){await wait(75);await shot('super-'+String(j).padStart(2,'0'));sequence.push({superFrame:j,...await state()})}
 // Real arcade best-of-three at EASY, no state or HP writes.
 await menu(0);let arcadeEvents=[],lastKey='',loop=0;for(;loop<180;loop++){let s=await state();const marker=[s.level,s.round,s.out,s.score.join('-')].join('/');if(marker!==lastKey){lastKey=marker;arcadeEvents.push(s);if(s.out)await shot('arcade-result-'+arcadeEvents.length)}if(s.level>0||s.mode==='end')break;if(s.count>0){await wait(300);continue}await strike(s);if(loop===4)await shot('arcade-action')}
 const arcade=await state();matches.push({kind:'arcade',loop,pass:arcade.level>0,events:arcadeEvents,final:arcade});await shot('arcade-final');console.log('ARCADE',arcade);
 await menu(2);let survivalEvents=[];loop=0;for(;loop<100;loop++){const s=await state();if(s.mode==='perk'||s.mode==='end')break;if(s.count){if(s.out&&survivalEvents.length===0){survivalEvents.push(s);await shot('survival-ko')}await wait(220);continue}await strike(s)}const surv=await state();matches.push({kind:'survival',loop,pass:surv.mode==='perk'&&surv.wins>=1,events:survivalEvents,final:surv});await shot('survival-reward');console.log('SURVIVAL',surv);
 await menu(1);await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await wait(600);await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');for(loop=0;loop<55;loop++){const s=await state();if(s.out){break}await strike(s);if(loop===3)await shot('versus-action')}for(let j=0;j<5;j++){await shot('ko-'+j);await wait(160)}const vs=await state();matches.push({kind:'versus',loop,pass:vs.out==='K.O.'||vs.score.some(n=>n>0),final:vs});console.log('VERSUS',vs);
 }catch(e){errors.push(String(e))}finally{await b.close();fs.writeFileSync(path.join(out,'actual-match.json'),JSON.stringify({channel,version,started,finished:new Date().toISOString(),indexSha256:hash(path.join(root,'index.html')),testSha256:hash(__filename),sequence,matches,errors,requests},null,2));if(errors.length||requests.length||matches.some(m=>!m.pass)||matches.length!==3)process.exitCode=1}})().catch(e=>{console.error(e);process.exitCode=1});

