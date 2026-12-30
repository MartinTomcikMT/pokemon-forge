# Game Rules v1.1 – aktualizácia 26.12.2026
Slovenské UI, anglické vlastnosti, moderné tmavé rozhranie. Unikátne mená, bez opakovania roztočenia, 3 sekundy, zvuky a špeciálne animácie. Pokédex, bojové štatistiky, Shiny, vlastné ilustrácie, kartičky, export/import, samostatná tvorba evolúcií. Kategória a rarita nezávislé. JSON v data/ obsahujú úplné váhy a nastavenia.

## Typy
18 klasických (Normal, Fire, Water, Grass, Electric, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy) + Cosmic, Light, Time, Plasma. Primárny typ rovnomerne; sekundárny None 15 %, zvyšných 85 % rozdelených medzi 21 prípustných typov podľa relatívnych váh: Normal/Fire/Water/Grass/Electric 6; Fighting/Poison/Ground/Flying/Bug/Rock/Ice/Steel 5; Psychic/Ghost/Dark/Fairy/Dragon 4; Cosmic/Light/Time/Plasma 2,5. Primárny typ sa vylúči pred normalizáciou; primárne typy zostávajú rovnomerné. Rovnaký typ dvakrát zakázaný.

## Váhy (%)
- Rarity: Common 35, Uncommon 25, Rare 20, Epic 12, Legendary 5, Mythical 2, God 1. God je rarita, nie kategória.
- Class: Regular 43, Starter 20, Fossil 12, Convergent 10, Paradox 7, Ultra Beast 4, Legendary 2, Mythical 2.
- Evolution Count: 0 20, 1 35, 2 35, 3 10.
- Evolution Structure (iba count > 0): Linear 75, Split 20, Multiple Split 5. Multiple Split: 3 vetvy 70, 4 vetvy 30.
- Special Form Count: None 50, 1 35, 2 12, 3 3.
- Special Form: Dynamax 20, Gigantamax 12, Mega Evolution 17, Corrupted 8, Additional Form 25, Double Paradox 2, Regional Form 16. Bez opakovania druhu v rodine, zvyšné váhy normalizovať.
- Evolution Trigger: Level Up 35, Evolution Stone 15, Friendship 10, Trade 8, Daytime 7, Nighttime 7, Special Item 8, Location 5, Special Condition 5. Jeden na každý prechod, opisná podmienka.
- Power Level: Weak 120–249 BST 15, Average 250–349 30, Strong 350–449 30, Powerful 450–549 20, Exceptional 550–649 5. Vyššia rarita zvýhodňuje silu.
- Shiny 2 %, Special Trait 30 %, trait sa dedí.

## Rodina
Počet evolúcií = maximálna hĺbka, 3 kroky = 4 stupne. Split dve vetvy, Multiple Split tri alebo štyri. Náhodný stupeň rozvetvenia. Návrh algoritmu: jeden bod rozvetvenia, potom lineárne pokračovanie všetkých vetiev do zvolenej hĺbky; max. 13 riadnych členov (1+4×3). Primárny typ, pôvodný región, rarita, kategória, Shiny, Trait sa dedia; sekundárny typ a schopnosť generovať znovu (rovnaký výsledok môže náhodne vzniknúť). Evolučný bonus +60–100 BST voči rodičovi; základný rozsah platí len pre základnú formu. Každý člen vlastné meno a ilustrácia. Paradox Class Ancient/Future 50:50; Convergent: syn určí podobný druh. Origin Region: každý nový Pokémon losuje pôvodný región z existujúcich 10 regiónov s rovnakou pravdepodobnosťou. Regional Form: samostatné koleso regiónov, z ktorého sa vylúči pôvodný región; vlastné regióny neskôr. Double Paradox odomyká dve podoby Ancient + Future, počíta ako jeden výsledok. Špeciálne formy nepatria do počtu bežných evolúcií, nie sú samostatné druhy. Každý druh formy sa priradí náhodnému členovi rodiny; viac rôznych foriem môže patriť rovnakému členovi.

## Schopnosti
Úplne náhodný výber zo spoločného katalógu oficiálnych a vlastných schopností (nezávisle od typu). Vlastné schopnosti neskôr. abilities.json: 129 štartovacích názvov, nie úplný katalóg; traits.json: 16 navrhovaných vlastností s opisom, rovnaké váhy; regions.json: 10 štartovacích názvov, nie úplný katalóg. Vlastné regióny neskôr. Referenčné zdroje pre budúce rozšírenie: https://pokeapi.co/v2 a https://bulbapedia.bulbagarden.net/wiki/Region. Hranie bez externého API.

## Upraviteľné technické návrhy (nie dodatočne schválené)
- Power váha = základ × koeficient podľa rarity, normalizácia; matica v settings.json. Common [1.5,1.2,1,.75,.5], Uncommon [1.2,1.1,1,.9,.8], Rare [1,1,1,1,1], Epic [.8,.9,1,1.2,1.5], Legendary [.6,.8,1,1.4,2], Mythical [.4,.6,.9,1.6,3], God [.2,.4,.8,1.8,4] (nový technický návrh, upraviteľný).
- BST rovnomerne v rozsahu Power Level; minimum 10 na každý zo 6 statov, zvyšné body jednotlivo náhodne prideliť; súčet presne BST. Metóda má tendenciu vytvárať vyvážené staty, neskôr možno pridať archetypy.
- Form bonusy BST: Dynamax 0, Gigantamax 0, Mega +100, Corrupted +60, Additional 0, Double Paradox +40 na každú podobu, Regional 0. Zatiaľ dátové nastavenie, konkrétne formy ešte nemožno vytvárať.
- Náhodný cieľ formy rovnomerne zo všetkých naplánovaných uzlov, bod rozvetvenia rovnomerne z platných prechodov. Triggery, cieľové uzly a BST sa v prototype vytvárajú automaticky, bez samostatnej animácie kolesa; neskôr vizualizovať v Evolution Lab.
- Mená porovnávané bez ohľadu na veľkosť písmen, po odstránení okrajových medzier a Unicode normalizácii.

## Kompatibilita a správa zbierky
- Uložené rodiny v1.0 nie sú prepočítané; pôvodný región ostáva neurčený, ak nebol vylosovaný. Rozpracované objavy v1.0 pokračujú podľa v1.0. Nové objavy používajú pravidlá v1.1.
- Mazanie uloženého Pokémona zahŕňa celý plán rodiny a foriem, pretože zatiaľ tvoríme iba základnú formu. Reset maže iba uloženú zbierku, nie draft. Zrušenie tvorby zahodí celý draft. Všetky tri vyžadujú potvrdenie, nie je možné zopakovať jednotlivé roztočenie.
- Read-only záloha JSON je možná ako preventívna ochrana; import/obnova cez UI bude doplnená neskôr.

## Preview 6 – Starter exception (rules 1.3)
Starter always has Basic → Stage 1 → Stage 2, with two independently selected triggers. Depth and structure wheels are skipped. Existing saved families are unchanged.

### Preview 8 amendments (rules 1.3)
- Single-outcome wheels are automatically resolved in the UI.
- Evolution: primary type inherited; secondary inherited except at a branching edge (two or more children of the same parent), where it is rerolled.
- Ability: 50% inherited, 50% distinct replacement, if alternatives exist.

- FB-006 (v1.3): Paradox Class evolution count 0/1/2/3 = 35/30/25/10 %. Other classes unchanged; Starter fixed. Existing plans and already selected depths unchanged.
