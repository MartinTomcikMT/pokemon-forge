# Pokémon Forge – changelog

## v0.5 – 30.12.2026
- Game Rules v1.3, Evolution Lab, kompletný katalóg 1 025 predchodcov, import JSON, zvuky kategórií.
- Starter: dve lineárne evolúcie; Fossil: automatický Rock; dedenie typov a Ability 50/50.
- Preview 9 schválené používateľom (16/16). Finálny balík mení označenie, cache verziu a dokumentáciu; herná logika nezmenená.
- FB-006: Paradox evolution count 35/30/25/10; ostatné kategórie bez zmeny. Cielený retest čaká.
- Nasadenie a mobilná kontrola čakajú.

## v0.4.2 Alpha – 26.12.2026
Vychádza z v0.4.1 (GitHub commit 63071626d0aa1e8c1820b36c16b03775a5526ceb), ktorej testovanie používateľ uzavrel.
- UX-001/002: na záverečnej karte sú tri viditeľné voľby: uložiť, zmeniť meno, zahodiť a začať nového. Zahodenie vyžaduje potvrdenie, neukladá do zbierky ani nezmení predchádzajúcich Pokémonov. Zrušenie počas rozpracovanej tvorby ostáva.
- FEAT-007/008: editácia mena rozpracovaného, hotového aj uloženého Pokémona. Validácia 1–40 znakov, unikátnosť podľa normalizovaného mena bez ohľadu na veľkosť písmen (aj voči draftu); nemení ID, vlastnosti, štatistiky ani plán rodiny. Hotový draft aktualizuje meno v oboch jeho záznamoch.
- UX-003/004: tlačidlá premenovania a vymazania priamo vedľa mena v Pokédexe; vlastnosti a strom v rozbaliteľnom detaile. Mazanie celej rodiny a reset zachované s potvrdením.
- AUDIO-001/002: originálne procedurálne, nemuzikálne zvukové efekty Web Audio, klikanie so spomaľovaním, samostatné efekty Rare/Epic/Legendary/Mythical/God, Shiny, bežný výsledok, dokončenie, uloženie, premenovanie, zahodenie. Časovanie klikov aproximuje spomaľovanie; nie je synchronizované s každým presným prechodom segmentu. Vypnutie zvuku okamžite stlmí aj naplánované efekty.
- Pravidlá v1.1 aj dátové súbory ostávajú bez zmeny; kompatibilita v1.0, kľúč localStorage a uložené objekty ostávajú.
- 11 úspešných Node testov: motor (7), simulovaná UI integrácia (1) a zvukové časovanie/smerovanie a mock scheduler (3). Browser/Android a skutočný zvukový výstup ešte treba otestovať na zariadení používateľa.
- Evolution Lab (skutočná tvorba jednotlivých evolúcií a foriem) ostáva rozsahom nasledujúcej v0.5.

## v0.4.1 Alpha – 26.12.2026
Vychádza z nasadenej v0.4 Alpha (GitHub commit 4e45b097a59abf66df4f6967850f5047b937cc3c).
- RULE-001: None 15 %; vážené sekundárne typy; primárny typ naďalej rovnomerný.
- RULE-002 / RULE-003: Origin Region pre každý nový objav; Regional Form Region je samostatný a odlišný od pôvodu.
- RULE-004: Common 35, Uncommon 25, Rare 20, Epic 12, Legendary 5, Mythical 2, God 1. God má navrhovanú maticu vyššej sily a zlaté zvýraznenie karty.
- BUG-001: po dokončení tvorby sa v ľavom paneli zobrazuje rodinný strom, podmienky prechodu a priradené špeciálne formy.
- FEAT-001/002: odstránenie základnej formy spolu s celou plánovanou rodinou; samostatné evolúcie až v v0.5.
- FEAT-003: zrušenie celého rozpracovaného objavu, nie jednotlivého roztočenia.
- FEAT-004: reset uloženého Pokédexu, rozpracovaný objav ostáva. Všetky deštruktívne akcie vyžadujú potvrdenie.
- Preventívna záloha zbierky do JSON; import ešte nie je implementovaný.
- Zachovaný kľúč pokemon-forge-v04 a pôvodný formát uložených dát. Žiadne prepisovanie historických výsledkov. Staré rozpracované objavy dokončujú pravidlá v1.0.
- Ošetrenie zlyhania úložiska a detekcia zmeny stavu z iného okna pred zápisom. Verzie statických assetov na zníženie problémov s cache.
- 8 Node testov (7 motor + 1 integrácia so simulovaným DOM), 2000 náhodných rodín, syntax OK. Plný browser test sa pokúsil spustiť, no lokálny Chromium binárny súbor nie je dostupný; reálne vizuálne, zvukové a Android testy vykoná používateľ.

## v0.4 Alpha
Prvé nasadenie na GitHub Pages; základný generátor, Pokédex a plánovanie rodín. Testovanie v rodine a schválenie nových pravidiel.
