import {pick,queue,nextStep,finalize,normalizeName,rulesForVersion} from './engine.mjs?v=042';
import {createSfx,effectForOutcome} from './sfx.mjs?v=042';
const $=id=>document.getElementById(id);
const files=['types','rarities','classes','abilities','forms','evolutions','triggers','traits','regions','settings'];
const key='pokemon-forge-v04'; // Compatibility with the deployed v0.4 is intentional.
const colors=['#b4494a','#3686bd','#48865e','#8152a5','#b18431','#596d94','#a54c81'];
let d,state,raw,busy=false,muted=false,step,sfx,storageFailed=false,renameTarget=null;
const canvas=$('wheel'),ctx=canvas.getContext('2d');
const clone=x=>JSON.parse(JSON.stringify(x));
function error(message){$('globalError').textContent=message;$('globalError').hidden=!message}
function commit(next){
  try{
    if(storageFailed)throw Error('Storage unavailable');
    if(localStorage.getItem(key)!==raw)throw Error('Conflict');
    const data=JSON.stringify(next);
    localStorage.setItem(key,data);
    raw=data;state=next;error('');return true;
  }catch(e){
    error(e.message==='Conflict'?'Zbierka sa zmenila v inom okne. Obnov stránku pred pokračovaním.':'Údaje sa nepodarilo uložiť. Pôvodný stav zostal zachovaný.');
    return false;
  }
}
function rules(record){return rulesForVersion(d,record.rulesVersion||'1.0')}
function element(tag,text,className){
  const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);if(className)el.className=className;return el;
}
function row(parent,label,value){
  const r=element('div',undefined,'prop');r.append(element('span',label),element('b',value));parent.append(r);
}
function draw(options){
  const a=options.filter(x=>x.weight>0),total=a.reduce((s,x)=>s+x.weight,0);
  let angle=-Math.PI/2;ctx.clearRect(0,0,640,640);
  const frag=document.createDocumentFragment();
  a.forEach((o,i)=>{
    const arc=o.weight/total*2*Math.PI;
    ctx.beginPath();ctx.moveTo(320,320);ctx.arc(320,320,320,angle,angle+arc);ctx.closePath();
    ctx.fillStyle=o.value==='God'?'#d9aa36':o.color||colors[i%colors.length];ctx.fill();
    ctx.strokeStyle='#ffffff60';ctx.stroke();
    if(arc>.08){
      ctx.save();ctx.translate(320,320);ctx.rotate(angle+arc/2);ctx.textAlign='right';ctx.textBaseline='middle';
      ctx.fillStyle='white';ctx.font='bold '+(a.length>20?17:23)+'px system-ui';ctx.fillText(String(o.value),303,0,244);ctx.restore();
    }
    angle+=arc;
    frag.append(element('span',o.value+' · '+(o.weight/total*100).toFixed(2)+' %'));
  });
  $('legend').replaceChildren(frag);
}
function describe(parent,p,answers){
  queue(rules(p),answers).forEach(([k,label])=>{if(answers[k]!==undefined)row(parent,label,answers[k])});
  if(!rules(p).settings.originRegionEnabled)row(parent,'Pôvodný región','Neurčený (pravidlá v1.0)');
}
function renderFamily(parent,p){
  parent.replaceChildren();
  parent.append(element('h2','Evolučná rodina'));
  parent.append(element('p','Toto je plán rodiny. Mená a vlastnosti evolúcií a foriem bude možné vytvárať v Evolution Lab (v0.5).','muted'));
  const tally=element('div',undefined,'family-stat');
  for(const [count,label] of [[p.nodes.length,'Bežné vývojové formy'],[p.forms.length,'Druhy špeciálnych foriem']]){
    const cell=element('div');cell.append(element('b',count),element('span',label));tally.append(cell);
  }
  parent.append(tally);
  const labels=new Map(p.nodes.map(n=>[n.id,n.id==='base'?p.name:'Stage '+(n.stage+1)+' · '+n.id.toUpperCase()]));
  function tree(parentId,ul){
    for(const n of p.nodes.filter(item=>item.parent===parentId)){
      const li=element('li'),node=element('div',undefined,'family-node');
      node.append(element('strong',labels.get(n.id)),element('small',n.id==='base'?'Základná forma · vytvorená':'Naplánované · '+n.trigger));
      li.append(node);
      if(p.nodes.some(child=>child.parent===n.id)){const children=element('ul');tree(n.id,children);li.append(children)}
      ul.append(li);
    }
  }
  const ul=element('ul',undefined,'family-tree');tree(null,ul);parent.append(ul);
  parent.append(element('h3','Špeciálne formy','family-heading'));
  if(!p.forms.length){parent.append(element('p','None','muted'));return}
  const list=element('ul',undefined,'form-list');
  for(const f of p.forms){
    const li=element('li');
    li.append(element('strong',f.type),element('div','Patrí k: '+(labels.get(f.target)||f.target)));
    if(f.region)li.append(element('div','Región: '+f.region));
    if(f.variants.length)li.append(element('div',f.variants.join(' + ')));
    list.append(li);
  }
  parent.append(list);
}
function render(){
  const draft=state.draft;
  $('count').textContent=state.collection.length;
  $('start').hidden=!!draft;$('game').hidden=!draft;
  $('familyPreview').hidden=true;$('familyPreview').replaceChildren();
  $('cancelArea').hidden=!draft;$('cancel').disabled=busy;
  $('renameDraftEarly').hidden=!draft;$('renameDraftEarly').disabled=busy;
  $('cardName').textContent=draft?.name||'Neznámy Pokémon';
  $('properties').replaceChildren();$('final').hidden=true;
  const god=draft?.answers.rarity==='God';
  $('profile').classList.toggle('god',god);
  $('symbol').textContent=god?'✦':draft?.answers.shiny==='Shiny'?'✦':draft?.answers.primaryType?'◆':'?';
  $('error').textContent='';step=undefined;
  if(!draft)return;
  const a=draft.answers,rd=rules(draft);
  describe($('properties'),draft,a);
  step=nextStep(rd,a);
  $('progress').textContent='Odhalené vlastnosti: '+Object.keys(a).length+' · Pravidlá '+rd.settings.rulesVersion;
  if(!step){
    if(!draft.completed){
      const next=clone(state);next.draft.completed=finalize(rd,draft);
      if(!commit(next)){ $('game').hidden=true;return }
    }
    const p=state.draft.completed;
    $('game').hidden=true;$('final').hidden=false;
    $('cancelArea').hidden=true;$('renameDraftEarly').hidden=true;
    row($('properties'),'BST',p.bst);
    for(const [k,v] of Object.entries(p.stats))row($('properties'),k,v);
    row($('properties'),'Plánované vývojové formy',p.nodes.length);
    $('familyPreview').hidden=false;renderFamily($('familyPreview'),p);return;
  }
  $('step').textContent=step[1];
  canvas.style.transition='none';canvas.style.transform='rotate(0deg)';void canvas.offsetWidth;
  canvas.style.transition='transform '+rd.settings.spinMs+'ms cubic-bezier(.12,.65,.14,1)';
  draw(step[2]);
  $('result').textContent=draft.last!==undefined?'Posledný výsledok: '+draft.last:'Koleso rozhodne o vlastnosti.';
  $('spin').disabled=busy;
}
function nameError(name,except){
  if(!name||name.length>40)return 'Zadaj meno s dĺžkou 1 až 40 znakov.';
  const normalized=normalizeName(name);
  if(state.collection.some(p=>p.id!==except&&normalizeName(p.name)===normalized)||
    (state.draft&&state.draft.id!==except&&normalizeName(state.draft.name)===normalized))return 'Toto meno už existuje. Zadaj unikátne meno.';
  return '';
}
function start(){
  if(state.draft||busy)return;
  const n=$('name').value.trim(),problem=nameError(n,null);
  if(problem){$('error').textContent=problem;return}
  const next=clone(state);
  next.draft={id:crypto.randomUUID?.()||String(Date.now()),name:n,created:new Date().toISOString(),rulesVersion:d.settings.rulesVersion,answers:{}};
  if(commit(next))render();
}
function editName(id,isDraft){
  if(busy)return;
  const p=isDraft?state.draft:state.collection.find(x=>x.id===id);
  if(!p||p.id!==id)return;
  renameTarget={id,isDraft};
  $('renameName').value=p.name;$('renameError').textContent='';
  $('renameDialog').showModal();$('renameName').focus();$('renameName').select();
}
function closeRename(){
  renameTarget=null;$('renameDialog').close();
}
function applyRename(event){
  event.preventDefault();
  if(!renameTarget||busy)return;
  const {id,isDraft}=renameTarget,name=$('renameName').value.trim();
  const problem=nameError(name,id);
  if(problem){$('renameError').textContent=problem;return}
  const next=clone(state);
  const target=isDraft?next.draft:next.collection.find(x=>x.id===id);
  if(!target||target.id!==id){$('renameError').textContent='Pokémon už nie je dostupný.';return}
  if(target.name===name){closeRename();return}
  target.name=name;
  if(isDraft&&target.completed)target.completed.name=name;
  if(!commit(next)){$('renameError').textContent='Meno sa nepodarilo uložiť. Obnov stránku a skús znovu.';return}
  closeRename();sfx.play('rename');render();
  if(!isDraft)showDex(id);
}
function spin(){
  if(busy||!step||!state.draft)return;
  const [k,label,options]=step,selected=pick(options),rd=rules(state.draft);
  const a=options.filter(x=>x.weight>0),total=a.reduce((s,x)=>s+x.weight,0);
  let before=0;
  for(const x of a){if(x.value===selected){before+=x.weight/2;break}before+=x.weight}
  const next=clone(state);
  next.draft.answers[k]=selected;next.draft.last=selected;
  if(!commit(next))return;
  busy=true;$('spin').disabled=true;$('cancel').disabled=true;$('renameDraftEarly').disabled=true;
  canvas.style.transform='rotate('+(1800+(360-before/total*360)%360)+'deg)';
  $('result').textContent='Koleso sa točí…';sfx.playSpin(rd.settings.spinMs);
  setTimeout(()=>{
    busy=false;render();if(!$('dex').hidden)showDex();
    const duration=sfx.play(effectForOutcome(k,selected));
    if(state.draft?.completed)sfx.play('complete',duration+.06);
  },rd.settings.spinMs+50);
}
function save(){
  if(busy||!state.draft?.completed)return;
  const next=clone(state);
  next.collection.push(next.draft.completed);next.draft=null;
  if(commit(next)){sfx.play('save');$('name').value='';render();showDex()}
}
function discardDraft(){
  if(busy||!state.draft)return;
  const action=state.draft.completed?'Zahodiť hotového Pokémona ':'Zrušiť tvorbu ';
  if(!confirm(action+state.draft.name+'? Celý tento objav a jeho výsledky sa nenávratne zahodia. Uložená zbierka zostane.'))return;
  const next=clone(state);next.draft=null;
  if(commit(next)){sfx.play('discard');$('name').value='';tabs(false);render();$('name').focus()}
}
function removeFamily(id){
  if(busy)return;
  const p=state.collection.find(x=>x.id===id);if(!p)return;
  if(!confirm('Vymazať '+p.name+' a celú jeho evolučnú rodinu vrátane foriem? Túto akciu nemožno vrátiť.'))return;
  const next=clone(state);next.collection=next.collection.filter(x=>x.id!==id);
  if(commit(next)){render();showDex()}
}
function reset(){
  if(busy||!state.collection.length)return;
  if(!confirm('Vymazať všetkých '+state.collection.length+' uložených Pokémonov a ich rodiny? Túto akciu nemožno vrátiť. Rozpracovaný Pokémon sa nezmení.'))return;
  const next=clone(state);next.collection=[];
  if(commit(next)){render();showDex()}
}
function backup(){
  const json=JSON.stringify({format:'pokemon-forge-backup',version:1,created:new Date().toISOString(),state},null,2);
  const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const link=element('a');link.href=url;link.download='pokemon-forge-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function tabs(dex){
  $('create').hidden=dex;$('dex').hidden=!dex;
  $('createTab').removeAttribute('aria-current');$('dexTab').removeAttribute('aria-current');
  $(dex?'dexTab':'createTab').setAttribute('aria-current','page');
}
function showDex(openId){
  tabs(true);const el=$('entries');el.replaceChildren();$('reset').disabled=busy||!state.collection.length;
  if(!state.collection.length){el.textContent='Zbierka je zatiaľ prázdna.';return}
  for(const p of state.collection){
    const card=element('article',undefined,'entry'+(p.answers.rarity==='God'?' god':''));
    const heading=element('div',undefined,'entry-heading'),identity=element('div',undefined,'entry-identity');
    const name=element('h3',p.name);
    identity.append(name,element('p',p.answers.rarity+' · '+p.answers.primaryType+' · '+p.bst+' BST','muted'));
    heading.append(identity);
    const actions=element('div',undefined,'entry-actions');
    const rename=element('button','Zmeniť meno','secondary');rename.disabled=busy;rename.onclick=()=>editName(p.id,false);
    const remove=element('button','Vymazať Pokémona a rodinu','danger');remove.disabled=busy;remove.onclick=()=>removeFamily(p.id);
    actions.append(rename,remove);heading.append(actions);card.append(heading);
    const details=element('details',undefined,'entry-details');details.open=p.id===openId;
    details.append(element('summary','Zobraziť vlastnosti a evolučnú rodinu'));
    describe(details,p,p.answers);
    row(details,'Game Rules',p.rulesVersion||'1.0');
    for(const [k,v] of Object.entries(p.stats))row(details,k,v);
    const plan=element('div');renderFamily(plan,p);details.append(plan);
    if(p.answers.class==='Convergent'){
      const label=element('label','Podobný druh:');const input=element('input');
      input.value=p.convergentOf||'';input.onchange=()=>{
        const next=clone(state);const entry=next.collection.find(x=>x.id===p.id);
        if(entry){entry.convergentOf=input.value.trim();if(!commit(next))input.value=p.convergentOf||''}
      };label.append(input);details.append(label);
    }
    card.append(details);el.append(card);
  }
}
async function boot(){
  try{
    d=Object.fromEntries(await Promise.all(files.map(async n=>{
      const r=await fetch('data/'+n+'.json?v=042');if(!r.ok)throw Error(n);return [n,await r.json()];
    })));
    sfx=createSfx({enabled:d.settings.sound});
    raw=localStorage.getItem(key);state=raw===null?{draft:null,collection:[]}:JSON.parse(raw);
    if(!state||!Array.isArray(state.collection)||!Object.hasOwn(state,'draft'))throw Error('Neplatné lokálne údaje');
    // No implicit migration or write: old entries and old unfinished drafts retain their rules.
    $('begin').onclick=start;$('name').onkeydown=e=>{if(e.key==='Enter')start()};
    $('mute').onclick=()=>{muted=!muted;sfx.setMuted(muted||!d.settings.sound);$('mute').textContent=muted?'🔇':'🔊';$('mute').setAttribute('aria-pressed',String(muted));$('mute').setAttribute('aria-label',muted?'Zapnúť zvuk':'Vypnúť zvuk')};
    $('spin').onclick=spin;$('save').onclick=save;$('cancel').onclick=discardDraft;$('discard').onclick=discardDraft;
    const renameDraft=()=>{if(state.draft)editName(state.draft.id,true)};
    $('renameDraftEarly').onclick=renameDraft;$('renameDraft').onclick=renameDraft;
    $('renameForm').onsubmit=applyRename;$('renameCancel').onclick=closeRename;
    $('renameDialog').addEventListener('close',()=>{renameTarget=null});
    $('reset').onclick=reset;$('backup').onclick=backup;
    $('createTab').onclick=()=>tabs(false);$('dexTab').onclick=showDex;
    window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==raw)error('Zbierka sa zmenila v inom okne. Obnov stránku pred pokračovaním.')});
    render();
  }catch(e){
    storageFailed=true;error('Aplikáciu sa nepodarilo inicializovať. Pôvodné uložené údaje neboli prepísané. Obnov stránku alebo kontaktuj správcu.');
    $('begin').disabled=true;
    console.error(e);
  }
}
boot();
