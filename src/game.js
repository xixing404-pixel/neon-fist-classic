// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel

const screen1=document.querySelector('canvas'),ctx=screen1.getContext('2d'),low=document.createElement('canvas');low.width=480;low.height=270;ctx.imageSmoothingEnabled=false
let c=ctx,t=0,ink='#0c0922',gold='#ffce54',pink='#ff326e',cyan='#4dfbef',white='#fff5dc',mode='home',buttons=[],sel=0,diff=1,solo=true,arena=0,level=0,team=[0,1],pick=0,players=[],shots=[],fx=[],keys={},pressed={},pause=false,mute=false,ac,shake=0,stop=0,count=0,time=0,out='',winner=-1,score=[0,0],round=1,route=[],help=false
const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))},
P=(f,...a)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=f;c.fill()},
O=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},
T=(s,x,y,n,f=white,a='center',max)=>{s=tr(s);c.font='800 '+n+'px '+(n>=65?'Arial Black, ':'')+'system-ui, Microsoft YaHei, sans-serif';c.fillStyle=f;c.textAlign=a;c.fillText(s,x,y,max||Math.max(1,a==='left'?c.canvas.width-x-8:a==='right'?x-8:2*Math.min(x,c.canvas.width-x)-8))},
rand=i=>Math.abs(Math.sin(i*79.23)*4931)%1,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

/* AUDIO_SOURCE */
// Classic-specific art palette only; combat balance lives solely in combat.js.
const roster=[
 {primary:'#ff4044',shadow:'#931539',light:'#ffbd31'},
 {primary:'#27e5dc',shadow:'#16608a',light:'#d3ffff'},
 {primary:'#ffb125',shadow:'#994224',light:'#ffec9b'},
 {primary:'#c675ff',shadow:'#7431bb',light:'#fae1ff'},
 {primary:'#649dff',shadow:'#253d99',light:'#a4ffff'},
 {primary:'#ff60a7',shadow:'#a91b69',light:'#ffe5a7'},
 {primary:'#fff0aa',shadow:'#c64423',light:'#ff2828'}
];

/* ART_SOURCE */

