// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
const storageKey='neon-fist-classic.v1.';
const safeGet=k=>{try{return localStorage.getItem(storageKey+k)}catch{return null}};
const safeSet=(k,v)=>{try{localStorage.setItem(storageKey+k,String(v))}catch{}};
const requested=new URLSearchParams(location.search).get('lang');
let lang=['zh','en'].includes(requested)?requested:(safeGet('lang')||(/^zh/i.test(navigator.language)?'zh':'en'));
if(!['zh','en'].includes(lang))lang='en';
const localeBundles=/* LOCALES */;
const missingTranslations=new Set();
function msg(key,values={}){
 const template=localeBundles[lang][key];
 if(typeof template!=='string'){missingTranslations.add('key:'+key);return key}
 return template.replace(/\{([a-zA-Z0-9_]+)\}/g,(_,name)=>{if(!(name in values)){missingTranslations.add('placeholder:'+key+':'+name);return '?'}return String(values[name])});
}
// Text guard is only an audit: no translation by substring.
function tr(s){s=String(s);if(lang==='en'&&/[\u3400-\u9fff]/.test(s))missingTranslations.add(s);return s}
function setLanguage(value){if(!['zh','en'].includes(value))return;lang=value;safeSet('lang',lang);document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=msg('title');updateToolbar()}

