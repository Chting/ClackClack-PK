// The stock renderer draws the "visitor" slot last at the keyboard. On a hold,
// give that slot to the incumbent after contact and reflect the exit choreography.
export function returnToDesk(round, time, scale) {
  const frame = Ts(round.to, round.from, time, scale);
  const offset = Math.max(0, ce({x:5, y:0}, scale).x - 4);
  const right = 344 + offset, left = 115 + offset;
  const loser = frame.resident, winner = frame.visitor;
  if (loser) {
    const progress = (loser.x - right) / (frame.rightEdge + 136 - right);
    loser.x = B(left, frame.leftEdge - 140, progress);
    loser.heading *= -1;
    loser.look *= -1;
  }
  winner.x = B(right, 231, rt(nt(time, Fe.watchEnd, Fe.walkEnd)));
  winner.heading *= -1;
  winner.look *= -1;
  return frame;
}

let duelTimer;
function showDuel(round, result) {
  if (!Gt() || D.paused) return;
  const current = ta(D, round.from), next = ta(D, round.to);
  const zh = wo().general.breeds.black === '黑猫';
  const odds = result.odds === 1 ? 100 : Math.min(99, Math.round(result.odds * 100));
  const intro = result.won === undefined;
  const label = intro
    ? (zh ? next+' 挑战 '+current+'　胜算 '+odds+'%' : next+' vs '+current+' · '+odds+'%')
    : result.won
      ? (zh ? (result.forced ? '满 8 小时，' : '')+next+' 接班啦！' : next+' takes over'+(result.forced ? ' · 8h' : ''))
      : (zh ? current+' 守住了！　连守 '+result.holds+' 次' : current+' holds the desk · ×'+result.holds);
  const el = Lt('#shift-result');
  el.textContent = label;
  el.hidden = false;
  clearTimeout(duelTimer);
  duelTimer = setTimeout(() => {el.hidden = true;}, intro ? 3100 : 2800);
}

function createShiftDuel() {
  const controller = new ShiftDuel({
    timeline: Fe, pose: Ts, reverse: returnToDesk, announce: showDuel,
    sync: breed => queueMicrotask(() => {
      if (controller.requested === breed) zr({breed});
    })
  });
  const checkpoint = () => controller.checkpoint();
  const timer = setInterval(checkpoint, 30000);
  window.addEventListener('pagehide', checkpoint);
  window.addEventListener('beforeunload', () => { clearInterval(timer); checkpoint(); });
  return controller;
}
