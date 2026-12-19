import { describe, expect, it } from "vitest";
import { srd52Index } from "../test/srd52";
import { createCharacter } from "./character";
import { deriveSheet } from "./derive";

// The changes of PATCHES.md: an update of the data or of the engine that loses one fails here.

type Character = ReturnType<typeof createCharacter>;

function make(classSlug: string, level: number, subclass?: string): Character {
  const c = createCharacter("srd52");
  c.choices.species = "srd52:species/human";
  c.abilityBase = { str: 10, dex: 14, con: 13, int: 12, wis: 14, cha: 16 };
  c.classes = [
    {
      classId: `srd52:class/${classSlug}`,
      level,
      ...(subclass && { subclassId: `srd52:subclass/${subclass}` }),
    },
  ];
  return c;
}

const sheetOf = (c: Character) => deriveSheet(c, srd52Index);
const choice = (c: Character, key: string) => sheetOf(c).choices.find((p) => p.key === key);

describe("a spell choice from several class lists", () => {
  it("offers the spells of any of the lists, and no others", () => {
    const options =
      choice(
        make("bard", 6, "college-of-lore"),
        "srd52:feature/college-of-lore-magical-discoveries/spells",
      )?.options ?? [];
    expect(options).toContain("srd52:spell/cure-wounds");
    expect(options).toContain("srd52:spell/fireball");
    expect(options).toContain("srd52:spell/entangle");
    expect(options).not.toContain("srd52:spell/eldritch-blast");
  });
});

describe("languages the rules of a choice leave out", () => {
  const key = "srd52:rule/languages/standard";

  it("are listed apart, without those the character knows", () => {
    const pending = choice(make("rogue", 1), key);
    expect(pending?.options).toContain("elvish");
    expect(pending?.outside).toContain("druidic");
    expect(pending?.outside).not.toContain("common");
  });

  it("are none where the SRD offers both language tables", () => {
    const rogue = choice(make("rogue", 1), "srd52:feature/rogue-thieves-cant/language");
    expect(rogue?.options).toEqual(expect.arrayContaining(["elvish", "infernal", "druidic"]));
    expect(rogue?.options).not.toContain("common");
    expect(rogue?.outside).toBeUndefined();
    const ranger = choice(make("ranger", 2), "srd52:feature/ranger-deft-explorer/languages");
    expect(ranger?.options).toEqual(expect.arrayContaining(["druidic", "thieves-cant"]));
    expect(ranger?.outside).toBeUndefined();
  });

  it("apply when picked", () => {
    const c = make("fighter", 1);
    c.selections[key] = ["druidic"];
    expect(sheetOf(c).proficiencies.language).toContain("druidic");
  });
});

describe("choices the SRD 5.2 has as text", () => {
  it.each([
    ["cleric", 7, undefined, "cleric-blessed-strikes"],
    ["druid", 7, undefined, "druid-elemental-fury"],
    ["ranger", 3, "hunter", "hunters-prey"],
    ["ranger", 7, "hunter", "defensive-tactics"],
    ["ranger", 2, undefined, "ranger-deft-explorer/languages"],
    ["warlock", 10, "fiend-patron", "fiendish-resilience"],
  ])("%s %i %s lists %s", (slug, level, subclass, part) => {
    const keys = sheetOf(make(slug, level, subclass)).choices.map((p) => p.key);
    expect(keys.filter((k) => k.includes(part))).not.toEqual([]);
  });

  it("Fiendish Resilience gives the resistance that is picked", () => {
    const c = make("warlock", 10, "fiend-patron");
    const pending = sheetOf(c).choices.find((p) => p.key.includes("fiendish-resilience"));
    expect(pending?.options).not.toContain("srd52:trait/fiendish-resilience-force");
    c.selections[pending?.key ?? ""] = ["srd52:trait/fiendish-resilience-cold"];
    expect(sheetOf(c).defenses.resistance).toContain("cold");
  });
});

describe("Metamagic", () => {
  it("has a cost in Sorcery Points on each of its ten options", () => {
    const options = [...srd52Index.values()].filter((e) =>
      e.effects?.some((x) => x.type === "spends") && e.id.includes("metamagic"),
    );
    expect(options).toHaveLength(10);
  });
});
