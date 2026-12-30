import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pick,queue,nextStep,finalize,familyPlan,powerOptions,secondaryOptions,regionOptions,rulesForVersion,validateAncestors} from '../engine.mjs';
const d=Object.fromEntries(['types','rarities','classes','abilities','forms','evolutions','triggers','traits','regions','settings','legacy','ancestors'].map(n=>[n,JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)))]));
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
const total=a=>a.reduce((s,x)=>s+x.weight,0);
function fill(rd,draft,rng=Math.random){let s;while(s=nextStep(rd,draft.answers))draft.answers[s[0]]=pick(s[2],rng);return finalize(rd,draft,rng)}
test('approved distributions and rarity values',()=>{
  for(const a of [d.rarities,d.classes,d.evolutions.count,d.evolutions.structure,d.evolutions.multipleBranches,d.forms.count,d.forms.types,d.triggers,d.settings.power])assert.equal(total(a),100);
  assert.deepEqual(d.rarities.map(x=>[x.value,x.weight]),[['Common',25],['Uncommon',20],['Rare',25],['Epic',18],['Legendary',8],['Mythical',4]]);
  assert.equal(d.types.length,22);assert(d.types.every(t=>t.weight===1));
});
test('all 22 secondary wheels exclude primary and normalize 85%; None stays 15%',()=>{
  for(const p of d.types){
    const a=secondaryOptions(d,p.value);assert.equal(a.length,22);assert(!a.some(x=>x.value===p.value));
    assert.equal(a[0].weight,15);near(total(a),100);
    const pool=d.types.filter(x=>x.value!==p.value),denom=pool.reduce((a,x)=>a+x.secondaryWeight,0);
    for(const t of pool)near(a.find(x=>x.value===t.value).weight,85*t.secondaryWeight/denom);
  }
  assert.equal(d.types.find(t=>t.value==='Fire').secondaryWeight,6);
  assert.equal(d.types.find(t=>t.value==='Ice').secondaryWeight,5);
  assert.equal(d.types.find(t=>t.value==='Dragon').secondaryWeight,4);
  assert.equal(d.types.find(t=>t.value==='Cosmic').secondaryWeight,2.5);
});
test('God probability and higher power bias',()=>{
  const strong=r=>{const a=powerOptions(d,r);return(a[3].weight+a[4].weight)/total(a)};
  for(let i=1;i<d.rarities.length;i++)assert(strong(d.rarities[i].value)>strong(d.rarities[i-1].value));
  assert.equal(pick(d.rarities,()=>.9999),'Mythical');
  for(const r of d.rarities)assert.equal(nextStep(d,{rarity:r.value})[2].some(x=>x.value==='God'),r.value==='Mythical');
});
test('origin is mandatory in v1.1 and regional form excludes origin',()=>{
  const a={primaryType:'Fire',secondaryType:'None',rarity:'Common',class:'Regular',originRegion:'Unova',ability:'Blaze',depth:0,formCount:2,form0:'Mega Evolution',form1:'Regional Form'};
  const q=queue(d,a);assert(q.some(x=>x[0]==='originRegion'));assert(!q.some(x=>x[0]==='region0'));
  assert.equal(q.find(x=>x[0]==='region1')[2].length,9);assert(!regionOptions(d,'Unova').some(x=>x.value==='Unova'));
  assert(!q.find(x=>x[0]==='form1')[2].some(x=>x.value==='Mega Evolution'));
  assert(!q.some(x=>x[0]==='structure'));
});
test('legacy drafts keep v1.0 probabilities and no origin; data unchanged',()=>{
  const old=rulesForVersion(d,'1.0');assert.equal(old.settings.rulesVersion,'1.0');assert.equal(old.settings.secondaryNonePercent,35);
  assert.deepEqual(old.rarities.map(x=>x.weight),[40,28,17,9,5,1]);assert.equal(secondaryOptions(old,'Fire')[0].weight,35);
  assert(!queue(old,{primaryType:'Fire'}).some(x=>x[0]==='originRegion'));
  const draft={id:'legacy',name:'Iwamax',answers:{primaryType:'Rock',secondaryType:'None',rarity:'Common'}};
  const p=fill(old,draft,()=>0);assert.equal(p.rulesVersion,'1.0');assert.equal(p.answers.primaryType,'Rock');assert(!('originRegion'in p.answers));assert.equal(d.settings.secondaryNonePercent,15);
});
test('tree depth, split and triggers',()=>{
  const n=familyPlan(3,'Multiple Split',4,d,()=>0);
  assert.equal(n.length,13);assert.equal(Math.max(...n.map(x=>x.stage)),3);
  assert(n.slice(1).every(x=>x.trigger&&n.some(y=>y.id===x.parent)));assert.equal(familyPlan(0,'Linear',1,d).length,1);
});
test('2000 random families, including both rules versions',()=>{
  for(let i=0;i<2000;i++){
    const rd=i<1000?d:rulesForVersion(d,'1.0');
    const p=fill(rd,{id:String(i),name:'Test',answers:{}});
    assert.notEqual(p.answers.primaryType,p.answers.secondaryType);
    assert.equal(Object.values(p.stats).reduce((a,b)=>a+b,0),p.bst);
    assert.equal(new Set(p.forms.map(f=>f.type)).size,p.forms.length);
    assert(p.forms.every(f=>p.nodes.some(n=>n.id===f.target)));
    assert(p.forms.filter(f=>f.type==='Double Paradox').every(f=>f.variants.length===2));
    assert.equal(Math.max(...p.nodes.map(n=>n.stage)),p.answers.depth);
    if(i<1000){assert(d.regions.official.some(x=>x.value===p.answers.originRegion));assert(p.forms.filter(f=>f.type==='Regional Form').every(f=>f.region!==p.answers.originRegion))}
  }
});

test('missing or empty ancestor catalog is rejected explicitly',()=>{assert.throws(()=>validateAncestors({...d,ancestors:undefined}),/Chýba katalóg/);assert.throws(()=>validateAncestors({...d,ancestors:{...d.ancestors,Galar:[]}}),/Galar/);assert.doesNotThrow(()=>validateAncestors(d));});
