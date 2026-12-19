// The main functions of the package. Every other module can be imported from `engine/*` and `data/*`, but may change more often.
export {
  CHARACTER_SCHEMA_VERSION,
  createPlayState,
  createStory,
  type Character,
  type ClassLevel,
  type CustomEffect,
  type InventoryItem,
  type PlayState,
} from './src/engine/character';
export { deriveSheet, indexPacks, type DerivedSheet, type PackIndex } from './src/engine/derive';
export { type PendingChoice } from './src/engine/choices';
export { allAttacks, type AttackResult } from './src/engine/equipment';
export { explain, type Explained, type ExplainTarget } from './src/engine/explain';
export { setExhaustion } from './src/engine/exhaustion';
export {
  applyDamage,
  applyHealing,
  currentHp,
  deathSaveRoll,
  gainTempHp,
  longRest,
  setDeathSave,
  shortRest,
  spendHitDie,
  type ShortRestRecovery,
} from './src/engine/play';
export { withOriginRules } from './src/data/originRules';
export { checkNeeds, needsOf } from './src/engine/optionNeeds';
export { classesNeedingSubclass } from './src/engine/subclass';
export { parsePack, type Effect, type Pack } from './src/data/schema';
