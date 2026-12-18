import {power, readShift, duelsEnabled} from './rules.mjs';

export function attachDuelPanel(root, name, zh) {
  const toggle = root.querySelector('#shift-toggle');
  const status = root.querySelector('#shift-status');
  const render = () => {
    const on = duelsEnabled();
    toggle.setAttribute('aria-checked', String(on));
    const s = readShift();
    if (!on || !s) {
      status.textContent = zh ? (on ? '在岗越久、连守越多，越容易被换下。' : '换班时直接交接。')
        : (on ? 'Long shifts and repeated defenses cause fatigue.' : 'Always hand over the desk.');
      return;
    }
    const min = Math.floor((s.elapsed + Math.max(0, Date.now() - s.saved)) / 60000);
    const time = zh ? Math.floor(min / 60)+'小时'+(min % 60)+'分'
      : Math.floor(min / 60)+'h '+String(min % 60).padStart(2,'0')+'m';
    const tank = s.breed === 'huangzongzi' ? (zh ? ' · 重装坦克' : ' · Tank') : '';
    const cat = name(s.breed) + tank;
    status.textContent = zh
      ? cat+' · 战力 '+power[s.breed]+' · 在岗 '+time+' · 连守 '+s.holds+' 次'
      : cat+' · Power '+power[s.breed]+' · '+time+' · Holds '+s.holds;
  };
  toggle.addEventListener('click', () => { duelsEnabled(!duelsEnabled()); render(); });
  render();
  const timer = setInterval(() => {
    if (!toggle.isConnected) clearInterval(timer);
    else if (!document.hidden) render();
  }, 1000);
}
