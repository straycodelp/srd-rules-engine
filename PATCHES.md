# What changed since Heroquill

Based on [Heroquill](https://github.com/Mystikal91/heroquill) 1.49.1, commit `7ea12cd1656971864b1bd5ef4777381d1a78d51c`.

**Left out:** the app (interface, storage, relay, campaigns online, imports), the SRD texts in German, Spanish and French,
and, from the tests that are run, three files that need the app (`vitest.config.ts`).

**Added:** what makes it a package (`index.ts`, `globals.d.ts`, the configuration), tests for the changes below, and the
licences of 5e-database and of open5e.

**Changed:** the sections below. The scripts in `patches/` write the changes to the SRD data; each can be run again and
changes nothing the second time.

## Choices of the SRD 5.2 that upstream keeps as text

Nine choices that the SRD 5.2.1 describes are in upstream's data only as text, so the sheet could not list them.
`patches/srd52-choices.mjs` writes them into `data/srd52/` and both locales; it can be run again and changes nothing
the second time. After an update: `node patches/srd52-choices.mjs`.

| Feature | What the script writes |
|---|---|
| Blessed Strikes (Cleric 7) | a choice of Divine Strike or Potent Spellcasting, each a feature with its paragraph of the SRD text |
| Elemental Fury (Druid 7) | a choice of Potent Spellcasting or Primal Strike, the same way |
| Hunter's Prey (Hunter 3) | a choice of Colossus Slayer or Horde Breaker; the ids are those of their 2014 versions in `srd51` |
| Defensive Tactics (Hunter 7) | a choice of Escape the Horde or Multiattack Defense, the same way |
| Fighting Style (Paladin 2, Ranger 2) | Blessed Warrior and Druidic Warrior offered beside the Fighting Style feats: two Cleric (Druid) cantrips, cast with Charisma (Wisdom) |
| Magical Discoveries (Lore 6) | a choice of two spells from the Cleric, Druid and Wizard lists, cantrips included |
| Fiendish Resilience (Fiend 10) | a choice of one damage type other than Force, each a trait that gives the resistance, as Elemental Affinity's are |
| Thieves' Cant (Rogue 1) | the Thieves' Cant language, and a choice of one other from both language tables, Druidic included |
| Deft Explorer (Ranger 2) | a choice of two languages from both tables, beside the expertise upstream already has |

Left as text: the extra damage of Divine Strike and Primal Strike (the damage type is picked on each hit, and
`extraDamage` takes one), Potent Spellcasting (`spellDamage` cannot name a class's cantrips), and the level limit of
Magical Discoveries (a spell of a level the bard has slots for): the choice offers every level. Hunter's Prey,
Defensive Tactics and Fiendish Resilience can be changed after a rest; that is a new pick of the same choice.

## What Metamagic options cost

`patches/srd52-metamagic.mjs`, run like the ones above, gives each of the ten Metamagic options a `spends` effect on the
Sorcery Points, with the cost read from its English text ("Cost: 2 Sorcery Points"). Upstream has the costs only as text.

## Texts and data that differ from the SRD 5.2.1 PDF

`patches/srd52-text.mjs`, run like the one above. English class texts: words that upstream has wrong (among them a
wizard choosing "two level four spells" instead of four, and the spellbook missing as a wizard's Spellcasting Focus),
and the bard's musical instrument missing from the starting equipment. Upstream fixed the Italian texts of
Sacred Flame and Shocking Grasp itself in 1.48.0.

## `spellClasses` on a spell choice

`src/data/schema.ts` and `src/engine/choices.ts`: a `spell` choice with no `from` may name several lists in
`spellClasses`, and offers the spells on any of them. Magical Discoveries needs it; `spellClass` alone names one.

## Rare and secret languages of a 2024 character

`src/engine/choices.ts`: a `language` choice of an `srd52` character lists in `outside` the languages its rules leave
out (rare and secret ones, never monsters'), and a pick among them applies, so that an app can offer them as exceptions
the DM may allow.

## Rules that are not in the SRD

Upstream writes in the code a few rules of books outside the SRD, recognised by the name of an entry. Here a pack that has
them says so in its own data:

| File | What is left to packs |
|---|---|
| `src/data/startingEquipment.ts` | the starting equipment of a class that the SRD does not have |
| `src/data/originRules.ts` | the variants of the 2014 species and the customised origin; a 2024 background still replaces the increases of the species |
| `src/engine/equipment.ts` | the die of an unarmed strike given by a feat: the `unarmedStrike` effect |
| `src/engine/casting.ts`, `src/engine/suggest.ts` | a class the SRD does not have, in the 2014 ritual casters and in the suggested order of the abilities |

The tests of these files use made-up entries.
