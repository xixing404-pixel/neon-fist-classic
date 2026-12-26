// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
// Classic-only procedural pixel background, with cached geometry + lightweight motion.
const stagePalettes=[
 ['#180b38','#552369','#c34b93','#ffb0c1','#69f7ed','#ff499a'],
 ['#07162d','#194e75','#39739a','#b4e9f5','#70e9f7','#a784ff'],
 ['#160d2c','#61385c','#bc7357','#ffd078','#f7bd65','#dc75e2']
];
const sceneCache=[];
function createStageBase(i){
 const previous=c,canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;c=canvas.getContext('2d');
 const [sky,mid,horizon,moon,accent,accent2]=stagePalettes[i],g=c.createLinearGradient(0,0,0,217);
 g.addColorStop(0,sky);g.addColorStop(.51,mid);g.addColorStop(1,horizon);R(0,0,480,270,g);
 for(let n=0;n<74;n++){let x=rand(n+71)*480,y=rand(n+511)*115;R(x,y,n%14===0?2:1,1,n%5===0?moon+'bb':'#f7d5ff80')}
 const mx=[362,106,246][i],my=[77,77,80][i],radius=[43,32,42][i];
 for(let n=5;n>=1;n--)O(mx,my,radius+n*7,moon+'0b');
 if(i<2){O(mx,my,radius,moon);for(let n=0;n<10;n++)R(mx-radius,my+8+n*4,radius*2,1+n*.3,mid)}
 for(let n=0;n<16;n++){let x=rand(n+810)*480,y=40+rand(n+90)*85;R(x,y,16+rand(n+42)*42,1,moon+'22');R(x+12,y+2,23,1,accent2+'19')}
 // Three independently generated silhouette strata. Darker front layer leaves fighters readable.
 for(let layer=0;layer<3;layer++){
  const baseY=201+layer*8,cols=layer===0?16:layer===1?21:23;
  for(let j=-1;j<cols+1;j++){
   const step=480/cols,x=Math.floor(j*step+rand(j*19+layer)*7-8),w=Math.floor(step*.65+rand(j+layer*83)*step*.55);
   const top=Math.floor(95+rand(j*7+layer*83+11)*72+layer*14);
   const fill=i===0?['#4d285d','#281b45','#100e2a'][layer]:i===1?['#365674','#18374d','#0a1b30'][layer]:['#60425d','#30233e','#15152a'][layer];
   R(x,top,w,baseY-top,fill);R(x+2,top-2,w-4,2,fill);
   R(x+2,top+1,w-4,1,accent+'43');R(x+w-3,top+1,2,baseY-top,'#060b2075');
   if(j%4===0){R(x+w*.6,top-9,1,9,fill);R(x+w*.6,top-10,1,1,accent2)}
   for(let px=x+4;px<x+w-3;px+=5)for(let py=top+7;py<baseY-3;py+=7){
    if(rand(px*2.87+py*13.1+layer*17)>.47){
     const color=(Math.floor(rand(px+py)*5)%3===0?moon:Math.floor(rand(py*3+px)*6)%2===0?accent:accent2);
     R(px,py,2,layer===2?3:2,color+(layer===0?'55':layer===1?'93':'b8'));
    }
   }
  }
 }
 // Stage-specific architecture. Reflections are etched perspective shapes, not a blur filter.
 if(i===0){
  for(let x of [13,444]){R(x,39,20,166,'#12132c');R(x+2,42,16,118,'#37234d');R(x+4,46,3,110,accent2);R(x+12,48,3,90,accent);R(x+3,162,14,2,accent2)}
  R(6,173,82,1,accent2);R(392,160,78,1,accent);
  R(40,104,48,30,'#261a3b');R(42,106,44,2,accent2);T('NEON',64,120,10,accent2);T('ROOF 08',64,128,7,moon);
  R(335,131,47,23,'#201a3c');R(335,131,47,1,accent);T('ARCADE',359,144,8,accent);
 }else if(i===1){
  for(let x of [22,438]){R(x,48,19,164,'#0b1a28');R(x+3,54,13,116,'#244e68');R(x+6,61,6,44,accent);R(x+6,116,6,33,accent2)}
  P('#0c2338',7,67,42,48,435,48,474,67,456,78,24,78);R(34,68,417,2,accent+'c0');
  for(let x=40;x<450;x+=55){R(x,76,28,3,accent);R(x,79,28,2,accent+'23')}
  R(0,176,480,4,'#122d45');R(0,180,480,1,accent);R(0,190,480,3,'#0d1d30');
  R(53,97,74,30,'#142942');R(54,98,72,1,accent);T('NIGHT LINE',90,113,10,accent);T('07 / METRO',90,122,7,moon);
 }else{
  for(let x of [11,432]){P('#2b203e',x,203,x+4,66,x+31,66,x+38,203);R(x+7,72,24,6,accent);R(x+11,86,5,72,accent2);R(x+22,86,4,72,accent+'8a');R(x+7,164,25,3,accent)}
  P('#211b34',134,196,161,154,318,154,347,196);R(167,159,148,4,accent+'8a');
  for(let j=0;j<6;j++){let x=174+j*23;R(x,166,12,21,'#3e294b');R(x+2,169,8,2,accent+'8f')}
  R(59,125,56,22,'#2f2141');T('CORE / 03',87,139,8,accent);
 }
 R(0,200,480,17,i===0?'#1b1634':i===1?'#0b1f35':'#251b31');R(0,199,480,2,accent);R(0,202,480,1,accent2+'80');
 for(let x=0;x<480;x+=22)R(x,203,2,13,'#080e22');
 R(0,217,480,53,i===0?'#211832':i===1?'#142a39':'#302239');
 R(0,218,480,2,accent);R(0,221,480,1,accent2+'90');
 for(let j=-12;j<=12;j++)P('#0a1024',240+j*29,222,242+j*29,222,243+j*48,270,238+j*48,270);
 for(let y of [226,236,250,269])R(0,y,480,2,'#0b1223');
 for(let j=0;j<95;j++){let x=rand(j+629)*480,y=222+rand(j+828)*46;R(x,y,3+rand(j+94)*31,1,(j%2?accent:accent2)+'42')}
 for(let x of [28,64,388,442]){P(accent2+'20',x,220,x+10,220,x+22,267,x-10,267);R(x,222,9,1,accent+'90')}
 c=previous;return canvas;
}
function scene(i){
 if(!sceneCache[i])sceneCache[i]=createStageBase(i);
 c.drawImage(sceneCache[i],0,0);
 const [,, ,moon,accent,accent2]=stagePalettes[i];
 const phase=reduced?0:t;
 if(i===0){const pulse=.5+.5*Math.sin(phase*.055);R(43,106,42,1,pulse>.25?accent2:'#693a6b');R(336,131,45,1,accent);R(400,97,5,27,accent2+'ae');R(410,112,5,12,accent+'98');for(let j=0;j<6;j++)R((phase*.18+j*86)%480,196,11,1,accent2+'4b')}
 else if(i===1){
  // Moving transit cars on the rear rail, behind the actual combat plane.
  let tx=(phase*.9)%710-230;for(let j=0;j<4;j++){let x=tx+j*54;R(x,155,50,21,'#142b43');R(x,155,50,2,accent);R(x,174,50,1,accent2);for(let k=0;k<3;k++){R(x+5+k*14,160,10,7,'#83d1e899');R(x+5+k*14,160,10,1,moon)}R(x+7,176,5,2,'#07243b');R(x+40,176,5,2,'#07243b')}
 }else{
  const cx=240,cy=101;c.save();c.translate(cx,cy);
  for(let k=0;k<4;k++){let n=24+k*9,angle=phase*.006*(k%2?1:-1)+k*.4;c.save();c.rotate(angle);for(let j=0;j<8;j++){let a=j*Math.PI/4;c.save();c.rotate(a);R(n-3,-1,7,3,k%2?accent2:accent);c.restore()}c.restore()}
  O(0,0,20,moon+'18');O(0,0,15,accent+'66');O(0,0,10,moon);O(0,0,6,'#fff0b5');c.restore();
  for(let j=0;j<6;j++)R(172+j*23,169,8,2,(Math.floor(phase/15)+j)%3===0?accent2:accent+'65');
 }
}


