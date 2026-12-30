// Original, non-musical game UI sound effects. No music, recordings or external samples.
export function effectForOutcome(key,value){
  if(key==='rarity'&&['Rare','Epic','Legendary','Mythical','God'].includes(value))return value.toLowerCase();
  if(key==='shiny'&&value==='Shiny')return 'shiny';
  return 'ordinary';
}
export function spinTicks(duration){
  const count=21,limit=Math.max(.07,duration-.11);
  // Gradually increasing intervals that follow the wheel's visual deceleration.
  return Array.from({length:count},(_,i)=>.045+(limit-.045)*(.27*(i/(count-1))+.73*Math.pow(i/(count-1),2.15)));
}
const saveProfiles = {"regular": [0.19, 350, 770, "sine", 1800, 680], "starter": [0.3, 420, 1450, "triangle", 900, 3400], "fossil": [0.38, 190, 65, "triangle", 650, 130], "convergent": [0.34, 780, 390, "sine", 260, 3200], "paradox": [0.48, 1100, 150, "sawtooth", 4200, 350], "ultra-beast": [0.43, 90, 980, "sawtooth", 800, 5100], "legendary": [0.56, 140, 1300, "triangle", 500, 4200], "mythical": [0.65, 1800, 650, "sine", 5800, 1800], "god": [0.82, 55, 2100, "triangle", 250, 7000]};
export function effectForSave(category){
  const key=String(category??'').toLowerCase().replace(/ /g,'-');
  return Object.hasOwn(saveProfiles,key)?'save-'+key:'save';
}
const effectLengths={ordinary:.15,rare:.29,epic:.38,legendary:.52,mythical:.62,god:.86,shiny:.55,complete:.36,save:.19,discard:.12,rename:.12};
export function createSfx({enabled=true}={}){
  let context,master,noise,muted=!enabled;
  function ensure(){
    if(muted)return false;
    try{
      const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!AC)return false;
      if(!context){
        context=new AC();master=context.createGain();master.gain.value=.45;master.connect(context.destination);
        const length=Math.floor(context.sampleRate*.9);
        noise=context.createBuffer(1,length,context.sampleRate);
        const data=noise.getChannelData(0);let seed=64123;
        // An independent deterministic noise source: sound must never affect game RNG.
        for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
      }
      if(context.state==='suspended')context.resume().catch(()=>{});
      return true;
    }catch{return false}
  }
  function gain(start,duration,volume){
    const g=context.createGain();g.gain.setValueAtTime(.0001,start);
    g.gain.linearRampToValueAtTime(volume,start+Math.min(.012,duration/3));
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);g.connect(master);return g;
  }
  function hiss(start,duration,hz,endHz,volume,type='bandpass'){
    const n=context.createBufferSource(),f=context.createBiquadFilter();n.buffer=noise;
    f.type=type;f.Q.value=type==='bandpass'?1.5:.6;
    f.frequency.setValueAtTime(hz,start);f.frequency.exponentialRampToValueAtTime(endHz,start+duration);
    const envelope=gain(start,duration,volume);n.connect(f);f.connect(envelope);n.start(start,0,duration);n.onended=()=>{n.disconnect();f.disconnect();envelope.disconnect()};
  }
  function sweep(start,duration,hz,endHz,volume,type='sine'){
    const o=context.createOscillator();o.type=type;o.frequency.setValueAtTime(hz,start);
    o.frequency.exponentialRampToValueAtTime(endHz,start+duration);
    const envelope=gain(start,duration,volume);o.connect(envelope);o.start(start);o.stop(start+duration+.01);
    o.onended=()=>{o.disconnect();envelope.disconnect()};
  }
  function playSpin(ms){
    if(!ensure())return;
    try{
      const start=context.currentTime+.015,duration=ms/1000;
      hiss(start,.16,280,2300,.085);
      spinTicks(duration).forEach((at,i)=>hiss(start+at,.023,1700-(i/21)*700,900,.09,'highpass'));
    }catch{}
  }
  function play(kind,delay=0){
    const profile=kind.startsWith('save-')?saveProfiles[kind.slice(5)]:null;
    const duration=profile?.[0]||effectLengths[kind]||effectLengths.ordinary;
    if(!ensure())return duration;
    try{
      const t=context.currentTime+.015+delay;
      // These effects intentionally use short pitched sweeps and filtered impacts, not sequences of notes.
      if(profile){
        const [d,hz,endHz,type,noiseHz,noiseEnd]=profile;
        sweep(t,d*.88,hz,endHz,.055,type);
        hiss(t,d*.72,noiseHz,noiseEnd,.075);
        return duration;
      }
      switch(kind){
        case 'rare': hiss(t,.23,900,4500,.09);sweep(t,.22,480,1240,.055);break;
        case 'epic': hiss(t,.32,600,5400,.11);sweep(t,.35,300,1600,.065,'triangle');break;
        case 'legendary': sweep(t,.48,120,1050,.085,'triangle');hiss(t+.08,.40,700,6000,.13);break;
        case 'mythical': hiss(t,.56,3900,300,.12);sweep(t,.52,850,180,.055);break;
        case 'god': sweep(t,.78,66,1700,.09,'triangle');hiss(t,.72,300,7200,.16);break;
        case 'shiny': hiss(t,.49,3400,7000,.12);sweep(t,.35,1450,2700,.03);break;
        case 'complete': sweep(t,.32,220,880,.055);hiss(t,.25,800,3800,.065);break;
        case 'save': hiss(t,.10,1800,680,.08);sweep(t,.16,350,770,.035);break;
        case 'discard': sweep(t,.10,300,85,.035);break;
        case 'rename': hiss(t,.075,1500,800,.045);sweep(t,.10,300,540,.03);break;
        default: hiss(t,.085,1800,540,.085);sweep(t,.13,690,440,.045);break;
      }
    }catch{}
    return duration;
  }
  function setMuted(value){
    muted=Boolean(value);
    if(master&&context){try{master.gain.setTargetAtTime(muted?0:.45,context.currentTime,.008)}catch{}}
    if(!muted)ensure();
  }
  return {playSpin,play,setMuted};
}