/* COMBAT_SOURCE */
function box(x,y,w,h,f){R(x,y,w,h,f)}
function btn(x,y,w,h,label,fn,on=false,f=cyan,n=18){
buttons.push({x,y,w,h,fn});P(on?f:'#1c1640ed',x+9,y,x+w,y,x+w-9,y+h,x,y+h);R(x+9,y,w-9,2,on?white:'#74517d');if(on&&!reduced){R(x+9,y+h-3,(w-23)*(.9+.1*Math.sin(t*.07)),1,white+'a0')}T(label,x+w/2,y+h*.5+n*.34,n,on?ink:white,'center',w-26)}
function choose(){mode='pick';pick=0;arena=0;clearKeys()}
function home(){survival=practice=false;mode='home';pause=false;help=false;sel=0;clearKeys()}
function action(k){
if(settingsOpen())return;
if(help){if(['escape','h','enter'].includes(k)){help=false;clearKeys()}return}
if(k=='h'){help=true;clearKeys();return}
if(k=='m'){toggleMute();return}
if(mode=='fight'){if(practice&&!pause&&k=='r')return train();if(practice&&!pause&&k=='u'){training=(training+1)%3;return train()}if(k=='escape'||k=='p'){pause=!pause;clearKeys();}else if(pause&&k=='q')home();else if(pause&&k=='enter'){pause=false;clearKeys()};return}
if(k=='escape'){if(mode=='pick'&&pick)pick--;else home();return}
let next=['arrowright','d'].includes(k)?1:['arrowleft','a'].includes(k)?-1:0,down=['s','arrowdown'].includes(k)?1:['w','arrowup'].includes(k)?-1:0
if(mode=='home'){sel=(sel+down+5)%5;diff=(diff+next+3)%3;if(k=='enter'){if(sel==4)help=true;else{solo=sel!=1;survival=sel==2;practice=sel==3;choose()}}}
else if(mode=='perk'){perk=(perk+next+down+3)%3;if(k=='enter')reward(perk)}
else if(mode=='pick'){team[pick]=(team[pick]+next+down*3+6)%6;if(k=='u')arena=(arena+1)%3;if(k=='enter'){if(!solo&&!pick)pick=1;else begin()}}
else if(k=='enter'){if(!survival&&solo&&winner==1)ladder();else begin()}}
function padKey(e){return e.code.startsWith('Numpad')?e.code.slice(6):e.key.toLowerCase()}
function clearKeys(){keys={};pressed={};edgeQueue=[];for(const p of players)p.queue=[]}
const ownedKeys=new Set([...maps.flat(),'enter','escape','p','q','h','m','f','r','u','tab']);
function handleKey(e){
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 if(settingsOpen()){if(['p','enter','escape'].includes(padKey(e))&&e.target===screen1)e.preventDefault();return}
 if(e.target!==screen1 && e.target!==document.body && e.target!==document.documentElement)return;
 const k=padKey(e);
 if(k==='tab')return
 if(!ownedKeys.has(k))return; if(k.startsWith('arrow')||k==='enter')e.preventDefault();
 if(e.repeat)return;
 if(k==='f'){fullscreen();return}
 wake();keys[k]=true;if(mode==='fight'&&!pause&&!help&&maps.some(m=>m.includes(k)))addEdge(k,keys);if(mode!=='fight')sound(510,.055);action(k);
}
window.addEventListener('keydown',handleKey);
window.addEventListener('keyup',e=>{keys[padKey(e)]=false});
function loseFocus(){clearKeys();if(mode==='fight')pause=true}
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
screen1.addEventListener('blur',()=>{clearKeys();if(mode==='fight'&&!pause&&!toolbarTransition)pause=true});
function locate(e){let r=screen1.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*540/r.height;return buttons.findLast(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)}
screen1.onpointermove=e=>screen1.style.cursor=locate(e)?'pointer':'default'
screen1.onpointerdown=e=>{if(settingsOpen()){focusSettings();return}screen1.focus({preventScroll:true});wake();let b=locate(e);if(b){sound(555,.05);b.fn()}}
function panel(x,y,w,h){R(x,y,w,h,'#0b0923f7');R(x,y,w,3,cyan);R(x,y+h-3,w,3,pink)}
function hud(){
R(0,0,960,103,'#070d1bc9');R(20,101,920,1,'#6b92a54d');
for(let j=0;j<2;j++){
let p=players[j],x=j?546:34,f=j?pink:cyan
T((j?solo?'CPU':'2P':'1P')+'   '+msg('fighter.'+p.id),x,37,21,white,'left')
R(x-3,47,386,26,ink);R(x,50,380,20,'#50224b');R(x+(j?380-p.hpTrail*3.8:0),50,p.hpTrail*3.8,20,'#d4658d');R(x+(j?380-p.hp*3.8:0),50,p.hp*3.8,20,p.hp<25?gold:f)
T(Math.ceil(p.hp)+' HP',x+315,37,13,white,'right');for(let i=0;i<2;i++)O(x+343+23*i,30,7,i<score[j]?gold:'#6d5876')
R(x,74,202,14,ink);R(x+1,77,p.mp*2,10,p.mp>=100?gold:f)
T(p.mp>=100?'SUPER  '+(j?'0':'I'):msg('hud.energy',{energy:Math.floor(p.mp)}),x+212,90,14,p.mp>=100?gold:white,'left')
if(p.notice>0)T(msg('hud.parry'),x+102,144,23,cyan)
else if(p.chain>0&&(practice||p.combo>1)){R(x,109,192,41,'#100c24dc');T(msg('hud.combo',{hits:p.combo,damage:p.damage}),x+96,137,21,gold)}
}
T(practice?'LAB':Math.ceil(time/60),480,68,practice?30:47,gold);T(msg('hud.round',{round}),480,91,15)
R(0,496,960,44,'#0c0922ed')
T((practice?msg('hud.training'):survival?msg(wins===1?'hud.survival.one':'hud.survival',{wins,power:power*10}):solo?msg('hud.arcade',{stage:level+1,difficulty:msg('diff.'+diff)}):msg('hud.versus'))+' · '+msg('stage.'+arena),24,524,15,cyan,'left',545)
T(msg('hud.footer',{sound:msg(mute?'sound.on':'sound.off')}),932,524,15,white,'right',330)
if(count>0||time>3570){let s=out||(count>30?msg('round.start',{round}):msg('round.fight'));if(out){R(228,194,504,77,'#120b31bd');R(228,194,504,2,pink);R(228,269,504,2,gold)}T(s,484,258,73,ink);T(s,480,252,73,out?gold:white);if(out&&winner>=0)T(msg('round.win',{name:msg('fighter.'+team[winner])}),480,292,26,gold)}
if(practice){R(250,163,460,54,'#0c0922df');T(msg('lab.title',{partner:msg('lab.partner.'+training),record}),480,185,17,cyan);T(record>=3?msg('lab.success'):msg('lab.hint'),480,207,16,record>=3?gold:white,'center',436);if(inputHistory.length){R(250,223,460,25,'#0c0922df');T(msg('lab.inputs',{keys:inputHistory.join(' · ')}),480,240,13,cyan,'center',440)}}
if(pause){panel(280,164,400,200);T(msg('pause.title'),480,219,32);btn(320,242,320,45,msg('pause.resume'),()=>{if(!settingsOpen()){pause=false;clearKeys()}},true);btn(320,296,320,45,msg('pause.menu'),home)}}