const suitStyles=[
 {shape:'visor',skin:'#d9a081',dark:'#462c42',light:'#fff0c2',trim:'#e4c5a5'},
 {shape:'hood',skin:'#bd886c',dark:'#163b4d',light:'#d4ffff',trim:'#b7f7da'},
 {shape:'armor',skin:'#a26d55',dark:'#4f3032',light:'#fff4bf',trim:'#d6b889'},
 {shape:'crest',skin:'#d4a6b7',dark:'#342854',light:'#f1d7ff',trim:'#9ba9ed'},
 {shape:'cap',skin:'#b6a6a0',dark:'#273f64',light:'#d6f8ff',trim:'#91bbdf'},
 {shape:'braid',skin:'#ad776b',dark:'#512c4c',light:'#ffdbd7',trim:'#f0adbc'},
 {shape:'mask',skin:'#ab8b6c',dark:'#382c32',light:'#fff4cd',trim:'#e1ab77'}
];
// Articulated angular pixel fighters, each with an independent silhouette.
function fighter(id,x,y,s,dir=1,a='',u=0){
 const r=roster[id],spec=suitStyles[id],h=r.primary,b=r.shadow,l=r.light,d=spec.dark,skin=spec.skin;
 let pulse=reduced?0:Math.sin(t*.105+id)*1.55,ext=u<.24?Math.sin(Math.max(0,u)/.24*Math.PI/2):Math.max(0,Math.cos((u-.24)/.76*Math.PI/2)),
 strike=['jab','bolt','super','rise'].includes(a),kick=['kick','spin'].includes(a),walk=a==='walk'?Math.sin(t*.28)*10:0, crouch=a==='down'?13:0;
 c.save();c.translate(x,y);c.scale(dir*s*[1.04,.91,1.23,.95,1.00,.92,1.12][id],s*[1,.98,1.02,1.04,.99,.97,1.06][id]);
 const limb=(x1,y1,x2,y2,r,col,highlight)=>{
 let angle=Math.atan2(y2-y1,x2-x1),len=Math.hypot(x2-x1,y2-y1);c.save();c.translate(x1,y1);c.rotate(angle);
 P('#081020',-r,-r,len+4,-r+1,len+5,r-1,-r,r);P(col,-r+2,-r+2,len+2,-r+2,len+2,r-3,-r+2,r-2);P(highlight,-r+3,-r+2,len,-r+2,len*.7,-1,0,2);c.restore()};
 let q=pulse+crouch+(a==='guard'?3:0);
 for(let m of [-1,1]){let foot=m*(15+walk),fy=0,kn=m*12+3,ky=-15+q*.4;
 if(m===1&&kick){foot+=ext*38;fy-=ext*(a==='spin'?43:33);kn+=ext*15;ky-=ext*19} if(a==='jump'||a==='rise'){fy-=m===1?12:4;ky-=7}
 limb(0,-29+q,kn,ky,9,m===1?d:'#172139',m===1?b:'#3b4960');limb(kn,ky,foot,fy-5,7,'#172139',d);R(foot-7,fy-8,17,9,'#080f1f');R(foot-5,fy-7,13,5,h);R(foot-6,fy-3,15,2,l)}
 c.translate(a==='hurt'?-9:strike?3+ext*2:a==='guard'?-3:0,q);if(a==='hurt')c.rotate(-.10);
 function arm(m){let breathe=reduced?0:Math.sin(t*.08+id+m)*1.4;let ex=m*11,ey=-39+breathe,X=m===1?19:4,Y=-49+breathe;if(a==='guard'){ex=13;X=14+m*4;Y=-63;ey=-44}
 if(m===1&&strike){ex+=ext*18;X+=ext*(a==='rise'?5:37);Y-=ext*(a==='rise'?32:3);ey-=ext*12}
 if(a==='hurt'){X=m*21;Y=-37}
 limb(m*7,-51,ex,ey,6,m===1?b:d,h);limb(ex,ey,X,Y,6,skin,spec.trim);R(X-7,Y-7,14,14,'#081020');R(X-5,Y-5,10,10,b);R(X-5,Y-5,10,4,h);R(X-3,Y-4,6,1,l);R(X-4,Y+2,8,1,l+'85');R(X+2,Y-1,3,3,'#08102055');}
 arm(1);
 // Asymmetrical jacket, reinforced chest plate, bright edge piping.
 P('#081020',-18,-55,-8,-61,11,-59,18,-46,12,-28,-13,-28);
 P(d,-15,-54,-7,-58,11,-56,15,-46,10,-31,-12,-31);
 P(b,-14,-53,-6,-57,3,-53,-5,-34,-11,-32);P(h,-13,-52,-6,-56,-2,-49,-8,-39);
 P(h,12,-54,15,-46,10,-35,4,-33,7,-47);R(-9,-34,20,5,'#081020');R(-5,-34,7,3,l);R(-12,-41,3,6,spec.trim+'99');R(8,-46,4,2,l);R(7,-42,3,2,b);R(-9,-31,18,1,'#ffffff33');
 if(id===2){P('#081020',-24,-52,-19,-65,-4,-63,-3,-45,-22,-42);P(b,-22,-51,-17,-62,-6,-59,-8,-45,-20,-44);R(-18,-54,11,3,l);R(-18,-42,9,2,h)}
 if(id===0){P(b,-11,-34,-23,-20,-15,-22,-3,-33);R(-8,-51,8,2,l)}
 if(id===4){P(d,-14,-52,-21,-16,-8,-13,3,-31,-6,-52);P(b,-19,-47,-20,-20,-15,-18,-9,-40);R(-14,-32,9,1,l)}
 if(id===3){P(b,11,-53,18,-38,7,-32,1,-37);R(3,-49,9,3,l)}
 if(id===5){P(b,-13,-40,-18,-28,-9,-25,-2,-32);P(h,8,-38,15,-28,4,-25,-1,-34)}
 if(id===6){P(b,-20,-58,-11,-65,0,-58,14,-65,22,-53,12,-32,-14,-32);P(h,-10,-56,0,-49,11,-56,5,-39,-5,-39);R(-5,-41,10,3,l)}
 if(id===1||id===3||id===5){P(b,-10,-59,-31,-55+(reduced?0:Math.sin(t*.10)*4),-37,-43,-20,-46,-4,-54);P(h,-12,-57,-30,-53,-25,-49,-9,-53)}
 // Distinct headgear rather than inherited hairstyle / headbands.
 R(-10,-74,22,19,'#081020');R(-7,-70,17,14,skin);P(spec.trim,1,-70,10,-69,11,-61,7,-58,2,-61);
 if(spec.shape==='visor'){P(d,-12,-70,-13,-78,-5,-83,11,-81,15,-74,12,-66,-10,-66);P(h,-10,-77,10,-77,13,-73,-10,-73);R(-7,-69,20,4,l);R(5,-68,6,2,'#081020');R(-9,-80,13,1,h+'a0');P('#ffffff2a',-7,-70,-2,-70,-2,-67,-7,-67);R(6,-60,5,1,'#6d4b4f');}
 if(spec.shape==='hood'){P(d,-15,-65,-14,-77,-5,-84,9,-81,15,-72,10,-67,-8,-70);P(h,-13,-76,-6,-81,8,-79,12,-74,1,-76,-8,-73);R(3,-66,8,2,l);R(-3,-60,15,5,d)}
 if(spec.shape==='armor'){R(-13,-81,26,11,d);R(-11,-79,22,4,h);R(-14,-71,5,14,b);R(7,-69,5,3,l);R(-6,-57,15,4,b)}
 if(spec.shape==='crest'){P(d,-12,-73,-12,-80,2,-86,16,-77,11,-69,-4,-71);P(h,-11,-79,2,-86,15,-77,2,-81,-3,-75);R(3,-66,8,2,l);R(-9,-61,8,8,b)}
 if(spec.shape==='cap'){P(d,-12,-74,-11,-80,9,-80,13,-72,19,-70,-11,-70);P(h,-10,-79,9,-79,11,-75,-10,-75);R(4,-65,7,2,'#081020');R(-9,-59,19,5,b)}
 if(spec.shape==='braid'){P(d,-11,-73,-11,-79,-3,-84,13,-78,10,-70,-2,-73);R(-13,-71,7,20,b);R(-12,-68,4,15,h);R(4,-65,7,2,'#081020');R(-14,-54,7,4,l)}
 if(spec.shape==='mask'){P(d,-14,-72,-10,-82,5,-84,14,-76,14,-60,3,-54,-10,-58);P(h,-10,-78,4,-81,11,-76,8,-62,1,-58,-7,-62);R(-4,-69,15,4,'#111629');R(5,-68,5,2,l)}
 arm(-1);R(-10,-51,3,4,spec.trim+'66');c.restore();
}

