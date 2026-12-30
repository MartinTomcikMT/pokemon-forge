import {normalizeName} from './engine.mjs?v=055';
// Import saved families only; never replace the active draft or existing families.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
const statKeys=['HP','Attack','Defense','Sp. Attack','Sp. Defense','Speed'];
function profile(p){return obj(p)&&str(p.name)&&p.name.length<=40&&obj(p.answers)&&['primaryType','secondaryType','rarity','class','ability'].every(k=>str(p.answers[k]))&&Number.isSafeInteger(p.bst)&&p.bst>0&&obj(p.stats)&&statKeys.every(k=>Number.isSafeInteger(p.stats[k])&&p.stats[k]>0)&&statKeys.reduce((s,k)=>s+p.stats[k],0)===p.bst;}
export function mergeBackup(current,backup,validate=()=>{}){
 if(!obj(backup)||backup.format!=='pokemon-forge-backup'||backup.version!==1||!obj(backup.state)||!Array.isArray(backup.state.collection))throw Error('Neplatný formát zálohy.');
 const ids=new Set(),names=new Set(),norm=normalizeName;
 const existingIds=new Set(current.collection.map(p=>p.id));
 for(const p of current.collection){names.add(norm(p.name));for(const n of p.nodes)if(n.generated)names.add(norm(n.generated.name));}
 if(current.draft?.name)names.add(norm(current.draft.name));
 const added=[];let skipped=0;
 for(const p of backup.state.collection){
  if(!profile(p)||!str(p.id)||ids.has(p.id)||!['1.0','1.1','1.3'].includes(p.rulesVersion||'1.0')||!Array.isArray(p.nodes)||!Array.isArray(p.forms)||p.nodes.length>100)throw Error('Neplatný Pokémon v zálohe.');
  ids.add(p.id);const nodes=new Map(p.nodes.map(n=>[n?.id,n]));
  if(nodes.size!==p.nodes.length||nodes.get('base')?.parent!==null||nodes.get('base')?.stage!==0)throw Error('Neplatná evolučná rodina.');
  for(const n of p.nodes){if(!obj(n)||!str(n.id)||!Number.isInteger(n.stage)||n.stage<0||(n.id!=='base'&&(!nodes.has(n.parent)||nodes.get(n.parent).stage!==n.stage-1||!str(n.trigger)))||(n.generated&&(!profile(n.generated)||n.id==='base'||(n.parent!=='base'&&!nodes.get(n.parent)?.generated))))throw Error('Neplatná evolúcia.');}
  for(const f of p.forms)if(!obj(f)||!str(f.type)||!nodes.has(f.target)||!Array.isArray(f.variants)||!f.variants.every(str)||!Number.isFinite(f.bstBonus)||(f.generated&&(!Array.isArray(f.generated)||f.generated.length!==(f.variants.length||1)||f.generated.some(g=>!profile({...g,name:p.name}))||(f.target!=='base'&&!nodes.get(f.target)?.generated))))throw Error('Neplatná špeciálna forma.');
  validate(p);
  const familyNames=[p.name,...p.nodes.filter(n=>n.generated).map(n=>n.generated.name)].map(norm);
  if(existingIds.has(p.id)||familyNames.some(n=>names.has(n))){skipped++;continue;}
  if(new Set(familyNames).size!==familyNames.length)throw Error('Duplicitné meno v rodine.');
  familyNames.forEach(n=>names.add(n));added.push(p);
 }
 return {state:{...current,collection:[...current.collection,...added]},added:added.length,skipped,draftIgnored:!!backup.state.draft};
}
