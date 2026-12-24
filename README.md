# SRD rules engine

A rules engine for fifth edition characters, in TypeScript. Give it a character's choices and it computes the sheet:
abilities, saves, skills, armor class, attacks, spell slots, features and what is still to choose. It also handles damage,
healing and rests.

- **No interface and no server:** it runs in a browser, in Node or in an app.
- **Rules are data:** classes, spells, feats and items are entries with effects the engine computes, so other content can
  be added.
- **SRD 5.2.1 included,** in English and Italian. SRD 5.1 data is there for the tests.

## Using it

Add it to your project as a git submodule and npm workspace. The sources are TypeScript and need a bundler. For the types,
run `npm run build` in its folder once.

```ts
import { deriveSheet, indexPacks, parsePack, withOriginRules } from 'srd-rules-engine';
import { createCharacter } from 'srd-rules-engine/engine/character';
import abilities from 'srd-rules-engine/srd52/abilities.json';
import classes from 'srd-rules-engine/srd52/classes.json';
import features from 'srd-rules-engine/srd52/features.json';
import species from 'srd-rules-engine/srd52/species.json';
import traits from 'srd-rules-engine/srd52/traits.json';

const index = indexPacks(...[abilities, classes, features, species, traits].map((file) => withOriginRules(parsePack(file))));

const character = createCharacter('srd52');
character.choices.species = 'srd52:species/dwarf';
character.classes = [{ classId: 'srd52:class/fighter', level: 5 }];
character.abilityBase = { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 };

const sheet = deriveSheet(character, index);
sheet.hitPoints.max; // 49
sheet.choices; // what is still to choose
```

| Import | Contents |
|---|---|
| `srd-rules-engine` | the main functions |
| `srd-rules-engine/engine/*`, `srd-rules-engine/data/*` | every module of the engine and of the content format |
| `srd-rules-engine/srd52/*.json` | the SRD 5.2.1 entries, one file per kind |
| `srd-rules-engine/locales/en/srd52/*.json`, `.../it/srd52/*.json` | their names and texts |

## Development

`npm install`, then `npm run typecheck` and `npm test`.

## Origin

The engine was born in [Heroquill](https://github.com/Mystikal91/heroquill), by Mystikal91, and keeps the history of its
commits. What has changed since is in [PATCHES.md](PATCHES.md).

## Licence

Code: [MIT](LICENSE). SRD data and texts: CC BY 4.0, see the notices for [5.2.1](data/srd52/NOTICE.md) and
[5.1](data/srd51/NOTICE.md). Licence of 5e-database, which the data derives from:
[licenses/5e-database.txt](licenses/5e-database.txt); of open5e, the source of the names, prices and weights of mounts and
vehicles: [licenses/open5e.txt](licenses/open5e.txt). Not affiliated with Wizards of the Coast.
