// Local packaging for the pinned upstream Windows x64 NSIS release. No network access.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {patchFrontend} from '../frontend.mjs';

const [input, target] = process.argv.slice(2);
assert(input && target, 'Usage: node prepare.mjs <original-setup.exe> <new-staging-folder>');
const out = path.resolve(target);
const here = path.dirname(fileURLToPath(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const seven = process.env.SEVENZIP || '7zz';
assert.equal(hash(fs.readFileSync(input)), '375e23b0d2eafa8419914f1c77fb1b22bb997dede13b207eb899ca4633f146d5', 'Unexpected upstream release');
assert(!fs.existsSync(out),'Staging folder must be new');
const app = path.join(out,'ClackClack-ShiftDuel');
const source = path.join(out,'upstream');
fs.mkdirSync(app,{recursive:true});
execFileSync(seven,['x','-y','-o'+source,path.resolve(input),'clack-clack.exe','WebView2Loader.dll']);
const exe = path.join(source,'clack-clack.exe');
const dll = path.join(source,'WebView2Loader.dll');
const image = fs.readFileSync(exe);
assert.equal(hash(image),'835ed52c0c50eeb77cdf93f43d50c4288be4bb5c99612dac72074455f6243676');
assert.equal(hash(fs.readFileSync(dll)),'86545b66cdb0603bc26b626fb9ad610cb6e71f28d468f5ea66df23b03dda96d5');

// Static asset addresses in this PE32+ build point into .rdata.
const pe = image.readUInt32LE(60), opt = pe + 24;
assert.equal(image.readUInt32LE(pe),0x4550);
assert.equal(image.readUInt16LE(pe+4),0x8664);
assert.equal(image.readUInt16LE(opt),0x20b);
assert.equal(image.readUInt32LE(opt+112+4*8),0,'Expected an unsigned upstream exe');
const imageBase = Number(image.readBigUInt64LE(opt+24));
const table = opt+image.readUInt16LE(pe+20);
const sections = Array.from({length:image.readUInt16LE(pe+6)},(_,i)=>{
  const p=table+40*i;
  return {name:image.toString('ascii',p,p+8).replaceAll('\0',''),rva:image.readUInt32LE(p+12),
          size:image.readUInt32LE(p+16),file:image.readUInt32LE(p+20)};
});
const data = sections.find(s=>s.name==='.rdata');
function fileOffset(pos) {
  const delta=Number(image.readBigUInt64LE(pos))-imageBase-data.rva;
  assert(delta>=0 && delta<data.size,'Asset outside the read-only data section');
  return data.file+delta;
}
function unchanged() {
  const copy=Buffer.from(image);
  copy.fill(0,data.file,data.file+data.size);
  copy.fill(0,opt+64,opt+68);
  return hash(copy);
}
const prior = unchanged();
patchFrontend(image,fileOffset);
const stock='dev.mossling.companion', id='local.clack.shiftduels';
const idPos=image.indexOf(stock+"default-src 'self'");
assert(idPos>=data.file && idPos<data.file+data.size && idPos===image.lastIndexOf(stock));
assert.equal(id.length,stock.length);
image.write(id,idPos,'ascii');
image.writeUInt32LE(0,opt+64);
let sum=0;
for(let n=0;n<image.length;n+=2){
  sum+=image.readUInt16LE(n);
  sum=(sum&65535)+(sum>>>16);
}
image.writeUInt32LE(sum+image.length,opt+64);
assert.equal(unchanged(),prior,'Unexpected change outside data and PE checksum');
fs.writeFileSync(path.join(app,'clack-clack.exe'),image);
fs.copyFileSync(dll,path.join(app,'WebView2Loader.dll'));
const readme=fs.readFileSync(path.join(here,'usage.txt'),'utf8').replace(/\r?\n/g,'\r\n');
fs.writeFileSync(path.join(app,'README.txt'),'\ufeff'+readme);

// Reuse the app's own icon for the installation wizard.
const icons=path.join(out,'icons');
execFileSync(seven,['x','-y','-o'+icons,exe,'.rsrc/ICON/*','.rsrc/GROUP_ICON/*']);
const group=fs.readFileSync(path.join(icons,'.rsrc/GROUP_ICON/32512'));
const count=group.readUInt16LE(4);
const head=Buffer.alloc(6+count*16);
group.copy(head,0,0,6);
let offset=head.length;
const parts=[head];
for(let i=0;i<count;i++){
  const at=6+i*14, to=6+i*16;
  const part=fs.readFileSync(path.join(icons,'.rsrc/ICON',String(group.readUInt16LE(at+12))));
  assert.equal(part.length,group.readUInt32LE(at+8));
  group.copy(head,to,at,at+12);
  head.writeUInt32LE(offset,to+12);
  offset+=part.length;
  parts.push(part);
}
fs.writeFileSync(path.join(out,'cat.ico'),Buffer.concat(parts));
console.log('Verified Windows x64 payload:',hash(image));
