// Writes into the SRD 5.2 data the choices its texts describe and the data left as text (PATCHES.md).
// Idempotent: run it again after an update. Run: node patches/srd52-choices.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const LANGS = ['en', 'it'];

const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const write = (path, json) => writeFileSync(new URL(path, root), `${JSON.stringify(json, null, 2)}\n`);

const features = read('data/srd52/features.json');
const traits = read('data/srd52/traits.json');
const texts = Object.fromEntries(
  LANGS.map((lang) => [lang, { features: read(`locales/${lang}/srd52/features.json`), traits: read(`locales/${lang}/srd52/traits.json`) }]),
);

const id = (kind, slug) => `srd52:${kind}/${slug}`;

function entryOf(file, entryId) {
  const entry = file.entries.find((e) => e.id === entryId);
  if (!entry) throw new Error(`no entry ${entryId}`);
  return entry;
}

/** Adds an entry after `after`, or replaces the one of the same id. */
function upsert(file, entry, after) {
  const at = file.entries.findIndex((e) => e.id === entry.id);
  if (at >= 0) file.entries[at] = entry;
  else file.entries.splice(file.entries.findIndex((e) => e.id === after) + 1, 0, entry);
}

/** Replaces the effect of the same type and id, or adds it. */
function setEffect(entry, effect) {
  const same = (e) => e.type === effect.type && (e.id ?? e.target) === (effect.id ?? effect.target);
  const at = entry.effects.findIndex(same);
  if (at >= 0) entry.effects[at] = effect;
  else entry.effects.push(effect);
}

/** The paragraph of a feature's text that starts with `name.`: an option the feature describes. */
function paragraph(desc, name) {
  const line = desc.split('\n').find((l) => l.startsWith(`${name}. `));
  if (!line) throw new Error(`no paragraph "${name}." in: ${desc.slice(0, 80)}`);
  return line.slice(name.length + 2);
}

/**
 * Turns the options a feature describes in its text into entries of their own, with a choice among them. Each option
 * takes its name and its paragraph of the feature's text, in every language.
 */
function optionsOf(featureSlug, data, options) {
  const feature = entryOf(features, id('feature', featureSlug));
  let after = feature.id;
  for (const option of options) {
    const entry = { id: id('feature', option.slug), kind: 'feature', parent: feature.id, effects: option.effects ?? [], data };
    upsert(features, entry, after);
    after = entry.id;
    for (const lang of LANGS) {
      const own = texts[lang].features;
      const name = option.name[lang];
      own[`${option.slug}.name`] = name;
      own[`${option.slug}.desc`] = paragraph(own[`${featureSlug}.desc`], name);
    }
  }
  return feature;
}

const optionChoice = (choiceId, options) => ({ type: 'choice', id: choiceId, choose: 1, grants: 'trait', from: options.map((o) => id('feature', o.slug)) });

function twoOptions(featureSlug, data, options) {
  const feature = optionsOf(featureSlug, data, options);
  setEffect(feature, optionChoice('option', options));
}

// Blessed Strikes and Elemental Fury: the damage type is picked on each hit, so the extra die stays text.
twoOptions('cleric-blessed-strikes', { class: id('class', 'cleric'), level: 7 }, [
  { slug: 'blessed-strikes-divine-strike', name: { en: 'Divine Strike', it: 'Colpo divino' } },
  { slug: 'blessed-strikes-potent-spellcasting', name: { en: 'Potent Spellcasting', it: 'Incantesimi potenti' } },
]);
twoOptions('druid-elemental-fury', { class: id('class', 'druid'), level: 7 }, [
  { slug: 'elemental-fury-potent-spellcasting', name: { en: 'Potent Spellcasting', it: 'Incantesimi potenti' } },
  { slug: 'elemental-fury-primal-strike', name: { en: 'Primal Strike', it: 'Colpo primordiale' } },
]);
// The Hunter's options take the ids of their 2014 versions in srd51.
twoOptions('hunter-hunters-prey', { subclass: id('subclass', 'hunter'), level: 3 }, [
  { slug: 'hunters-prey-colossus-slayer', name: { en: 'Colossus Slayer', it: 'Sterminatore di colossi' } },
  { slug: 'hunters-prey-horde-breaker', name: { en: 'Horde Breaker', it: "Devastatore dell'orda" } },
]);
twoOptions('hunter-defensive-tactics', { subclass: id('subclass', 'hunter'), level: 7 }, [
  { slug: 'defensive-tactics-escape-the-horde', name: { en: 'Escape the Horde', it: "Sfuggire all'orda" } },
  { slug: 'defensive-tactics-multiattack-defense', name: { en: 'Multiattack Defense', it: 'Difesa dal multiattacco' } },
]);

