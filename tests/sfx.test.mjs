import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSfx,effectForOutcome,effectForSave,spinTicks} from '../sfx.mjs';
test('spin clicks slow down and fit within three seconds',()=>{
  const ticks=spinTicks(3);
  assert.equal(ticks.length,21);assert(ticks[0]>=0&&ticks.at(-1)<3);
  const gaps=ticks.slice(1).map((t,i)=>t-ticks[i]);
  assert(gaps.every((g,i)=>i===0||g>gaps[i-1]));
});
test('distinct sound routes for special rarity and Shiny',()=>{
  const special=['Rare','Epic','Legendary','Mythical','God'].map(v=>effectForOutcome('rarity',v));
  assert.equal(new Set(special).size,5);
  assert.equal(effectForOutcome('shiny','Shiny'),'shiny');
  assert.equal(effectForOutcome('class','Legendary'),'ordinary');
  assert.equal(effectForOutcome('rarity','Common'),'ordinary');
});
test('Web Audio scheduler mock: spin and effects schedule, mute stops new audio, no game RNG',()=>{
  const original=globalThis.AudioContext,rand=Math.random;
  let starts=[],masterWrites=[];
  const param={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v){masterWrites.push(v)}};
  class Node {
    constructor(){this.gain={...param};this.frequency={...param};this.Q={value:0}}
    connect(){} disconnect(){} start(t){starts.push(t)} stop(){}
  }
  globalThis.AudioContext=class{
    constructor(){this.sampleRate=1000;this.currentTime=10;this.state='running';this.destination={}}
    createGain(){return new Node} createOscillator(){return new Node} createBufferSource(){return new Node}
    createBiquadFilter(){return new Node} createBuffer(ch,len){return {getChannelData:()=>new Float32Array(len)}}
  };
  Math.random=()=>{throw Error('Sound used game RNG')};
  try{
    const audio=createSfx();audio.playSpin(3000);assert.equal(starts.length,22);
    const first=starts.length;audio.play('god');assert(starts.length>first);
    const duration=audio.play('ordinary');assert(duration< audio.play('god'));
    for(const category of ['Regular','Starter','Fossil','Convergent','Paradox','Ultra Beast','Legendary','Mythical','God']){const before=starts.length;audio.play(effectForSave(category));assert.equal(starts.length,before+2);}
    audio.setMuted(true);const n=starts.length;audio.playSpin(3000);audio.play('shiny');assert.equal(starts.length,n);assert(masterWrites.includes(0));
    audio.setMuted(false);audio.play('save');assert(starts.length>n);assert(masterWrites.includes(.45));
  }finally{globalThis.AudioContext=original;Math.random=rand}
});

test('all nine classes have distinct save routes and unknown class falls back',()=>{
 const classes=['Regular','Starter','Fossil','Convergent','Paradox','Ultra Beast','Legendary','Mythical','God'];
 const routes=classes.map(effectForSave);assert.equal(new Set(routes).size,9);assert(routes.every(r=>r.startsWith('save-')));assert.equal(effectForSave(undefined),'save');
});
