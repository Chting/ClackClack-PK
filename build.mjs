// Build only against the verified local macOS arm64 0.2.44 release. No network access.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {patchFrontend} from './frontend.mjs';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';

const here = path.dirname(fileURLToPath(import.meta.url));
const original = path.resolve(process.argv[2] || '/Applications/Clack Clack.app');
const dest = path.resolve(process.argv[3] || path.join(here,'..','Clack Clack 换班对决.app'));
const exe = 'Contents/MacOS/clack-clack';
const appId = 'local.clack.shiftduels';
const sha = (bytes, fmt='hex') => createHash('sha256').update(bytes).digest(fmt);
const image = fs.readFileSync(path.join(original,exe));
assert.equal(sha(image), '1d8f124bd8f6a744661a5499ef5aa59fc333b2927a0537493983f36b18eb0510',
  'Expected the original Clack Clack 0.2.44 macOS arm64 release');
assert.ok(!fs.existsSync(dest), 'Choose an unused destination. Existing applications are never overwritten.');
assert.ok(dest.endsWith('.app') && !dest.startsWith(original+path.sep));
patchFrontend(image, offset => image.readUInt32LE(offset));

// The copy must not share preferences, WebKit storage, or permissions with the installed app.
const stockId = 'dev.mossling.companion';
assert.equal(appId.length,stockId.length);
for (const suffix of ["default-src 'self'", '.dj-tap']) {
  const p = image.indexOf(stockId+suffix);
  assert(p >= 0 && p === image.lastIndexOf(stockId+suffix));
  image.write(appId,p,'ascii');
}
fs.cpSync(original,dest,{recursive:true,errorOnExist:true,force:false});
fs.writeFileSync(path.join(dest,exe),image);
for (const [key,value] of Object.entries({CFBundleIdentifier:appId,CFBundleVersion:'0.2.44.2',CFBundleDisplayName:'Clack Clack 换班对决',CFBundleName:'Clack Clack 换班对决'})) {
  execFileSync('/usr/bin/plutil',['-replace',key,'-string',value,path.join(dest,'Contents/Info.plist')]);
}
execFileSync('/usr/bin/codesign',['--force','--sign','-','--identifier',appId,'--timestamp=none',dest],{stdio:'inherit'});
execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',dest],{stdio:'inherit'});
console.log('Verified:',dest);
