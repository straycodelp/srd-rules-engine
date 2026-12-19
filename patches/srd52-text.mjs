// Corrects the SRD 5.2 texts and data that differ from the SRD 5.2.1 PDF (PATCHES.md).
// Idempotent: run it again after an update. Run: node patches/srd52-text.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const write = (path, json) => writeFileSync(new URL(path, root), `${JSON.stringify(json, null, 2)}\n`);

/** English texts: file, key, wrong words, the PDF's words. */
const FIXES = [
  ['classes', 'cleric.', 'levels 4 and 10, you can learn another cantrip', 'levels 4 and 10, you learn another cantrip'],
  ['classes', 'cleric.', 'for which oyu have spell slots', 'for which you have spell slots'],
  ['classes', 'sorcerer.', 'all expended spell slots when you finish', 'all expended slots when you finish'],
  ['classes', 'sorcerer.', 'can include six spells of level', 'can include six Sorcerer spells of level'],
  ['classes', 'warlock.', 'The Warlock table shows how many', 'The Warlock Features table shows how many'],
  ['classes', 'warlock.', 'what the level of those slots are', 'the level of those slots'],
  ['classes', 'warlock.', 'matches the number on the table', 'matches the number in the table'],
  ['classes', 'warlock.', 'Charisma is your spellcasting ability', 'Charisma is the spellcasting ability'],
  ['classes', 'wizard.', 'choose two level four spells', 'choose four spells'],
  ['classes', 'wizard.', 'an Arcane Focus as a Spellcasting Focus', 'an Arcane Focus or your spellbook as a Spellcasting Focus'],
  ['features', '', 'The The College of Lore', 'The College of Lore'],
];

/** Replaces the words in the texts whose key starts with `prefix`; fails when neither version is there. */
function fix(texts, prefix, wrong, right) {
  const keys = Object.keys(texts).filter((key) => key.startsWith(prefix));
  const hits = keys.filter((key) => texts[key].includes(wrong));
  if (hits.length === 0 && !keys.some((key) => texts[key].includes(right))) throw new Error(`no text "${wrong}" under "${prefix}"`);
  for (const key of hits) texts[key] = texts[key].replaceAll(wrong, right);
}

for (const file of new Set(FIXES.map(([name]) => name))) {
  const path = `locales/en/srd52/${file}.json`;
  const texts = read(path);
  for (const [, prefix, wrong, right] of FIXES.filter(([name]) => name === file)) fix(texts, prefix, wrong, right);
  write(path, texts);
}

// A bard starts with a musical instrument of their choice, in the first option of the starting equipment.
const classes = read('data/srd52/classes.json');
const bard = classes.entries.find((e) => e.id === 'srd52:class/bard');
const items = bard?.data.startingChoices[0].options[0].items;
if (!items) throw new Error('no starting equipment for the bard');
if (!items.some((i) => i.category === 'musical-instruments')) {
  items.splice(-1, 0, { category: 'musical-instruments', count: 1 });
  write('data/srd52/classes.json', classes);
}
