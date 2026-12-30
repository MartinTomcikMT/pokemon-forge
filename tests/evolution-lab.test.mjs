import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateEvolution,rulesForVersion} from '../engine.mjs';
const d=Object.fromEntries(['types','rarities','classes','abilities','forms','evolutions','triggers','traits','regions','settings','legacy','ancestors'].map(n=>[n,JSON.parse(readFileSync(new URL('../data/'+n+'.json',import.meta.url)))]));
const p={bst:300,answers:{primaryType:'Fire',rarity:'Rare',class:'Starter',shiny:'Shiny',trait:'X'},nodes:[{id:'base',parent:null},{id:'n1',parent:'base'},{id:'n2',parent:'n1'}]};
test('parent required',()=>assert.throws(()=>generateEvolution(d,p,'n2','Child')));
test('inheritance and stats',()=>{const c=generateEvolution(d,p,'n1','Child');assert.equal(c.answers.primaryType,'Fire');assert.equal(c.answers.shiny,'Shiny');assert.notEqual(c.answers.secondaryType,'Fire');assert.ok(c.bst>=360&&c.bst<=400);assert.equal(Object.values(c.stats).reduce((a,b)=>a+b),c.bst);assert.equal(p.nodes[1].generated,undefined)});
test('second stage and no reroll',()=>{const q=structuredClone(p);q.nodes[1].generated=generateEvolution(d,q,'n1','First');const c=generateEvolution(d,q,'n2','Second');assert.ok(c.bst>=q.nodes[1].generated.bst+60);assert.throws(()=>generateEvolution(d,q,'n1','Again'))});
