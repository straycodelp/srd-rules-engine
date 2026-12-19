// Writes into the SRD 5.2 data what each Metamagic option costs, read from its English text (PATCHES.md).
// Idempotent: run it again after an update. Run: node patches/srd52-metamagic.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

const PATH = 'data/srd52/features.json';
const OPTIONS = 10;
const file = read(PATH);
const texts = read('locales/en/srd52/features.json');

const options = file.entries.filter((e) => e.parent === 'srd52:feature/sorcerer-metamagic');
if (options.length !== OPTIONS) throw new Error(`${options.length} Metamagic options, not ${OPTIONS}`);
for (const entry of options) {
  const cost = /^Cost: (\d+) Sorcery Points?\n/.exec(texts[`${entry.id.slice(entry.id.indexOf('/') + 1)}.desc`] ?? '')?.[1];
  if (cost === undefined) throw new Error(`${entry.id}: no cost in its text`);
  entry.effects = [...entry.effects.filter((e) => e.type !== 'spends'), { type: 'spends', pool: 'sorceryPoints', cost: Number(cost) }];
}
writeFileSync(new URL(PATH, root), `${JSON.stringify(file, null, 2)}\n`);
