import {chance, shiftLimit, readShift, saveShift, duelsEnabled} from './rules.mjs';

// Keep the actual incumbent separate from the breed requested by the native menu.
// An animation can receive a settings echo, plus a newer selection, while playing.
export class ShiftDuel {
  constructor({clock = () => Date.now(), roll = () => Math.random(), load = readShift, save = saveShift,
               enabled = duelsEnabled, sync, announce, timeline, pose, reverse}) {
    Object.assign(this, {clock, roll, load, save, enabled, sync, announce, timeline, pose, reverse});
  }
  get playing() { return !!this.play; }
  get duelStart() { return this.play ? this.play.start + this.timeline.braceEnd : null; }
  checkpoint() { if (this.shift) this.save(this.shift, this.clock()); }

  select(breed, tick, animated) {
    if (!this.shift) {
      const saved = this.load(), now = this.clock();
      // Resume only the last cat's worked time. Time with the app closed is off duty.
      this.shift = saved?.breed === breed
        ? {breed, start: now - saved.elapsed, holds: saved.holds}
        : {breed, start: now, holds: 0};
      this.requested = breed;
      this.checkpoint();
      return;
    }
    this.requested = breed;
    if (this.play) {
      if (!animated) this.finish(tick, false);
    } else if (breed !== this.shift.breed) {
      this.begin(tick, animated);
    }
  }

  begin(tick, animated) {
    this.play = {from: this.shift.breed, to: this.requested, start: tick, duel: this.enabled()};
    if (!animated) this.finish(tick, false);
  }

  decide(round) {
    if (round.result) return;
    const now = this.clock(), elapsed = now - this.shift.start;
    const forced = elapsed >= shiftLimit;
    const odds = chance(round.from, round.to, elapsed, this.shift.holds);
    const won = !round.duel || forced || this.roll() < odds;
    if (won) this.shift = {breed: round.to, start: now, holds: 0};
    else this.shift.holds++;
    round.result = {won, forced, odds, holds: this.shift.holds};
    this.checkpoint();
    if (!won && this.requested === round.to) {
      // Native settings preselected the visitor. Restore the incumbent now,
      // unless a newer selection is queued. An echo must not count as a fight.
      this.requested = this.shift.breed;
      this.sync(this.shift.breed);
    }
    if (round.duel) this.announce(round, round.result);
  }

  finish(tick, animated) {
    const round = this.play;
    this.decide(round);
    this.play = null;
    // Coalesce rapid changes to the last selected challenger, as the stock app does.
    if (this.requested !== this.shift.breed) this.begin(tick, animated);
  }

  frame(tick, scale) {
    const round = this.play;
    if (!round) return null;
    const t = tick - round.start;
    if (t >= this.timeline.end) {
      this.finish(tick, true);
      return this.play ? this.frame(tick, scale) : null;
    }
    if (t >= this.timeline.duelEnd) this.decide(round);
    else if (round.duel && !round.introduced && t >= this.timeline.braceEnd) {
      round.introduced = true;
      this.announce(round, {odds: chance(round.from, round.to, this.clock() - this.shift.start, this.shift.holds)});
    }
    if (round.result?.won === false) {
      return this.reverse(round, t, scale);
    }
    return this.pose(round.from, round.to, t, scale);
  }
}
