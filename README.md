# Pokémon Forge v0.4.2 Alpha
Neoficiálny fanúšikovský projekt, Game Rules v1.1, 26.12.2026.

- Online: https://martintomcikmt.github.io/pokemon-forge/
- Repository: https://github.com/MartinTomcikMT/pokemon-forge
- Vydanie v0.4.2 je pripravené na nahratie používateľom; online verzia ostáva v0.4.1, kým používateľ neuskutoční commit/push.

## Aktualizácia existujúceho repozitára
Najprv git status; repozitár by mal byť čistý. Rozbaľ ZIP do dočasného priečinka a skopíruj OBSAH vnútorného pokemon-forge do existujúceho ~/projects/pokemon-forge (nikdy nemaž .git). Skontroluj git status a git diff --stat; odstráň prípadné Windows :Zone.Identifier, commit a push. GitHub Pages už je nastavený. Po nasadení Ctrl+F5 a skontroluj pätičku v0.4.2. Použi rovnakú webovú adresu, prehliadač a profil; nevymazávaj dáta stránok, ak chceš zachovať zbierku.

## Lokálne spustenie
V priečinku s index.html: python3 -m http.server 8000 (WSL), py -m http.server 8000 (Windows). Otvor http://localhost:8000. Na hranie netreba Node ani API kľúč.

## Funkcie
Vážené animované kolesá, podmienené kroky, základný zvuk, unikátne mená, uloženie pred animáciou, lokálny Pokédex, základné BST a šesť statov, rodinný plán vrátane triggerov a špeciálnych foriem, pôvodný a alternatívny región, Convergent referencia. v0.4.1: nové rarity, vážený sekundárny typ, rodinný náhľad, potvrdené mazanie, zrušenie draftu, reset uložených rodín, export zálohy JSON. Import ešte nie je dostupný. v0.4.2: záverečná voľba zahodiť/uložiť, premenovanie pred aj po uložení, viditeľné akcie Pokédexu, rozdielne procedurálne zvukové efekty. Existujúce dáta a ich pravidlá ostávajú zachované.

## Čo ešte chýba
Samostatná tvorba evolúcií a foriem, vlastné obrázky, kartičky, obnovenie zálohy, editor pravidiel, IndexedDB, PWA, ďalšie vizuálne efekty a testovanie stabilnej verzie. localStorage nie je synchronizované medzi zariadeniami, vymazanie údajov prehliadača odstráni zbierku. Nepoužívaj zatiaľ na cennú dlhodobú zbierku. Pred resetom stiahni zálohu JSON.

## Testy
Node: node --test tests/*.test.mjs (11 testov vrátane simulácie 2 000 rodín a mock testov zvuku).
Voliteľný test pre vývojára: python tests/browser_test.py (vyžaduje Python Playwright a Chromium; v testovacom prostredí binárka chýbala). TEST_RESULTS.txt obsahuje skutočné výsledky. Samotné hranie nevyžaduje testovacie knižnice.
