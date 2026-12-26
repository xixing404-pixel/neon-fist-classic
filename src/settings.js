// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
let reduced=safeGet('reduced')==='true'||(safeGet('reduced')===null&&matchMedia('(prefers-reduced-motion: reduce)').matches);
mute=safeGet('mute')==='true';
let toolbarTransition=false,fullscreenBusy=false,statusKey='',knownFull=!!document.fullscreenElement;
const el=id=>document.getElementById(id);
function settingsOpen(){return !el('settings').hidden}
function focusSettings(){el('motion').focus({preventScroll:true})}
function focusGame(){if(settingsOpen()){focusSettings();return}screen1.focus({preventScroll:true})}

function toggleMute(){mute=!mute;safeSet('mute',mute);updateToolbar();if(!mute)wake()}
function updateToolbar(){
 el('language').textContent=msg('toolbar.lang');el('language').setAttribute('aria-label',msg('toolbar.langLabel'));
 el('settingsBtn').textContent=msg('toolbar.settings');el('settingsBtn').setAttribute('aria-expanded',String(!el('settings').hidden));el('full').textContent=document.fullscreenElement?msg('toolbar.exitFull'):msg('toolbar.full');
 el('audio').textContent=mute?msg('toolbar.soundOff'):msg('toolbar.soundOn');el('audio').setAttribute('aria-pressed',String(!mute));
 el('settingsTitle').textContent=msg('toolbar.settings');el('motion').textContent=reduced?msg('toolbar.motionOn'):msg('toolbar.motionOff');el('motion').setAttribute('aria-pressed',String(reduced));
 el('reset').textContent=msg('toolbar.reset');el('closeSettings').textContent=msg('toolbar.close');el('mobile').textContent=msg('toolbar.mobile');screen1.setAttribute('aria-label',msg('toolbar.label'));
 if(statusKey==='fullscreen')el('status').textContent=msg('toolbar.fullError');
 if(statusKey==='reset')el('status').textContent=msg('toolbar.resetDone');
}
function pauseForControl(){clearKeys();if(mode==='fight')pause=true}
async function fullscreen(){
 if(fullscreenBusy)return;fullscreenBusy=true;toolbarTransition=true;pauseForControl();
 try{
 if(document.fullscreenElement){if(!document.exitFullscreen)throw Error('unsupported');await document.exitFullscreen()}
 else{if(!document.documentElement.requestFullscreen)throw Error('unsupported');await document.documentElement.requestFullscreen()}
 statusKey='';el('status').textContent='';
 }catch{statusKey='fullscreen'}
 finally{knownFull=!!document.fullscreenElement;fullscreenBusy=false;toolbarTransition=false;focusGame();updateToolbar()}
}
document.addEventListener('fullscreenchange',()=>{const actual=!!document.fullscreenElement,external=actual!==knownFull&&!fullscreenBusy;knownFull=actual;updateToolbar();if(external){pauseForControl();focusGame()}});
for(const id of ['language','settingsBtn','audio','full'])el(id).onpointerdown=e=>e.preventDefault();
el('language').onclick=()=>{setLanguage(lang==='zh'?'en':'zh');focusGame()};
// Closing settings never silently resumes a match. P/Enter or Resume is explicit.
function closeSettings(){pauseForControl();el('settings').hidden=true;clearKeys();focusGame();updateToolbar()}
el('settingsBtn').onclick=()=>{if(!el('settings').hidden){closeSettings();return}pauseForControl();el('settings').hidden=false;updateToolbar();el('motion').focus({preventScroll:true})};
el('closeSettings').onclick=closeSettings;
el('audio').onclick=()=>{toggleMute();focusGame()};el('full').onclick=fullscreen;
el('motion').onclick=()=>{reduced=!reduced;safeSet('reduced',reduced);updateToolbar()};
el('reset').onclick=()=>{if(confirm(msg('toolbar.resetConfirm'))){for(let i=0;i<3;i++)safeSet('survival-'+i,0);best=0;statusKey='reset';updateToolbar()}};
// Escape closes settings before canvas or toolbar key handling, regardless of focus.
window.addEventListener('keydown',e=>{if(settingsOpen()&&e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing){e.stopImmediatePropagation();e.preventDefault();closeSettings()}},true);
setLanguage(lang);focusGame();

