// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
// D2 Classic combat: fixed-step state machine, local command queues and contact events.
// Rendering reads the public state fields; no commercial engine source is imported.
const tuning=[
 {speed:2.08,force:1,reach:1,bolt:4.8,body:17},
 {speed:2.43,force:.87,reach:.98,bolt:5.6,body:16},
 {speed:1.65,force:1.19,reach:1.07,bolt:4.1,body:19},
 {speed:2.31,force:.93,reach:1.04,bolt:4.9,body:16},
 {speed:1.94,force:1.04,reach:1.02,bolt:5.1,body:17},
 {speed:2.22,force:.98,reach:.99,bolt:5.2,body:16},
 {speed:2.20,force:1.12,reach:1.08,bolt:5.4,body:18}
];
const moveBook={
 jab:{duration:16,startup:4,active:4,reach:65,height:40,damage:7,stun:14,impulse:2.5,freeze:3},
 kick:{duration:25,startup:8,active:5,reach:79,height:46,damage:13,stun:19,impulse:4.6,freeze:5},
 bolt:{duration:32,startup:10,active:1,reach:0,height:30,damage:11,stun:18,impulse:4,freeze:4},
 rise:{duration:30,startup:6,active:5,reach:59,height:76,damage:15,stun:20,impulse:4.8,freeze:5},
 spin:{duration:29,startup:8,active:7,reach:77,height:48,damage:12,stun:16,impulse:5,freeze:5},
 super:{duration:46,startup:13,active:1,reach:0,height:49,damage:27,stun:24,impulse:9.2,freeze:8}
};
const moves=Object.fromEntries(Object.entries(moveBook).map(([id,m])=>[id,[m.duration,m.startup,m.reach,m.damage]]));
const maps=[['a','d','w','s','j','k','l','i'],['arrowleft','arrowright','arrowup','arrowdown','1','2','3','0']];
let survival=false,practice=false,wins=0,best=0,perk=0,power=0,record=0,training=0;
let simFrame=0,edgeQueue=[],inputHistory=[],audioNodes=0;
const cpuTuning=[{reaction:28,rest:29,guard:0.10,reach:52},{reaction:18,rest:16,guard:.30,reach:61},{reaction:11,rest:10,guard:.52,reach:68}];
const rewardBook=[p=>({hp:Math.min(100,p.hp+35),mp:p.mp}),p=>({hp:Math.min(100,p.hp+10),mp:100}),p=>{if(power<5){power+=1;return{hp:p.hp,mp:p.mp}}return{hp:Math.min(100,p.hp+50),mp:p.mp}}];
function bestKey(){return 'survival-'+diff}
function readBest(){return Math.max(0,Number(safeGet(bestKey()))||0)}
function makeFighter(id,slot){
 return {id,x:slot?342:138,y:0,vy:0,v:0,d:slot?-1:1,hp:100,hpTrail:100,mp:0,a:'',m:'',age:0,stun:0,hit:false,contact:false,combo:0,chain:0,damage:0,guardAge:0,flash:0,notice:0,queue:[],bot:{at:0,drive:0,guardUntil:0,rest:0},jumped:false};
}
function start(){
 players=team.map(makeFighter);shots=[];fx=[];time=3600;count=90;stop=0;shake=0;out='';winner=-1;mode='fight';pause=false;help=false;inputHistory=[];clearKeys();
}
function resetTrainingPosition(){
 team[1]=(team[0]+1)%6;score=[0,0];round=1;start();count=0;time=3500;
 players[0].x=215;players[1].x=265;players[0].mp=100;
}
function train(){resetTrainingPosition()}
function ladder(){
 team[1]=route[level];arena=level%3;score=[0,0];round=1;start();
}
function wave(hp=100,mp=0){
 // Rotate through the available Classic rivals, avoiding the player and previous rival.
 const choices=Array.from({length:6},(_,i)=>i).filter(i=>i!==team[0]&&i!==team[1]);
 team[1]=(wins+1)%5===0?6:choices[(wins+Math.floor(Math.random()*choices.length))%choices.length];
 arena=wins%3;score=[0,0];round=wins+1;start();Object.assign(players[0],{hp,hpTrail:hp,mp});
}
function reward(i){const carry=rewardBook[i](players[0]);wave(carry.hp,carry.mp)}
function finishWave(){
 if(winner===0){wins+=1;best=Math.max(best,wins);safeSet(bestKey(),best);mode='perk';perk=0;clearKeys();playEffect('win');return}
 if(winner===1){mode='end';clearKeys();return}
 const carry={hp:Math.max(1,players[0].hp),mp:players[0].mp};start();Object.assign(players[0],carry,{hpTrail:carry.hp});
}
function begin(){
 record=0;training=0;clearKeys();
 if(practice){train();return}
 if(survival){wins=0;power=0;best=readBest();wave();return}
 if(solo){
 const rivals=Array.from({length:6},(_,i)=>i).filter(i=>i!==team[0]);
 // Assign one random rank per rival, rather than copying the prior shuffle implementation.
 route=rivals.map(id=>({id,rank:Math.random()})).sort((a,b)=>a.rank-b.rank).map(o=>o.id);route.push(6);level=0;ladder();return}
 score=[0,0];round=1;start();
}
function queueCommand(p,command,ttl=18){
 if(p.queue.length>=3)p.queue.shift();
 p.queue.push({command,expires:simFrame+ttl});
}
function addEdge(k,held){
 edgeQueue.push({k,up1:!!held.w,down1:!!held.s,up2:!!held.arrowup,down2:!!held.arrowdown,stamp:simFrame});
 if(edgeQueue.length>16)edgeQueue.shift();
}
function collectCommands(){
 // Keyboard edges are captured on keydown even when keyup precedes the next frame.
 // pressed remains a compatibility seam for gamepad and controlled fixtures.
 const events=edgeQueue.splice(0);
 for(const [k,value] of Object.entries(pressed))if(value)events.push({k,up1:!!keys.w,down1:!!keys.s,up2:!!keys.arrowup,down2:!!keys.arrowdown,stamp:simFrame});
 pressed={};
 for(const event of events){
 const j=maps.findIndex(m=>m.includes(event.k));if(j<0||!players[j]||(j===1&&solo))continue;
 const idx=maps[j].indexOf(event.k);if(idx<2||idx===3)continue;
 const up=!!keys[maps[j][2]]||(j===0?event.up1:event.up2);
 const down=!!keys[maps[j][3]]||(j===0?event.down1:event.down2);
 const command=idx===2?'jump':idx===4?'jab':idx===5?'kick':idx===6?(up?'rise':down?'spin':'bolt'):'super';
 queueCommand(players[j],command,command==='jump'?7:21);
 if(j===0&&practice){inputHistory.push(event.k.toUpperCase());if(inputHistory.length>7)inputHistory.shift()}
 }
}
function cpuIntent(p,o){
 if(practice){if(training===1)return{drive:-p.d,guard:true};if(training===2&&simFrame>=p.bot.at){p.bot.at=simFrame+95;queueCommand(p,'bolt',14)}return{drive:0,guard:false}}
 const cfg=cpuTuning[diff],distance=Math.abs(o.x-p.x),toward=o.x>=p.x?1:-1,bot=p.bot;
 // Sense a telegraphed strike/projectile, then react at a scheduled interval.
 if(simFrame>=bot.at){
 bot.at=simFrame+cfg.reaction+Math.floor(Math.random()*8);
 const threat=(o.m&&o.age<moveBook[o.m].startup+3&&distance<95)||shots.some(s=>s.p===o&&Math.abs(s.x-p.x)<86&&s.d*(p.x-s.x)>0);
 if(threat&&Math.random()<cfg.guard){bot.guardUntil=simFrame+cfg.reaction+5;bot.drive=0}
 else if(distance>cfg.reach+14){bot.drive=toward;if(distance>125&&simFrame>=bot.rest&&Math.random()<.23){queueCommand(p,'bolt',12);bot.rest=simFrame+cfg.rest+30}}
 else {bot.drive=0;if(simFrame>=bot.rest&&!p.m&&!p.stun){let command=p.mp>=100&&distance<110?'super':o.y>20?'rise':distance>57?'kick':Math.random()<.58?'jab':'kick';queueCommand(p,command,13);bot.rest=simFrame+cfg.rest+moveBook[command].duration}}
 }
 if(bot.guardUntil>simFrame)return{drive:-toward,guard:true};
 return{drive:bot.drive,guard:false};
}
function intent(p,o,j){
 if(j&&solo)return cpuIntent(p,o);
 const m=maps[j],drive=Number(!!keys[m[1]])-Number(!!keys[m[0]]);
 return{drive,guard:drive===-p.d,down:!!keys[m[3]]};
}
function allowedCancel(p,command){
 if(!p.m)return true;
 if(!p.hit||p.age<moveBook[p.m].startup)return false;
 return (p.m==='jab'&&['kick','bolt','rise','spin','super'].includes(command))||
  (p.m==='kick'&&['bolt','rise','spin','super'].includes(command));
}
function beginStrike(p,command){
 p.m=command;p.age=0;p.a=command;p.hit=false;p.contact=false;p.guardAge=0;
 if(command==='super'){p.mp=0;playEffect('charge')}
 else playEffect(command==='jab'?'jabSwing':command==='kick'?'kickSwing':'specialSwing');
 if(command==='rise'&&p.y===0)p.vy=5.7;
}
function advanceFighter(p,o,slot){
 const cfg=tuning[p.id];p.flash=Math.max(0,p.flash-1);p.notice=Math.max(0,p.notice-1);
 p.hpTrail=Math.max(p.hp,p.hpTrail-.75);if(p.chain>0)p.chain--;if(p.chain===0&&p.combo&&!practice)p.combo=0;
 p.queue=p.queue.filter(e=>e.expires>=simFrame);
 if(!p.m&&!p.stun)p.d=o.x>=p.x?1:-1;
 const action=intent(p,o,slot);
 if(p.stun>0){p.stun--;p.a='hurt';p.guardAge=0;p.queue.length=0}
 else {
 const q=p.queue[0];
 if(q&&q.command==='jump'&&!p.m&&p.y===0){p.queue.shift();p.vy=8.2;p.a='jump'}
 else if(q&&q.command!=='jump'&&(q.command!=='super'||p.mp>=100)&&allowedCancel(p,q.command)){p.queue.shift();beginStrike(p,q.command)}
 else if(q?.command==='super'&&p.mp<100)p.queue.shift();
 if(p.m){
 const spec=moveBook[p.m];p.age+=1;p.a=p.m;
 if(p.m==='spin'&&p.age<15)p.x+=p.d*2.5;
 if(p.age===spec.startup&&spec.reach===0){
 shots.push({x:p.x+p.d*29,y:p.y+(p.id===2&&p.m==='bolt'?19:40),age:0,p,d:p.d,m:p.m});
 if(shots.length>36)shots.shift();playEffect(p.m==='super'?'superRelease':'bolt');
 }
 }else{
 p.a=p.y>0||p.vy>0?'jump':action.guard?'guard':action.down?'down':action.drive?'walk':'';
 if(!action.down)p.x+=cfg.speed*action.drive*(action.guard?.58:1)*(p.y>0?.82:1);
 p.guardAge=p.a==='guard'?p.guardAge+1:0;
 }}
 p.y=Math.max(0,p.y+p.vy);p.vy=p.y===0?0:p.vy-.47;
 p.x=clamp(p.x+p.v,24,456);p.v*=.71;
}
function separateFighters(a,b){
 if(Math.abs(a.y-b.y)>58)return;const radius=tuning[a.id].body+tuning[b.id].body,gap=Math.abs(a.x-b.x);
 if(gap>=radius)return;
 const left=a.x<=b.x?a:b,right=left===a?b:a,mid=clamp((left.x+right.x)/2,24+radius/2,456-radius/2);
 left.x=mid-radius/2;right.x=mid+radius/2;
}
function collectMelee(p,o){
 if(!p.m||p.contact)return null;
 const spec=moveBook[p.m],reach=spec.reach*tuning[p.id].reach;
 if(!reach||p.age<spec.startup||p.age>=spec.startup+spec.active)return null;
 const dx=(o.x-p.x)*p.d,dy=Math.abs(o.y-p.y);
 if(dx>=0&&dx<=reach&&dy<=spec.height&&!(p.m==='jab'&&o.a==='down')){p.contact=true;return{p,o,m:p.m}}
 return null;
}
function advanceProjectiles(){
 const contacts=[],alive=[];
 for(const z of shots){
 const target=players[z.p===players[0]?1:0],old=z.x;
 z.age++;z.x+=z.d*(z.m==='super'?7.4:tuning[z.p.id].bolt);
 if(z.p.id===3&&z.m==='bolt')z.y+=Math.cos(z.age*.24)*1.7;
 const radius=z.m==='super'?25:18,low=Math.min(old,z.x)-radius,high=Math.max(old,z.x)+radius;
 const duck=target.a==='down'&&z.m==='bolt'&&z.p.id!==2;
 if(!duck&&target.x>=low&&target.x<=high&&Math.abs(z.y-(target.y+33))<moveBook[z.m].height)contacts.push({p:z.p,o:target,m:z.m});
 else if(z.age<=150&&z.x>=-30&&z.x<=510)alive.push(z);
 }shots=alive;return contacts;
}
function spawnImpact(p,o,m,block){
 const spec=moveBook[m],heavy=m==='super',dir=Math.sign(o.x-p.x)||p.d,count=reduced?4:heavy?30:m==='kick'?18:10;
 for(let i=0;i<count;i++){let a=(Math.random()-.5)*2.15,spd=1+Math.random()*(heavy?8:5);fx.push({x:o.x-dir*11,y:186-o.y,v:dir*Math.cos(a)*spd,w:Math.sin(a)*spd-1.5,n:heavy?21:13,f:block?cyan:i%3===0?white:i%3===1?roster[p.id].light:roster[p.id].primary,size:heavy?3:2,kind:block?'guard':m})}
 if(fx.length>140)fx.splice(0,fx.length-140);
}
function hit(p,o,m){
 const spec=moveBook[m],dir=Math.sign(o.x-p.x)||p.d;
 const blocked=o.a==='guard'&&!o.stun,parry=blocked&&o.guardAge>0&&o.guardAge<=6&&(!solo||o===players[0]);
 let damage=blocked?(spec.reach?0:2):Math.round(spec.damage*tuning[p.id].force);
 if(parry){damage=0;o.mp=Math.min(100,o.mp+25);o.notice=42;stop=Math.max(stop,5);if(spec.reach){p.stun=15;p.m='';p.a='hurt';p.v=-dir*2.8}playEffect('parry')}
 else if(blocked){o.v=dir*1.6;playEffect('guard')}
 else{
 if(survival)damage=Math.round(damage*(p===players[0]?1+.10*power:1+.03*Math.min(wins,12)));
 o.hpTrail=Math.max(o.hpTrail,o.hp);o.flash=7;o.chain=0;o.combo=0;o.m='';o.age=0;o.a='hurt';o.stun=spec.stun;o.v=dir*spec.impulse;o.queue.length=0;
 if(m==='rise'||m==='super'||o.y>0)o.vy=4.2;
 p.damage=(p.chain>0?p.damage:0)+damage;p.combo=p.chain>0?p.combo+1:1;p.chain=42;p.hit=true;
 if(p.combo>=5){o.stun=Math.min(o.stun,7);o.v=dir*9.4;p.chain=12}
 if(p===players[0])record=Math.max(record,p.combo);
 stop=Math.max(stop,spec.freeze);shake=reduced?0:(m==='super'?8:m==='kick'?5:2);
 playEffect(m==='jab'?'jabHit':m==='kick'?'kickHit':m==='super'?'superHit':'specialHit');
 }
 o.hp=Math.max(practice?1:0,o.hp-damage);
 if(!parry)o.mp=Math.min(100,o.mp+damage*1.55);
 p.mp=Math.min(100,p.mp+(blocked?4:spec.reach===0?12:16));spawnImpact(p,o,m,blocked);
}
function finishStrikes(){for(const p of players)if(p.m&&p.age>=moveBook[p.m].duration){p.m='';p.age=0;p.a=p.y>0?'jump':'';p.contact=false;p.hit=false}}
function settleRound(){
 const [a,b]=players;if(a.hp>0&&b.hp>0&&time>0)return;
 winner=a.hp===b.hp?-1:a.hp>b.hp?0:1;if(winner>=0)score[winner]++;
 out=winner<0?'DRAW':time>0?'K.O.':'TIME';count=102;shake=reduced?0:5;playEffect('ko');clearKeys();
}
function advanceCountdown(){
 count-=1;if(count!==0)return;
 if(!out){playEffect('ready');clearKeys();return}
 if(survival){finishWave();return}
 if(winner>=0&&score[winner]>=2){
 if(solo&&winner===0&&level<route.length-1){level++;ladder()}else{mode='end';clearKeys();playEffect('win')}return;
 }
 round++;start();
}
function tick(){
 simFrame+=1;collectCommands();
 if(stop>0){stop--;return}
 if(count>0){for(const p of players)p.queue.length=0;advanceCountdown();return}
 if(practice){players[0].mp=100;for(const p of players)if(p.chain<=0){let other=players[1-players.indexOf(p)];other.hp=100;other.hpTrail=100}}
 else time=Math.max(0,time-1);
 const [a,b]=players;advanceFighter(a,b,0);advanceFighter(b,a,1);separateFighters(a,b);
 const contacts=[collectMelee(a,b),collectMelee(b,a),...advanceProjectiles()].filter(Boolean);
 for(const event of contacts)hit(event.p,event.o,event.m);
 finishStrikes();if(!practice)settleRound();
}