// Blessed Warrior and Druidic Warrior: offered with the Fighting Style feats, in place of one.
for (const [cls, slug, name, list, ability] of [
  ['paladin', 'paladin-blessed-warrior', { en: 'Blessed Warrior', it: 'Guerriero benedetto' }, 'cleric', 'cha'],
  ['ranger', 'ranger-druidic-warrior', { en: 'Druidic Warrior', it: 'Guerriero druidico' }, 'druid', 'wis'],
]) {
  const style = optionsOf(`${cls}-fighting-style`, { class: id('class', cls), level: 2 }, [
    {
      slug,
      name,
      effects: [
        { type: 'choice', id: 'cantrips', choose: 2, grants: 'spell', from: [], spellLevel: 0, spellClass: id('class', list) },
        { type: 'spellAbility', ability },
      ],
    },
  ]);
  const choice = style.effects.find((e) => e.type === 'choice' && e.id === 'fighting-style');
  if (!choice) throw new Error(`no fighting-style choice in ${style.id}`);
  if (!choice.from.includes(id('feature', slug))) choice.from.push(id('feature', slug));
}

// Magical Discoveries: two spells of the Cleric, Druid or Wizard list, always prepared. That a spell must be of a level
// the bard has slots for is not counted: the choice offers every level.
setEffect(entryOf(features, id('feature', 'college-of-lore-magical-discoveries')), {
  type: 'choice',
  id: 'spells',
  choose: 2,
  grants: 'spell',
  from: [],
  spellUpTo: 9,
  spellClasses: ['cleric', 'druid', 'wizard'].map((c) => id('class', c)),
});

// Fiendish Resilience: one damage type other than Force, changed after a rest. Each type is a trait, as Elemental
// Affinity's are.
const DAMAGE = {
  acid: 'Acido',
  bludgeoning: 'Contundente',
  cold: 'Freddo',
  fire: 'Fuoco',
  lightning: 'Fulmine',
  necrotic: 'Necrotico',
  piercing: 'Perforante',
  poison: 'Veleno',
  psychic: 'Psichico',
  radiant: 'Radioso',
  slashing: 'Tagliente',
  thunder: 'Tuono',
};
const resilience = entryOf(features, id('feature', 'fiend-patron-fiendish-resilience'));
let lastTrait = traits.entries.at(-1).id;
for (const [damage, it] of Object.entries(DAMAGE)) {
  const slug = `fiendish-resilience-${damage}`;
  upsert(traits, { id: id('trait', slug), kind: 'trait', effects: [{ type: 'defense', kind: 'resistance', damage }], data: { class: id('class', 'warlock') } }, lastTrait);
  lastTrait = id('trait', slug);
  texts.en.traits[`${slug}.name`] = damage[0].toUpperCase() + damage.slice(1);
  texts.it.traits[`${slug}.name`] = it;
}
setEffect(resilience, { type: 'choice', id: 'damage-type', choose: 1, grants: 'trait', from: Object.keys(DAMAGE).map((d) => id('trait', `fiendish-resilience-${d}`)) });

// Both features below choose "from the language tables", the rare one included, where the secret languages are too.
const tables = read('data/srd52/languages.json').entries.map((e) => e.id.split('/')[1]);

// Thieves' Cant: the language itself and one other of the character's choice.
const cant = entryOf(features, id('feature', 'rogue-thieves-cant'));
setEffect(cant, { type: 'proficiency', category: 'language', target: 'thieves-cant' });
setEffect(cant, { type: 'choice', id: 'language', choose: 1, grants: 'language', from: tables });

// Deft Explorer: two languages, besides the expertise upstream already has.
setEffect(entryOf(features, id('feature', 'ranger-deft-explorer')), { type: 'choice', id: 'languages', choose: 2, grants: 'language', from: tables });

write('data/srd52/features.json', features);
write('data/srd52/traits.json', traits);
for (const lang of LANGS) {
  write(`locales/${lang}/srd52/features.json`, texts[lang].features);
  write(`locales/${lang}/srd52/traits.json`, texts[lang].traits);
}
console.log('srd52 choices written');
