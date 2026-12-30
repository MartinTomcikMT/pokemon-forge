# Pokémon Forge v0.5
Neoficiálny fanúšikovský projekt, Game Rules v1.3, 30.12.2026.

- Online: https://martintomcikmt.github.io/pokemon-forge/
- Repository: https://github.com/MartinTomcikMT/pokemon-forge
- Vydanie v0.5 je pripravené na nasadenie používateľom.

## Aktualizácia existujúceho repozitára
Najprv git status; očakávajú sa lokálne zmeny z preview verzií. Rozbaľ ZIP do dočasného priečinka a skopíruj OBSAH vnútorného pokemon-forge do existujúceho ~/projects/pokemon-forge (nikdy nemaž .git). Skontroluj git status a git diff --stat; odstráň prípadné Windows :Zone.Identifier, commit a push. GitHub Pages už je nastavený. Po nasadení Ctrl+F5 a skontroluj pätičku v0.5. Použi rovnakú webovú adresu, prehliadač a profil; nevymazávaj dáta stránok, ak chceš zachovať zbierku.

## Lokálne spustenie
V priečinku s index.html: python3 -m http.server 8000 (WSL), py -m http.server 8000 (Windows). Otvor http://localhost:8000. Na hranie netreba Node ani API kľúč.

## Funkcie
Game Rules v1.3, Evolution Lab, 1 025 Paradox predchodcov, import a export JSON, zvuky kategórií, dedenie typov a Ability 50/50. Staré uložené záznamy zostávajú zachované.

## Čo ešte chýba
Rozšírený Pokédex, IndexedDB, ilustrácie, Card Studio, editor pravidiel a PWA. localStorage sa nesynchronizuje medzi zariadeniami. Pravidelne exportuj JSON.

## Testy
`node --experimental-global-webcrypto --test tests/*.test.mjs`. Starší browser_test.py nie je aktualizovaný pre v0.5; akceptačný test používateľa prešiel 16/16. Produkčné nasadenie a mobilné overenie ešte čakajú.

FB-006: Paradox evolution depth weights 35/30/25/10; existing plans unchanged.
