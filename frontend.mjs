import fs from 'node:fs';
import {cleanLanguages,cleanStyles,projectPanel,setProjectLink} from './project.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {brotliCompressSync, brotliDecompressSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
const here = path.dirname(fileURLToPath(import.meta.url));
const sha = (bytes, fmt='hex') => createHash('sha256').update(bytes).digest(fmt);

// Both target releases use the same static frontend. Native container addresses differ.
export function patchFrontend(image, readPointer) {
  const source = file => fs.readFileSync(path.join(here,file),'utf8')
    .replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'').replace(/^\s*\/\/.*$/gm,'');
  function one(text, oldText, newText) {
    const i = text.indexOf(oldText);
    assert(i >= 0 && i === text.lastIndexOf(oldText), 'Unexpected template: '+oldText.slice(0,50));
    return text.slice(0,i)+newText+text.slice(i+oldText.length);
  }
  function slot(file, transform) {
    const key = Buffer.from('/assets/'+file);
    const pos = image.indexOf(key);
    assert(pos >= 0 && pos === image.lastIndexOf(key));
    const start = pos + key.length;
    const {buffer: raw,engine} = brotliDecompressSync(image.subarray(start),{info:true});
    const capacity = engine.bytesWritten;
    const out = Buffer.from(transform(raw.toString()));
    const script = file.endsWith('.js');
    if (script) execFileSync(process.execPath,['--input-type=module','--check'],{input:out});
    const compressed = brotliCompressSync(out);
    console.log(file, compressed.length, '/', capacity);
    assert(compressed.length <= capacity,'Resource too large: '+file);
    // Only touch the embedded static asset, its length, and its matching SHA-256.
    const size = Buffer.alloc(8);
    size.writeBigUInt64LE(BigInt(capacity));
    const entry = image.indexOf(size);
    assert(entry >= 24 && entry === image.lastIndexOf(size));
    assert.equal(readPointer(entry-8),start);
    assert.equal(image.readUInt32LE(entry-16),key.length);
    assert.equal(readPointer(entry-24),pos);
    const hashPos = image.indexOf(sha(raw,'base64'));
    if (script) assert(hashPos > 0 && hashPos === image.lastIndexOf(sha(raw,'base64')));
    image.fill(0,start,start+capacity);
    compressed.copy(image,start);
    image.writeBigUInt64LE(BigInt(compressed.length),entry);
    if (script) image.write(sha(out,'base64'),hashPos,'ascii');
    assert(brotliDecompressSync(image.subarray(start,start+compressed.length)).equals(out));
  }

  setProjectLink(image);
  slot('event-BqLoqWtC.css',cleanStyles);
  // Empty the unused image slot without reordering the static asset index.
  slot('donate-wechat-aRLm1GxX.jpg',() => '');
  const lib = 'event-64lX1OWr.js';
  slot(lib, text => cleanLanguages(text)+'\n'+source('rules.mjs')+'\nexport {power, chance, shiftLimit, readShift, saveShift, duelsEnabled};\n');
  slot('settings-panel-Dr_7cRcU.js', text => {
    text = projectPanel(text);
    text = 'import {power,readShift,duelsEnabled} from "./'+lib+'";\n'+source('panel.mjs')+'\n'+text;
    const row = `<div class="pref-row">
    <div><span class="pref-label" id="shift-label">\${n==="zh"?"换班对决":"Shift duels"}</span>
    <p id="shift-status"></p><p>\${n==="zh"?"在岗越久、连守越多，就越容易输。满 8 小时，下次挑战必定交班。":"Time and repeated defenses wear a cat down. After 8 hours the next challenger wins."}</p></div>
    <button id="shift-toggle" class="switch" type="button" role="switch" aria-labelledby="shift-label" aria-describedby="shift-status"><span></span></button>
  </div>`;
    text = one(text, '${p("handoverAnimation")}', row+'\n${p("handoverAnimation")}');
    text = one(text,'c.textContent=je(h,c.value);X.value=h.breed',
      'c.textContent=je(h,c.value)+" · "+power[c.value];X.value=h.breed');
    return one(text,'let ye;function ve(t)', 'attachDuelPanel(C,id=>je(h,id),n==="zh");let ye;function ve(t)');
  });
  slot('index-E7PDApzX.js', text => {
    const from = text.indexOf('class lr{get playing()'), end = text.indexOf('const ne=new Fs(Ws).pose;', from);
    assert(from>0 && end>from && end-from<1000);
    text = 'import {chance,shiftLimit,readShift,saveShift,duelsEnabled} from "./'+lib+'";\n'+
      text.slice(0,from)+source('handover.mjs')+'\n'+source('render.mjs')+'\n'+text.slice(end);
    text = one(text,'Me=new lr,','Me=createShiftDuel(),');
    text = one(text,'Wt=Me.frame(t,D.scale),Mi.sync', 'Wt=Me.frame(t,D.scale),!Wt&&Me.shift&&(D.breed=Me.shift.breed),Mi.sync');
    text = one(text,'<div class="toast" id="toast"', `<div id="shift-result" class="status-pill" role="status" hidden style="position:absolute;z-index:4;top:20px;left:50%;transform:translateX(-50%);max-width:95%;width:max-content;justify-content:center;text-align:center;font-size:13px;font-weight:600;pointer-events:none;overflow-wrap:anywhere"></div>
      <div class="toast" id="toast"`);
    return text;
  });

}
