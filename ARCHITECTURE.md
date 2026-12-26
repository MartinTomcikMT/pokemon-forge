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
