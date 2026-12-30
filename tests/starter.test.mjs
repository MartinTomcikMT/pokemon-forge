import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {queue,nextStep,pick,finalize,rulesForVersion} from '../engine.mjs';
const d=Object.fromEntries(fs.readdirSync(new URL('../data/',import.meta.url)).filter(n=>n.endsWith('.json')).map(n=>[n.slice(0,-5),JSON.parse(fs.readFileSync(new URL('../data/'+n,import.meta.url)))]));
function complete(rd,a){let q;while(q=nextStep(rd,a))a[q[0]]=pick(q[2]);return finalize(rd,{answers:a,name:'test'});}
test('Starter always has exactly two linear evolutions, no evolution wheels',()=>{for(let i=0;i<1000;i++){const a={rarity:'Common',class:'Starter'};const p=complete(d,a);assert.deepEqual(p.nodes.map(n=>[n.stage,n.parent]),[[0,null],[1,'base'],[2,'n1']]);assert.equal(p.answers.depth,2);assert.equal(p.answers.structure,'Linear');assert(p.nodes.slice(1).every(n=>n.trigger));assert(!queue(d,a).some(([k])=>['depth','structure','branches'].includes(k)));}});
test('Starter overrides obsolete draft branching without mutating input',()=>{const a={rarity:'Rare',class:'Starter',depth:3,structure:'Multiple Split',branches:4};const p=complete(d,a);assert.equal(p.nodes.length,3);assert.equal(p.answers.structure,'Linear');assert.equal(p.answers.branches,undefined);assert.equal(a.branches,4);});
test('Regular and legacy Starter retain evolution wheels',()=>{for(const [rd,c] of [[d,'Regular'],[rulesForVersion(d,'1.1'),'Starter']])assert(queue(rd,{rarity:'Common',class:c,primaryType:'Fire',depth:2}).some(([k])=>k==='structure'));});
