export const pick=(options,rng=Math.random)=>{
  const choices=options.filter(x=>x.weight>0);
  const total=choices.reduce((s,x)=>s+x.weight,0);
  if(!total)throw Error('Prázdne koleso');
  let r=rng()*total;
  for(const x of choices){r-=x.weight;if(r<0)return x.value}
  return choices.at(-1).value;
};
export const int=(a,b,rng=Math.random)=>a+Math.floor(rng()*(b-a+1));
export const normalizeName=s=>s.trim().normalize('NFKC').toLocaleLowerCase('sk');

// Preserve the original rules for drafts begun before v0.4.1.
export function rulesForVersion(d,version='1.0'){
  if(version===d.settings.rulesVersion)return d;
  if(version!=='1.0')throw Error('Neznáma verzia pravidiel: '+version);
  const oldWeights=[40,28,17,9,5,1];
  return {...d,types:d.types.map(t=>({...t,secondaryWeight:1})),
    rarities:d.rarities.filter(r=>r.value!=='God').map((r,i)=>({...r,weight:oldWeights[i]})),
    settings:{...d.settings,rulesVersion:'1.0',secondaryNonePercent:35,originRegionEnabled:false,
      powerRarityMultiplier:d.settings.powerRarityMultiplier.slice(0,6)}};
}
export function secondaryOptions(d,primary){
  const pool=d.types.filter(t=>t.value!==primary);
  const total=pool.reduce((a,t)=>a+(t.secondaryWeight??1),0);
  const none=d.settings.secondaryNonePercent;
  return [{value:'None',weight:none},...pool.map(t=>({...t,weight:(100-none)*(t.secondaryWeight??1)/total}))];
}
export function regionOptions(d,origin){
  return [...d.regions.official,...d.regions.custom].filter(x=>x.value!==origin);
}
export function powerOptions(d,rarity){
  const i=d.rarities.findIndex(x=>x.value===rarity);
  if(i<0)throw Error('Neznáma rarita');
  return d.settings.power.map((x,j)=>({...x,weight:x.weight*d.settings.powerRarityMultiplier[i][j]}));
}
export function stats(total,d,rng=Math.random){
  const min=d.settings.statMinimum;
  const a=Array(6).fill(min);
  for(let i=0;i<total-min*6;i++)a[int(0,5,rng)]++;
  return Object.fromEntries(d.settings.statNames.map((x,i)=>[x,a[i]]));
}
export function familyPlan(depth,structure,branches,d,rng=Math.random){
  const nodes=[{id:'base',parent:null,stage:0}];
  let frontier=[nodes[0]];
  const split=structure==='Linear'||depth===0?-1:int(1,depth,rng);
  for(let stage=1;stage<=depth;stage++){
    const next=[];
    for(const parent of frontier){
      for(let j=0;j<(stage===split?branches:1);j++){
        const n={id:'n'+nodes.length,parent:parent.id,stage,trigger:pick(d.triggers,rng)};
        nodes.push(n);next.push(n);
      }
    }
    frontier=next;
  }
  return nodes;
}
const yesNo=(chance,yes,no)=>[{value:yes,weight:chance},{value:no,weight:100-chance}];
export function queue(d,a){
  const s=d.settings;
  const q=[['primaryType','Primárny typ',d.types]];
  if(a.primaryType===undefined)return q;
  q.push(['secondaryType','Sekundárny typ',secondaryOptions(d,a.primaryType)],['rarity','Rarita',d.rarities],['class','Kategória',d.classes]);
  if(a.class==='Paradox')q.push(['paradox','Paradox',s.paradox]);
  if(s.originRegionEnabled)q.push(['originRegion','Pôvodný región',regionOptions(d)]);
  q.push(['ability','Schopnosť',[...d.abilities.official,...d.abilities.custom]],['depth','Počet evolúcií',d.evolutions.count]);
  if(a.depth>0){
    q.push(['structure','Evolučná štruktúra',d.evolutions.structure]);
    if(a.structure==='Multiple Split')q.push(['branches','Počet vetiev',d.evolutions.multipleBranches]);
  }
  q.push(['formCount','Počet špeciálnych foriem',d.forms.count]);
  for(let i=0;i<(a.formCount||0);i++){
    const taken=Array.from({length:i},(_,j)=>a['form'+j]);
    q.push(['form'+i,'Špeciálna forma '+(i+1),d.forms.types.filter(x=>!taken.includes(x.value))]);
    if(a['form'+i]==='Regional Form')q.push(['region'+i,'Región alternatívnej formy',regionOptions(d,s.originRegionEnabled?a.originRegion:undefined)]);
  }
  if(a.rarity!==undefined)q.push(['power','Bojová sila',powerOptions(d,a.rarity)]);
  q.push(['traitStatus','Special Trait',yesNo(s.traitPercent,'Yes','None')]);
  if(a.traitStatus==='Yes')q.push(['trait','Doplnková vlastnosť',d.traits]);
  q.push(['shiny','Shiny',yesNo(s.shinyPercent,'Shiny','Normal')]);
  return q;
}
export const nextStep=(d,a)=>queue(d,a).find(([key])=>a[key]===undefined);
export function finalize(d,draft,rng=Math.random){
  const a=draft.answers;
  if(nextStep(d,a))throw Error('Nedokončený Pokémon');
  const tier=d.settings.power.find(x=>x.value===a.power);
  const bst=int(tier.min,tier.max,rng);
  const nodes=familyPlan(a.depth,a.structure||'Linear',a.structure==='Multiple Split'?a.branches:a.structure==='Split'?2:1,d,rng);
  const forms=Array.from({length:a.formCount},(_,i)=>({
    type:a['form'+i],target:nodes[int(0,nodes.length-1,rng)].id,region:a['region'+i]||null,
    variants:a['form'+i]==='Double Paradox'?['Ancient','Future']:[],
    bstBonus:d.forms.types.find(x=>x.value===a['form'+i]).bstBonus
  }));
  return {id:draft.id,name:draft.name,created:draft.created,rulesVersion:d.settings.rulesVersion,answers:{...a},bst,stats:stats(bst,d,rng),nodes,forms,convergentOf:null};
}
