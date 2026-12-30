import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

// Minimal DOM/storage adapter for integration tests without a browser binary.
// Tests actual UI handlers and persistence, not layout, rendering or audio.
class El {
  constructor(tag='div'){this.tag=tag;this.children=[];this.hidden=false;this.disabled=false;this.textContent='';this.value='';this.style={};this.attributes={};this.classes=new Set;this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)}}
  append(...els){this.children.push(...els)}
  replaceChildren(...els){this.children=els}
  setAttribute(n,v){this.attributes[n]=v}
  removeAttribute(n){delete this.attributes[n]}
  getContext(){return new Proxy({},{get:()=>()=>{},set:()=>true})}
  click(){this.onclick?.()}
  remove(){}
  addEventListener(){}
  showModal(){this.open=true}
  close(){this.open=false}
  focus(){}
  select(){}
}
const allText=e=>[e.textContent,...e.children.flatMap(x=>allText(x))].join(' ');
const locate=(e,p)=>p(e)?e:e.children.map(c=>locate(c,p)).find(Boolean);
const old={id:'legacy',name:'Iwamax',rulesVersion:'1.0',answers:{primaryType:'Rock',secondaryType:'None',rarity:'Common',class:'Fossil',ability:'Aerilate',depth:0,formCount:1,form0:'Regional Form',region0:'Unova',power:'Average',traitStatus:'None',shiny:'Normal'},bst:300,stats:{HP:50,Attack:50,Defense:50,'Sp. Attack':50,'Sp. Defense':50,Speed:50},nodes:[{id:'base',parent:null,stage:0}],forms:[{type:'Regional Form',target:'base',region:'Unova',variants:[],bstBonus:0}]};
test('app integration: legacy preservation, rename before/after, discard, save, confirmation, reset and conflicts',async()=>{
  const els=new Map,el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
  const storage=new Map([['pokemon-forge-v04',JSON.stringify({draft:null,collection:[old]})]]);
  const key='pokemon-forge-v04';let confirmResult=false;const timers=[];
  globalThis.document={getElementById:el,createElement:t=>new El(t),createDocumentFragment:()=>new El,body:new El};
  globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
  globalThis.window={addEventListener:()=>{}};
  globalThis.confirm=()=>confirmResult;
  const fetchOrig=globalThis.fetch,randomOrig=Math.random,timeoutOrig=globalThis.setTimeout;
  globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await fs.readFile(new URL('../'+url.split('?')[0],import.meta.url)))});
  Math.random=()=>.999;
  globalThis.setTimeout=(fn)=>{timers.push(fn);return timers.length};
  const get=()=>JSON.parse(storage.get(key));
  try{
    await import('../app.mjs?test=1');
    // boot() is intentionally asynchronous
    for(let i=0;i<100&&!el('begin').onclick;i++)await new Promise(r=>timeoutOrig(r,5));
    assert(el('begin').onclick,'app failed to boot');
    assert.equal(el('count').textContent,1);
    el('dexTab').click();assert(allText(el('entries')).includes('Neurčený (pravidlá v1.0)'));
    el('createTab').click();el('name').value='Iwamax';el('begin').click();assert(allText(el('error')).includes('unikátne'));
    el('name').value='Chronox';el('begin').click();
    assert.equal(get().draft.rulesVersion,'1.3');
    let spins=0;
    while(!el('game').hidden){
      el('spin').click();assert(get().draft.answers.rarity);assert(timers.length>0);timers.shift()();assert(++spins<30);
    }
    assert.equal(get().draft.completed.answers.rarity,'Mythical');
    assert.equal(get().draft.completed.answers.class,'God');
    assert.equal(get().draft.completed.nodes.length,7);
    assert.equal(get().draft.completed.answers.originRegion,'Hisui');
    assert(get().draft.completed.forms.filter(f=>f.type==='Regional Form').every(f=>f.region!=='Hisui'));
    assert(!el('familyPreview').hidden);assert(allText(el('familyPreview')).includes('Evolučná rodina'));
    const completeBefore=get().draft.completed;
    el('renameDraft').click();assert(el('renameDialog').open);
    el('renameName').value='  iwAMax  ';el('renameForm').onsubmit({preventDefault(){}});
    assert(allText(el('renameError')).includes('unikátne'));assert.equal(get().draft.name,'Chronox');
    el('renameName').value='Chronox Prime';el('renameForm').onsubmit({preventDefault(){}});
    assert(!el('renameDialog').open);assert.equal(get().draft.name,'Chronox Prime');
    assert.deepEqual(get().draft.completed,{...completeBefore,name:'Chronox Prime'});
    el('save').click();assert.deepEqual(get().collection[0],old);assert.equal(get().collection.length,2);
    const savedBefore=get().collection[1];
    let rename=locate(el('entries').children[1],e=>e.textContent==='Zmeniť meno');
    rename.click();el('renameName').value='';el('renameForm').onsubmit({preventDefault(){}});
    assert(allText(el('renameError')).includes('1 až 40'));
    el('renameName').value='Eonix';el('renameForm').onsubmit({preventDefault(){}});
    assert.deepEqual(get().collection[1],{...savedBefore,name:'Eonix'});
    const second=el('entries').children[1];const del=locate(second,e=>e.textContent==='Vymazať Pokémona a rodinu');
    assert(del);del.click();assert.equal(get().collection.length,2);
    confirmResult=true;del.click();assert.equal(get().collection.length,1);assert.deepEqual(get().collection[0],old);
    el('createTab').click();el('name').value='Discarded';el('begin').click();
    let rounds=0;while(!el('game').hidden){el('spin').click();timers.shift()();assert(++rounds<30)}
    assert(get().draft.completed);confirmResult=false;el('discard').click();assert(get().draft.completed);
    confirmResult=true;el('discard').click();assert.equal(get().draft,null);assert.equal(get().collection.length,1);assert(!el('start').hidden);
    el('name').value='Draft';el('begin').click();el('renameDraftEarly').click();el('renameName').value='Renamed Draft';el('renameForm').onsubmit({preventDefault(){}});
    assert.equal(get().draft.name,'Renamed Draft');
    confirmResult=false;el('cancel').click();assert(get().draft);
    confirmResult=true;el('cancel').click();assert.equal(get().draft,null);
    el('name').value='KeepDraft';el('begin').click();el('dexTab').click();el('reset').click();assert.equal(get().collection.length,0);assert.equal(get().draft.name,'KeepDraft');
    // Another tab updates data: do not overwrite that newer snapshot.
    const external={draft:null,collection:[old]};storage.set(key,JSON.stringify(external));
    el('cancel').click();assert.deepEqual(get(),external);assert(allText(el('globalError')).includes('inom okne'));
  }finally{globalThis.fetch=fetchOrig;Math.random=randomOrig;globalThis.setTimeout=timeoutOrig}
});
