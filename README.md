# Pokémon Forge v0.4
Neoficiálny fanúšikovský projekt, Game Rules 1.0, 17.12.2026.

## Spustenie na Windows
Rozbaľ ZIP, otvor priečinok pokemon-forge vo VS Code, v termináli PowerShell spusti:
```powershell
py -m http.server 8000
```
Otvor http://localhost:8000. Alternatíva `python -m http.server 8000`, vo WSL `python3 -m http.server 8000`. Ctrl+C zastaví server. Neotváraj index.html dvojklikom, JSON vyžaduje HTTP. Žiadne npm ani API kľúče.

## Funkcie
Vážené animované kolesá, podmienené kroky, základný zvuk, unikátne mená, uloženie pred animáciou, lokálny Pokédex, základné BST a šesť statov, rodinný plán vrátane triggerov a špeciálnych foriem, výber regiónu, Convergent referencia. Zatiaľ bez tvorby jednotlivých evolúcií a foriem, obrázkov, kartičiek, exportu/importu, editora pravidiel, IndexedDB, PWA, špeciálnych animácií a nasadenia. Používa localStorage, vymazanie údajov prehliadača odstráni zbierku; iný port znamená iné úložisko. Nie je ochrana pred úmyselnou manipuláciou. Zatiaľ nevytváraj cennú dlhodobú zbierku.

## Testy
`node --test tests/engine.test.mjs` (Node 22). Na hranie Node nepotrebuješ. GAME_RULES.md, ARCHITECTURE.md, PROJECT_TRACKER.md.
