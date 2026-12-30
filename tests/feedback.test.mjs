import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolveFixedSteps,nextStep,generateEvolution} from '../engine.mjs';
const d=Object.fromEntries(fs.readdirSync(new URL('../data/',import.meta.url)).filter(n=>n.endsWith('.json')).map(n=>[n.slice(0,-5),JSON.parse(fs.readFileSync(new URL('../data/'+n,import.meta.url)))]));
const p={bst:300,answers:{primaryType:'Fire',secondaryType:'Dark',ability:d.abilities.official[0].value},nodes:[{id:'base',parent:null},{id:'n1',parent:'base'},{id:'n2',parent:'n1'}]};
test('Fossil automatically gets Rock, without mutating draft input',()=>{const a={rarity:'Common',class:'Fossil'};const r=resolveFixedSteps(d,a);assert.equal(r.answers.primaryType,'Rock');assert.equal(nextStep(d,r.answers)[0],'secondaryType');assert.equal(a.primaryType,undefined);});
test('linear evolution inherits both types and ability at 50 percent boundary',()=>{for(const r of [.49,.5,.99]){const c=generateEvolution(d,p,'n1','Child',()=>r);assert.equal(c.answers.primaryType,'Fire');assert.equal(c.answers.secondaryType,'Dark');assert.equal(c.answers.ability===p.answers.ability,r>=.5);}});
test('split and multiple split reroll secondary only at branching edge',()=>{for(const count of [2,3,4]){const q=structuredClone(p);for(let i=1;i<count;i++)q.nodes.push({id:'b'+i,parent:'base'});const c=generateEvolution(d,q,'n1','Child',()=>0);assert.equal(c.answers.primaryType,'Fire');assert.equal(c.answers.secondaryType,'None');q.nodes[1].generated=c;const next=generateEvolution(d,q,'n2','Next',()=>.9);assert.equal(next.answers.secondaryType,'None');assert.equal(next.answers.ability,c.answers.ability);}});
