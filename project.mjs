import {strict as assert} from 'node:assert';

export const repository = 'https://github.com/Chting/ClackClack-PK';
export const version = '0.2.44-pk.2';

function replaceRange(s, start, end, replacement='') {
  const a = s.indexOf(start), b = s.indexOf(end,a+start.length);
  assert(a>=0 && b>a && a===s.lastIndexOf(start), 'Unexpected settings layout: '+start);
  return s.slice(0,a)+replacement+s.slice(b);
}

// The native open_link command and the settings page use the same project URL.
// Leave upstream update signatures, manifest URLs and platform binaries intact.
export function setProjectLink(image) {
  const original='https://github.com/Chingyim/Clack-Clack';
  const pair='https://gitee.com/chingyim/clack-clack'+original;
  const offset=image.indexOf(pair);
  assert(offset>0 && offset===image.lastIndexOf(pair));
  assert.equal(Buffer.byteLength(repository),Buffer.byteLength(original));
  image.write(repository,offset+pair.length-original.length,'ascii');
}

export function cleanLanguages(source) {
  const text=source.replace(/,coffee:"[^"]*"/g,'').replace(/,coffee:\{[^}]*\}/g,'');
  assert(!text.includes('coffee:') && !text.includes('请作者喝咖啡'));
  return text;
}

export function cleanStyles(source) {
  const start=source.indexOf('#page-coffee h1{');
  assert(start>0 && source.trimEnd().endsWith('text-align:center}'));
  const end=source.indexOf('}',source.indexOf('.coffee-minor{',start));
  assert(end>start);
  return source.slice(0,start)+source.slice(end+1);
}

export function projectPanel(text) {
  text=replaceRange(text, 'const ea="/assets/donate-wechat-', "ta='<svg", 'const ');
  text=replaceRange(text, ',Xe="https://gitee.com/', ';function et(', ',Je='+JSON.stringify(repository));
  text=replaceRange(text, ',{id:"coffee",', '],r={handoverAnimation:');
  text=replaceRange(text, '<section id="page-coffee"', '</section>\n        </div>\n      </div>\n      <div class="toast" id="panel-toast"');
  text=text.replace('</section>\n        </div>\n      </div>\n      <div class="toast" id="panel-toast"', '</div>\n      </div>\n      <div class="toast" id="panel-toast"');
  text=replaceRange(text, 'const Z=l("#coffee-clink")', 'const pe=l("#keyboard-layout")');
  text=text.replace('const z="0.2.44",Le=', 'const z="'+version+'",Le=');

  const about=[
    '<div class="pref-group about-brand">',
    '<strong>Clack Clack · ${n==="zh"?"换班对决":"Shift Duels"}</strong>',
    '<span>${e.about.version} ${z}</span>',
    '<p>${n==="zh"?"11 只猫，一个工位。谁能守到下班？":"Eleven cats. One desk. Who will hold the shift?"}</p></div>',
    '<h3>${e.about.downloadSection}</h3><div class="pref-group">',
    '<div class="pref-row"><div><span class="pref-label">${n==="zh"?"项目主页":"Project"} · GitHub</span>',
    '<p style="user-select:text;-webkit-user-select:text">${Je.slice(8)}</p></div>',
    '<button class="secondary-button" type="button" data-link="${Je}">${e.about.open}</button></div>',
    '<div class="pref-row"><div><span class="pref-label">${n==="zh"?"下载与更新":"Downloads and updates"}</span>',
    '<p>${n==="zh"?"在 Releases 查看新版说明和安装包。":"Find release notes and installers on GitHub Releases."}</p></div>',
    '<button class="secondary-button" type="button" data-link="${Je}/releases">Releases</button></div>',
    '<div class="pref-row"><div><span class="pref-label">${n==="zh"?"问题反馈":"Feedback"}</span>',
    '<p>${n==="zh"?"在 Issues 提交问题，请附上系统版本和复现步骤。":"Include the OS version and steps to reproduce in an issue."}</p></div>',
    '<button class="secondary-button" type="button" data-link="${Je}/issues">Issues</button></div></div>',
    '<h3>${e.about.privacySection}</h3><div class="pref-group notes">',
    '<p class="pref-note">${n==="zh"?"工时和连守次数保存在本机。换班对决不采集按键内容，也不会上传对战记录。":"Shift time and defense counts stay on this device. Duels do not collect keystrokes or send match history."}</p>',
    '<p class="pref-note">${n==="zh"?"点击上方链接时会在浏览器中打开 GitHub。":"Project links open GitHub in your browser."}</p></div>'
  ].join('\n');
  text=replaceRange(text,'<div class="pref-group about-brand">','</section>\n          </div>\n      </div>\n      <div class="toast" id="panel-toast"',about+'\n          ');
  // Open only the three fixed destinations. Older shells can open the project
  // but may not support a direct Issues path. Give the user a usable fallback.
  const links=`C.querySelectorAll("[data-link]").forEach(button=>{
    button.addEventListener("click",async()=>{
      const url=button.dataset.link;
      if(![Je,Je+"/issues",Je+"/releases"].includes(url))return;
      try{await m.openLink(url)}catch{
        if(url!==Je){
          try{await m.openLink(Je);N((n==="zh"?"请在仓库中打开 ":"In the repository, open ")+button.textContent);return}catch{}
        }
        try{await navigator.clipboard.writeText(url);N(n==="zh"?"链接已复制，请粘贴到浏览器打开。":"Link copied. Paste it into your browser.")}catch{N(url)}
      }
    })
  });`;
  text=replaceRange(text,'let v={kind:"idle"},oe=null;', 'function We(){k.dispose()',links);
  assert(!/page-coffee|donate-wechat|coffee-clink|e\.coffee|gitee\.com|github\.com\/Chingyim|data-update=/.test(text));
  assert(text.includes(version) && text.includes(repository));
  return text;
}
