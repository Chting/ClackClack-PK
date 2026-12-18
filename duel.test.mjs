import test from 'node:test';
import assert from 'node:assert/strict';
import {power, chance, shiftLimit, readShift, saveShift, duelsEnabled} from './rules.mjs';
import {ShiftDuel} from './handover.mjs';

const hour=3600000;
const timeline = {braceEnd:2420,duelEnd:5420,end:10580};
function make(options={}) {
  const env = {time:1000*hour, roll:0.99999, rolls:0, writes:[], notices:[], enabled:true};
  env.duel = new ShiftDuel({
    clock:()=>env.time, roll:()=>{env.rolls++;return env.roll;}, enabled:()=>env.enabled,
    save:(s,now)=>{env.record={breed:s.breed,holds:s.holds,elapsed:now-s.start};},
    load:()=>options.saved, sync:id=>env.writes.push(id),
    announce:(round,data)=>env.notices.push({...data,from:round.from,to:round.to}),
    pose:(from,to,t)=>({from,to,t}), reverse:(r,t)=>({back:r.to,home:r.from,t}), timeline
  });
  env.duel.select(options.breed??'bengal',0,true);
  return env;
}

test('Eleven breed IDs and exact assigned powers',()=>{
  assert.deepEqual(power,{black:88,siamese:82,huangzongzi:90,wangcai:75,tuxedo:85,ragdoll:65,bengal:98,lihua:95,calico:78,blue:72,bluewhite:72});
  assert.equal(chance('blue','bluewhite',0,0),0.5);
  assert(chance('ragdoll','bengal',0,0)>0.8);
  assert(chance('bengal','ragdoll',0,0)>0);
});
test('Every distinct pair gets more vulnerable over time and after each hold',()=>{
  for(const a of Object.keys(power))for(const b of Object.keys(power))if(a!==b){
    let prev=0;
    for(let i=0;i<480;i++) {
      const p=chance(a,b,60000*i,0);
      assert(p>prev && p<1); prev=p;
    }
    for(let i=0;i<12;i++)assert(chance(a,b,0,i+1)>chance(a,b,0,i));
    assert(chance(a,b,shiftLimit-1,2)<1);
    for(const t of [shiftLimit,shiftLimit+1,99*hour])assert.equal(chance(a,b,t,0),1);
  }
});
test('Tank retains 89% per hold, ordinary cats 84%',()=>{
  for(const cat of ['huangzongzi','black']){
    const stay=n=>1-chance(cat,'blue',hour,n);
    assert(Math.abs(stay(1)/stay(0)-(cat==='black'?.84:.89))<1e-10);
  }
});
test('Duplicate settings never reroll or reset work time',()=>{
  const e=make(),d=e.duel;
  e.time+=2*hour;d.select('bengal',1,true);assert(!d.playing);
  d.select('ragdoll',10,true);d.select('ragdoll',20,true);
  assert.equal(d.duelStart,2430);
  d.frame(2500,1);d.frame(2550,1);assert.equal(e.notices.length,1);
  assert.deepEqual(d.frame(5430,1),{back:'ragdoll',home:'bengal',t:5420});
  d.frame(5600,1);d.frame(10600,1);
  assert.deepEqual(e.writes,['bengal']);
  assert.deepEqual(e.record,{breed:'bengal',holds:1,elapsed:2*hour});
  d.select('bengal',10604,true);assert(!d.playing);assert.equal(e.rolls,1);
});
test('A victory resets both counters and keeps the original animation',()=>{
  const e=make(), d=e.duel;e.time+=hour;
  d.select('blue',5,false);assert.equal(e.record.holds,1);
  e.roll=0;d.select('ragdoll',20,true);
  assert.deepEqual(d.frame(5500,1),{from:'bengal',to:'ragdoll',t:5480});
  assert.deepEqual(e.record,{breed:'ragdoll',holds:0,elapsed:0});
  d.frame(10900,1);assert.deepEqual(e.writes,['bengal']);assert(!d.playing);
});
test('Eight hours during face-off forces the next handover, without a random draw',()=>{
  const e=make(),d=e.duel;e.time+=shiftLimit-1000;
  d.select('ragdoll',0,true);d.frame(2600,1);e.time+=1000;
  d.frame(5420,1);assert.equal(e.rolls,0);assert(e.notices.at(-1).forced);
  assert.equal(e.record.breed,'ragdoll');d.frame(10600,1);assert(!d.playing);
});
test('Repeat attempts without animation wear down the strongest cat',()=>{
  const e=make(), d=e.duel;e.roll=.56;
  for(let i=0;i<20&&d.shift.breed==='bengal';i++)d.select('ragdoll',i,false);
  assert(e.writes.length>=2);assert.equal(d.shift.breed,'ragdoll');assert.equal(d.shift.holds,0);
});
test('Latest of rapid selections challenges the actual winner, no stale rollback',()=>{
  for (const firstWins of [true,false]) {
    const e=make(),d=e.duel;e.roll=firstWins?0:.99;
    d.select('blue',0,true);d.select('tuxedo',200,true);d.select('black',300,true);
    const next=d.frame(10580,1);
    assert.deepEqual(next,{from:firstWins?'blue':'bengal',to:'black',t:0});
    e.roll=0;d.frame(22000,1);assert.equal(e.rolls,2);assert.deepEqual(e.writes,[]);
    assert.equal(d.shift.breed,'black');assert(!d.playing);
  }
});
test('Hiding during a duel settles once, including queued challengers',()=>{
  const e=make(),d=e.duel;d.select('blue',10,true);d.select('ragdoll',20,true);
  d.select('ragdoll',40,false);d.select('bengal',50,false);
  assert.equal(e.rolls,2);assert.deepEqual(e.writes,['bengal']);assert.equal(d.shift.holds,2);
  d.frame(15000,1);assert(!d.playing);
});
test('Turning battles off restores guaranteed switches with or without animation',()=>{
  for(const animate of [true,false]){
    const e=make(),d=e.duel;e.enabled=false;d.select('ragdoll',1,animate);
    d.frame(11600,1);assert.equal(e.rolls,0);assert.equal(e.notices.length,0);assert.equal(d.shift.breed,'ragdoll');
  }
});
test('Saved shifts resume worked time only for the same incumbent',()=>{
  const saved={breed:'bengal',elapsed:5*hour,holds:3};
  const e=make({saved});assert.deepEqual(e.record,saved);
  const other=make({saved,breed:'black'});assert.deepEqual(other.record,{breed:'black',elapsed:0,holds:0});
});
test('Missing and corrupted local data use safe defaults',()=>{
  assert.equal(readShift(),null);assert(duelsEnabled());
  let data=new Map();globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  saveShift({breed:'black',start:100,holds:2},400);assert.deepEqual(readShift(),{breed:'black',elapsed:300,holds:2,saved:400});
  assert(!duelsEnabled(false));assert(!duelsEnabled());assert(duelsEnabled(true));
  data.set('clack.shift.v1','{');assert.equal(readShift(),null);
  data.set('clack.shift.v1','{"breed":"blue","holds":-5}');assert.equal(readShift(),null);
  delete globalThis.localStorage;
});
test('A re-challenge after the result but before the walk ends is not lost',()=>{
  const e=make(),d=e.duel;d.select('blue',0,true);d.frame(5430,1);
  assert.deepEqual(e.writes,['bengal']);d.select('bengal',5500,true);d.select('blue',6000,true);
  assert.deepEqual(d.frame(10600,1),{from:'bengal',to:'blue',t:0});
  d.frame(22000,1);assert.equal(e.rolls,2);assert.equal(d.shift.holds,2);
});
