import {test} from 'node:test';import assert from 'node:assert/strict';import {generateSpecialForm} from '../engine.mjs';import {readFileSync} from 'node:fs';
const d={settings:JSON.parse(readFileSync(new URL('../data/settings.json',import.meta.url)))};
const p={bst:300,answers:{primaryType:'Fire',originRegion:'Kanto'},stats:{HP:50,Attack:50,Defense:50,'Sp. Attack':50,'Sp. Defense':50,Speed:50},nodes:[{id:'base'},{id:'n1'}],forms:[{target:'base',variants:[],bstBonus:0,region:'Johto'},{target:'n1',variants:[],bstBonus:0},{target:'base',variants:['Ancient','Future'],bstBonus:40}]};
test('regional form preserves stats and changes region',()=>{const [f]=generateSpecialForm(d,p,0);assert.equal(f.answers.originRegion,'Johto');assert.deepEqual(f.stats,p.stats);assert.equal(p.answers.originRegion,'Kanto')});
test('form requires generated target',()=>assert.throws(()=>generateSpecialForm(d,p,1)));
test('double paradox generates both variants',()=>{const f=generateSpecialForm(d,p,2);assert.deepEqual(f.map(x=>x.variant),['Ancient','Future']);for(const x of f){assert.equal(x.bst,340);assert.equal(Object.values(x.stats).reduce((a,b)=>a+b),340)}});
