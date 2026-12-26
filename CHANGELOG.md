# Pokémon Forge – changelog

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
