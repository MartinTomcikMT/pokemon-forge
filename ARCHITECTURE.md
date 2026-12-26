# Architektúra
Statický HTML/CSS/ES module JavaScript; JSON katalógy cez HTTP. Žiadny framework, backend, účet ani API kľúč. Cieľ GitHub Pages + PWA, IndexedDB pre obrázky a kolekciu. Zatiaľ localStorage na overenie základnej logiky.

- index.html: tvorba a základná zbierka
- style.css: responzívny tmavý dizajn
- app.mjs: UI, vážené canvas kolesá, zvuk, lokálne ukladanie
- engine.mjs: čisté funkcie pick, queue, nextStep, powerOptions, stats, familyPlan, finalize
- data/*.json: 10 katalógov a nastavenia
- tests/engine.test.mjs: Node testy

Draft: id, name, created, answers, last, completed. Pred animáciou uložiť výber; po obnovení načítať ďalšiu vlastnosť. Po dokončení uložiť rodinný plán; uloženie presunie draft do kolekcie. Rodina: answers, bst, stats, nodes (id, parent, stage, trigger), forms (type, target, region, variants, bstBonus). Nasledujúca verzia doplní záznamy vygenerovaných evolúcií a foriem, referencie na obrázky, individuálne staty a históriu; pri migrácii zachovať ID a odpovede.

Finálna IndexedDB: stores settings, families, creatures, forms, images, drafts. Export verzovaný JSON vrátane obrázkov, validácia a kontrola kolízií pred importom. PWA: manifest, ikony, service worker s verziou cache. Editor pravidiel s validáciou váh, verziovanie/snapshot pravidiel pre existujúce rodiny; zmena konfigurácie nesmie spätne prepísať výsledky. Pred nasadením audit prístupnosti a mobilného UI. Lokálne úložisko nie je ochrana pred úmyselným podvádzaním.

## Zmeny v0.4.1 (26.12.2026)
Kľúč localStorage pokemon-forge-v04 zostáva nezmenený. Nové drafty majú rulesVersion 1.1, staré drafty bez verzie sa vyhodnocujú podľa v1.0; rulesForVersion obnovuje starú maticu pravdepodobností. Staré dokončené záznamy sa nemigrujú ani neprepočítavajú. Origin Region je answers.originRegion, región alternatívnej formy answers.regionN / forms[].region. V1.0 nemá pôvodný región a UI ho označí ako neurčený. Pri zápise sa vytvorí nový snapshot; lokálny stav sa aktualizuje až po úspešnom zápise. Odlišný obsah v úložisku (iné okno) vedie k upozorneniu a zastaveniu zápisu, nejde o úplný transakčný zámok medzi oknami. Záloha JSON je len export, bez importu. Rodinný strom používa existujúce nodes a forms; v0.4.1 nevytvára členov a formy samostatne.

## Zmeny v0.4.2 (26.12.2026)
Premenovanie používa transakčný snapshot a existujúci id; draft.completed.name sa synchronizuje, aby sa nemenili vylosované výsledky. Jedinečnosť mena vrátane draftu a uložených rodín. sfx.mjs je izolovaný Web Audio modul, ktorý generuje nehudobné filtrované impulzy a krátke frekvenčné prechody; neobsahuje externe získané vzorky ani hudbu. Mute stlmí spoločný master gain. Žiadne nové dáta ani migrácia localStorage.
