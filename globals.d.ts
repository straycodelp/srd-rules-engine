// The two host APIs the engine uses outside ECMAScript. Browsers and Node have them; a bare JavaScript engine must be given
// them for play, levelling up, creating a character and the dice.
declare function structuredClone<T>(value: T): T;
declare const crypto: {
  getRandomValues<T extends ArrayBufferView>(array: T): T;
  randomUUID?: () => string;
};
