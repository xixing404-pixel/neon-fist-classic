// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 xixing404-pixel
const fs=require('node:fs'),path=require('node:path');const root=__dirname,read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');const zh=JSON.parse(read('src/locales/zh-CN.json')),en=JSON.parse(read('src/locales/en.json'));
const tokens=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m=>m[1]).sort().join(',');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
if(!equal(Object.keys(zh).sort(),Object.keys(en).sort()))throw Error('Locale key mismatch');
for(const k of Object.keys(zh))if(typeof zh[k]!=='string'||typeof en[k]!=='string'||tokens(zh[k])!==tokens(en[k]))throw Error('Locale placeholder mismatch: '+k);
const js=read('src/game.js').replace('/* ART_SOURCE */',read('src/art.js')).replace('/* AUDIO_SOURCE */',read('src/audio.js')).replace('/* COMBAT_SOURCE */',read('src/combat.js')).replace('/* SETTINGS_SOURCE */',read('src/settings.js'));
const local=read('src/i18n.js').replace('/* LOCALES */',JSON.stringify({zh,en}));
const html=read('src/shell.html').replace('/* CLASSIC_SCRIPT */',local+'\n'+js);const out=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'index.html');fs.writeFileSync(out,html,'utf8');console.log('Built '+path.basename(out)+' · '+Object.keys(zh).length+' locale keys checked');

