// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
// Short synthesized game effects, with capped active voices and a gentle envelope.
function tone(freq,end,duration,volume,type='triangle',delay=0){
 if(!ac||mute||ac.state!=='running'||audioNodes>=18)return;
 try{const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;audioNodes++;o.type=type;
 o.frequency.setValueAtTime(Math.max(30,freq),at);o.frequency.exponentialRampToValueAtTime(Math.max(30,end),at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(Math.min(.09,volume),at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g);g.connect(ac.destination);o.onended=()=>{audioNodes=Math.max(0,audioNodes-1);o.disconnect();g.disconnect()};o.start(at);o.stop(at+duration+.01)}catch{}
}
const soundBook={
 jabSwing:[[310,150,.065,.035,'triangle']],kickSwing:[[180,85,.10,.046,'sawtooth']],
 specialSwing:[[420,240,.09,.037,'triangle']],jabHit:[[190,52,.09,.07,'triangle'],[680,210,.055,.035,'square']],
 kickHit:[[120,36,.16,.09,'triangle'],[390,70,.085,.05,'sawtooth']],
 specialHit:[[520,105,.15,.067,'triangle'],[160,44,.12,.055,'triangle']],
 guard:[[740,490,.09,.044,'triangle'],[1000,640,.06,.023,'sine']],
 parry:[[720,1400,.17,.063,'triangle']],charge:[[180,600,.2,.04,'sine']],
 bolt:[[450,290,.14,.05,'sawtooth']],superRelease:[[170,70,.23,.07,'sawtooth'],[600,200,.17,.045,'triangle']],
 superHit:[[100,32,.26,.09,'triangle'],[290,55,.21,.06,'sawtooth']],ko:[[90,35,.28,.07,'triangle']],
 win:[[440,660,.15,.047,'triangle'],[660,880,.16,.04,'sine',.11]],ready:[[480,620,.13,.055,'sine']]
};
function playEffect(name){for(const v of soundBook[name]||[])tone(...v)}
function sound(h=200,d=.09,v=.05,type='triangle',end=h*.6){tone(h,end,d,Math.min(.06,v),type)}
function wake(){if(mute)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ac??=new Audio();if(ac.state!=='running')ac.resume().catch(()=>{})}catch{ac=null}}