function draw(){
buttons=[];c=low.getContext('2d');c.save()
if(mode=='fight'&&shake&&!pause&&!help&&!reduced){c.translate(Math.round((Math.random()-.5)*shake),0);shake*=.8}
scene(mode==='home'?0:arena)
if(mode=='home'){P('#080a23eb',0,0,274,0,174,270,0,270);P('#dc4de546',270,0,272,0,173,270,171,270);P('#53e7e72c',276,0,278,0,178,270,176,270);fighter(0,352+(reduced?0:Math.sin(t*.05)*1.5),276,2.65,-1,'guard',0)}
if(mode=='fight'||mode=='end'){
for(let p of players){
P('#070c1eaa',p.x-27,228,p.x+24,228,p.x+30,233,p.x-30,233);R(p.x-16,230,32,2,'#030715b0')
if(!p.hp){c.save();c.translate(p.x,228);c.rotate(p.d*1.57);fighter(p.id,0,0,.85,p.d,'hurt');c.restore()}
else {if(p.m==='super'&&p.age<moveBook.super.startup&&!reduced){let x=p.x+p.d*23,y=188-p.y,rad=8+p.age*.8;O(x,y,rad+4,roster[p.id].primary+'38');O(x,y,rad,roster[p.id].light+'ab');O(x,y,rad*.45,white);for(let k=0;k<4;k++){let a=t*.18+k*Math.PI/2;R(x+Math.cos(a)*rad*1.4,y+Math.sin(a)*rad*1.4,2,2,roster[p.id].light)}}if(p.m&&moves[p.m][2]&&p.age>=moves[p.m][1]-1&&p.age<moves[p.m][1]+4&&!reduced){let y=230-p.y-(p.m==='kick'?21:42),x=p.x+p.d*28,f=roster[p.id].primary;P(f+'50',x-p.d*8,y-12,x+p.d*44,y-5,x+p.d*55,y+3,x,y+8);P(roster[p.id].light+'b0',x,y-4,x+p.d*34,y,x+p.d*45,y+2,x,y+4)}if(p.flash>0)c.filter=reduced?'none':'brightness(1.35)';fighter(p.id,p.x,230-p.y,1,p.d,p.a,p.m?p.age/moves[p.m][0]:0);c.filter='none'}}
for(let z of shots){let f=roster[z.p.id].primary,x=z.x,y=230-z.y,r=z.m=='super'?21:10
P(f,x,y-r,x-z.d*49,y+4,x,y+r);O(x,y,r+4,f+'66');O(x,y,r,f);O(x,y,r*.65,white)
for(let i=0;i<3+z.p.id;i++){let a=t*.24+6.28*i/(3+z.p.id);R(x+r*1.25*Math.cos(a),y+r*1.25*Math.sin(a),3,3,roster[z.p.id].light)}}
for(let a of fx){R(a.x,a.y,a.size||2,2,a.f);if(a.n>7&&!reduced){P(a.f+'80',a.x,a.y,a.x-a.v*1.3,a.y-a.w*1.3,a.x-a.v*.45-1,a.y-a.w*.45+1)}}}
c.restore();c=ctx;c.drawImage(low,0,0,960,540)
if(mode=='home'){
T(msg('brand'),58,58,18,cyan,'left')
c.save();c.transform(1,0,-.14,1,0,0)
for(let [s,y,f] of [['NEON',140,white],['FIST',219,pink]]){T(s,83,y+9,108,'#060b25','left');T(s,80,y+4,108,'#ad3a85','left');T(s,76,y,108,f,'left')}c.restore()
T(msg('subtitle'),58,238,18,white,'left')
;Array.from({length:5},(_,i)=>msg('mode.'+i)).forEach((v,j)=>btn(50,253+j*41,333,37,v,()=>{sel=j;action('enter')},sel==j))
btn(49,461,333,33,msg('home.diff',{difficulty:msg('diff.'+diff)}),()=>diff=(diff+1)%3,false,cyan,16)
T(msg('home.hint'),53,514,15,white,'left')
}
if(mode=='pick'){
R(0,0,960,540,'#090620bd');T(msg('pick.title',{player:pick+1}),480,58,32)
roster.slice(0,6).forEach((r,i)=>{
let x=95+(i%3)*260,y=83+Math.floor(i/3)*157,on=team[pick]==i
btn(x,y,245,144,'',()=>{team[pick]=i},on,r.primary);fighter(i,x+64,y+127,1.33)
T(localeBundles.en['fighter.'+i],x+170,y+45,23,on?ink:r.primary,'center',136);T(lang==='zh'?msg('fighter.'+i)+' / '+msg('role.'+i):msg('role.'+i),x+169,y+77,20,on?ink:white,'center',135);T(msg('special.'+i),x+169,y+110,15,on?ink:r.primary,'center',134)})
btn(102,411,244,51,msg('pick.back'),()=>action('escape'))
btn(352,411,248,51,practice||!solo?msg('pick.arena',{stage:msg('stage.'+arena)}):msg('pick.diff',{difficulty:msg('diff.'+diff)}),()=>solo&&!practice?diff=(diff+1)%3:action('u'))
btn(606,411,244,51,!solo&&!pick?msg('pick.p2'):msg('pick.start'),()=>action('enter'),true)
T(msg('pick.hint',{detail:practice?msg('pick.lab'):survival?msg(readBest()===1?'pick.survival.one':'pick.survival',{best:readBest()}):solo?msg('pick.arcade'):msg('pick.versus',{name:msg('fighter.'+team[0])})}),480,506,17)}
if(mode=='fight'){if(players.some(p=>p.m=='super'&&p.age<14)){R(0,102,960,56,'#0b0923dc');T(msg('super.name',{name:msg('special.'+players.find(p=>p.m==='super').id)}),480,142,32,gold)}hud()}
if(mode=='perk'){
R(0,0,960,540,'#080420cb');panel(65,68,830,405)
T(msg(wins===1?'perk.title.one':'perk.title',{wins}),480,130,41,gold)
T(msg('perk.stats',{hp:players[0].hp,mp:Math.floor(players[0].mp),power:power*10}),480,179,20)
let cards=[0,1,power<5?2:3].map(i=>[msg('perk.name.'+i),msg('perk.desc.'+i)])
cards.forEach(([name,desc],i)=>{let x=101+i*256,on=i==perk;btn(x,215,245,139,'',()=>reward(i),on,[cyan,gold,pink][i]);T('0'+(i+1)+'   '+name,x+122,273,27,on?ink:white);T(desc,x+122,317,16,on?ink:white,'center',218)})
T(wins%5==4?msg('perk.boss'):msg('perk.next',{stage:msg('stage.'+(wins%3))}),480,400,21,pink)
T(msg('perk.hint'),480,443,16)}
if(mode=='end'){
panel(187,112,586,316);T(survival?msg(wins===1?'end.survival.one':'end.survival',{wins}):solo?msg(winner?'end.loss':'end.champ'):msg('end.vs',{player:winner+1}),480,194,44,gold)
T(survival?msg('end.record',{best,record}):msg('end.result',{name:msg('fighter.'+team[Math.max(0,winner)]),a:score[0],b:score[1],detail:solo?msg('end.stage',{stage:level+1}):msg('stage.'+arena)}),480,247,23)
btn(269,280,422,52,!survival&&solo&&winner?msg('end.retry'):msg('end.restart'),()=>action('enter'),true);btn(269,344,422,52,msg('end.menu'),home)}
if(help){buttons=[];R(0,0,960,540,'#060417bc');panel(75,32,810,476)
T(msg('help.title'),480,81,29,cyan)
;Array.from({length:5},(_,i)=>msg('help.row.'+i)).forEach((v,i)=>{
let y=126+i*43;R(111,y-26,738,37,i%2?'#211936':'#17132e')
;[v,['1P','A D / W / S','J / K','L / W+L / S+L','I'][i],['2P','← → / ↑ / ↓','1 / 2','3 / ↑+3 / ↓+3','0'][i]].forEach((s,j)=>T(s,230+j*249,y,18,i?white:gold,'center',228))})
T(msg('help.guard'),480,350,17,white,'center',730)
T(msg('help.pad'),480,389,17,cyan,'center',730)
T(msg('help.keys'),480,424,16)
btn(325,447,310,43,msg('help.close'),()=>help=false,true)}}
let prev=[]
function pads(){
let gs;try{gs=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return};if(!gs.length&&prev.length){clearKeys();prev=[]}
gs.slice(0,2).forEach((g,j)=>{
let b=i=>g.buttons[i]?.pressed,v=[b(14)||g.axes[0]<-.45,b(15)||g.axes[0]>.45,b(12)||g.axes[1]<-.5,b(13)||g.axes[1]>.5,b(2),b(0),b(1),b(3),b(9),b(8)]
if(settingsOpen()){prev[j]=v;return}
v.forEach((on,i)=>{if(!!on==!!prev[j]?.[i])return
let k=maps[j][i];if(k)keys[k]=!!on
if(on){if(mode=='fight'&&!help&&!pause&&i<8)pressed[k]=true
else if(i==8&&mode=='fight')action('escape');else action(['arrowleft','arrowright','arrowup','arrowdown','','enter','escape','','enter','h'][i])
}
});prev[j]=v})}
let last=0,acc=0
function loop(now){
acc+=last?Math.min(66,now-last):0;last=now;if(!document.hidden)pads()
while(acc>=1000/60){acc-=1000/60
if(!pause&&!help&&!settingsOpen()){t++;if(mode==='fight'){tick();if(!stop)fx=fx.filter(a=>{a.x+=a.v;a.y+=a.w;a.w+=.38;return --a.n>0})}}}
draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop)

/* SETTINGS_SOURCE */
