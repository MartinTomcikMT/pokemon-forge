import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {queue,validateAncestors} from '../engine.mjs';
const d=Object.fromEntries(['types','rarities','classes','abilities','forms','evolutions','triggers','traits','regions','settings','legacy','ancestors'].map(n=>[n,JSON.parse(readFileSync(new URL('../data/'+n+'.json',import.meta.url)))]));
const counts={Kanto:151,Johto:100,Hoenn:135,Sinnoh:107,Unova:156,Kalos:72,Alola:88,Galar:89,Hisui:7,Paldea:120};
test('complete species catalog: 1025 unique names and regional counts',()=>{validateAncestors(d);for(const [r,n] of Object.entries(counts))assert.equal(d.ancestors[r].length,n);assert.equal(new Set(Object.values(d.ancestors).flat()).size,1025);});
test('Paradox wheel includes every regional species with equal weight',()=>{for(const r of Object.keys(counts)){const options=queue(d,{rarity:'Rare',class:'Paradox',primaryType:'Fire',ancestorRegion:r}).find(x=>x[0]==='ancestorPokemon')[2];assert.deepEqual(options.map(x=>x.value),d.ancestors[r]);assert(options.every(x=>x.weight===1));}});
