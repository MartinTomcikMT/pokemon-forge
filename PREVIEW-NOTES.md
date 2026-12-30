# v0.5 Preview – rules 1.3
Not a final release. Rules changes implemented; legacy 1.0/1.1 retained. Ancestor catalog is a manually curated subset (60 species), not a full verified PokéAPI catalog. Power weights 5/18/30/32/15 retain existing rarity multipliers. Fossil wheel contains only Rock. Evolution Lab and category-specific save sounds are not yet implemented. Browser testing pending. Old test suites target v0.4.2 and have not been migrated. New tests: node --test tests/rules13.test.mjs (3 passed, 3000 generated families). Do not deploy as stable.

## v0.5 Preview 2
- Evolution Lab: named child generation from saved families, parent prerequisite, inherited traits, rerolled secondary type and ability, BST +60–100.
- Special forms and browser verification remain pending.

## Preview 3
Updated legacy test expectations for rules 1.3, added ancestor catalog validation at boot and in Paradox generation. Node tests: 18/18 passed. Browser testing and full catalog remain pending.

Preview 4: JSON merge import; existing families and draft retained; duplicate IDs/names skipped, imported draft ignored. Browser test pending.

Preview 5: special form profiles, 23 passing tests. Full ancestor catalog still pending (network unavailable). Browser UI not verified.

## Preview 6
Starter under rules 1.3: fixed depth 2, Linear; no depth/structure wheels. Existing saved families and completed drafts are not migrated. Unfinished 1.3 Starter drafts adopt fixed structure at finalization. Legacy 1.0/1.1 unchanged. 26 Node tests; browser verification pending. Full ancestor catalog and category save sounds remain pending.

## Preview 7
Nine class-specific synthesized save sounds for newly saved base Pokémon. Evolution/form saves retain generic sound. Full ancestor catalog unavailable (DNS failure); browser listening test pending.

## Preview 8
Single positive-weight outcomes are automatically persisted by the UI (including Fossil Rock). Evolution inherits both types except at actual branching edges, where secondary type is rerolled. Ability inherits with 50% probability or is replaced by a distinct weighted ability. These rules apply to newly generated evolutions of existing families too; completed profiles are unchanged. 30/30 Node tests passed; browser testing pending. Paradox catalog remains 60 species.

## Preview 9
Complete 1025-species catalog from user-supplied PokeAPI pokemon_species.csv. Generation-based regions; IDs 899–905 assigned to Hisui. Large wheels retain all segments and use a scrollable name legend. Names formatted from identifiers, not official localized names. Browser visual testing pending.
