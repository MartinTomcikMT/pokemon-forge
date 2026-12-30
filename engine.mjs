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
  if(version==='1.1'&&d.legacy)return {...d,...d.legacy};
  if(version==='1.0'&&d.legacy)d={...d,...d.legacy};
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
export function validateAncestors(d){
  for(const {value} of d.regions.official){
    const names=d.ancestors?.[value];
    if(!Array.isArray(names)||!names.length||names.some(n=>typeof n!=='string'||!n.trim()))throw Error('Chýba katalóg predchodcov: '+value);
  }
}
export const fixedStarter=(d,a)=>d.settings.rulesVersion==='1.3'&&a.class==='Starter';
export function queue(d,a){
  const s=d.settings;
  const modern=s.rulesVersion==='1.3';
  const q=[];
  if(modern){
    q.push(['rarity','Rarita',d.rarities]);if(a.rarity===undefined)return q;
    const rank=d.rarities.findIndex(x=>x.value===a.rarity);
    q.push(['class','Kategória',d.classes.filter((x,i)=>rank>=[0,0,0,0,0,2,3,4,5][i])]);if(a.class===undefined)return q;
  }
  const types=modern&&a.class==='Starter'?d.types.filter(x=>['Fire','Water','Grass','Electric'].includes(x.value)).map(x=>({...x,weight:x.value==='Electric'?10:30})):modern&&a.class==='Fossil'?d.types.filter(x=>x.value==='Rock'):d.types;
  q.push(['primaryType','Primárny typ',types]);
  if(a.primaryType===undefined)return q;
  q.push(['secondaryType','Sekundárny typ',secondaryOptions(d,a.primaryType)]);
  if(!modern)q.push(['rarity','Rarita',d.rarities],['class','Kategória',d.classes]);
  if(a.class==='Paradox')q.push(['paradox','Paradox',s.paradox]);
  if(modern&&a.class==='Paradox'){validateAncestors(d);q.push(['ancestorRegion','Región predchodcu',d.regions.official]);if(a.ancestorRegion)q.push(['ancestorPokemon','Pokémon predchodca',d.ancestors[a.ancestorRegion].map(value=>({value,weight:1}))]);}
  if(s.originRegionEnabled)q.push(['originRegion','Pôvodný región',regionOptions(d)]);
  q.push(['ability','Schopnosť',[...d.abilities.official,...d.abilities.custom]]);
  if(!fixedStarter(d,a))q.push(['depth','Počet evolúcií',modern&&a.class==='Paradox'?d.evolutions.paradoxCount:d.evolutions.count]);
  if(!fixedStarter(d,a)&&a.depth>0){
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
// Resolve deterministic wheels without consuming randomness or changing the input.
export function resolveFixedSteps(d,answers){
  const a={...answers};let last;
  for(let step; (step=nextStep(d,a));){
    const options=step[2].filter(x=>x.weight>0);
    if(options.length!==1)break;
    a[step[0]]=last=options[0].value;
  }
  return {answers:a,last};
}
export function finalize(d,draft,rng=Math.random){
  const a={...draft.answers};
  if(fixedStarter(d,a)){a.depth=2;a.structure='Linear';delete a.branches;}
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

// Evolution Lab: generate a child only after its parent exists.
export function generateEvolution(d,p,nodeId,name,rng=Math.random){
  const n=p.nodes.find(x=>x.id===nodeId);
  if(!n||!n.parent||n.generated)throw Error('Neplatná evolúcia');
  const parent=p.nodes.find(x=>x.id===n.parent);
  const source=parent.id==='base'?p:parent.generated;
  if(!source)throw Error('Najprv vytvor predchádzajúcu evolúciu');
  name=name.trim();if(!name||name.length>40)throw Error('Meno musí mať 1–40 znakov');
  const answers={...source.answers};
  // Only an actual branching edge can reroll the secondary type.
  if(p.nodes.filter(x=>x.parent===n.parent).length>1)
    answers.secondaryType=pick(secondaryOptions(d,answers.primaryType),rng);
  const alternatives=[...d.abilities.official,...d.abilities.custom].filter(x=>x.value!==answers.ability&&x.weight>0);
  if(alternatives.length&&(!answers.ability||rng()<0.5))answers.ability=pick(alternatives,rng);
  const bst=source.bst+int(60,100,rng);
  return {name,answers,bst,stats:stats(bst,d,rng)};
}

// Special forms retain the target profile; only planned bonuses and region change.
export function generateSpecialForm(d,p,index,rng=Math.random){
  const f=p.forms[index];if(!f||f.generated)throw Error('Neplatná alebo už vytvorená forma');
  const target=p.nodes.find(n=>n.id===f.target);
  const source=target?.id==='base'?p:target?.generated;
  if(!source)throw Error('Najprv vytvor cieľovú evolúciu');
  const make=variant=>{const answers={...source.answers};if(f.region)answers.originRegion=f.region;if(variant)answers.paradox=variant;
    const bst=source.bst+f.bstBonus;
    return {answers,bst,stats:f.bstBonus===0?{...source.stats}:stats(bst,d,rng),variant};};
  return (f.variants.length?f.variants:[null]).map(make);
}
