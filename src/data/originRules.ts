import type { Effect, Entry, Pack } from "./schema";

/** The flag a 2024 background sets: it gives the ability increases, so the species gives none. */
const BACKGROUND_INCREASES = "ID_INTERNAL_GRANTS_BACKGROUND_ASI";

const isIncrease = (e: Effect) =>
  e.type === "abilityBonus" || (e.type === "choice" && e.grants === "abilityBonus");

/** All the increases go behind one requirement, at the place of the first. */
function gated(entry: Entry): Entry {
  const increases = entry.effects.filter(isIncrease);
  if (increases.length === 0) return entry;
  const gate: Effect = { type: "when", requires: `!${BACKGROUND_INCREASES}`, effects: increases };
  return {
    ...entry,
    effects: entry.effects.flatMap((e) => (e === increases[0] ? [gate] : isIncrease(e) ? [] : [e])),
  };
}

/** The 2014 SRD with what its data does not say: increases that give way to a background's, and the Tiefling's spells. */
export function withOriginRules(pack: Pack): Pack {
  if (pack.manifest.id !== "srd51") return pack;
  return {
    ...pack,
    entries: pack.entries.map((entry) => {
      if (entry.kind === "species" || entry.kind === "subspecies") return gated(entry);
      // The legacy of the Tiefling gives its spells; the SRD only says so in words.
      if (entry.id !== "srd51:trait/infernal-legacy") return entry;
      return {
        ...entry,
        effects: [
          ...entry.effects,
          { type: "grantSpell", spell: "srd51:spell/thaumaturgy" },
          { type: "grantSpell", spell: "srd51:spell/hellish-rebuke", minLevel: 3 },
          { type: "grantSpell", spell: "srd51:spell/darkness", minLevel: 5 },
        ],
      };
    }),
  };
}
