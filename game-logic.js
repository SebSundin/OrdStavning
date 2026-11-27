export const SWEDISH_ALPHABET = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
  "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
  "U", "V", "W", "X", "Y", "Z", "Å", "Ä", "Ö",
];

export const LENGTH_BUCKETS = ["3", "4", "5", "6", "7+"];
export const CASE_MODES = ["upper", "lower", "random"];

/**
 * Filtrerar ordlistan utifrån vald ordlängd ("3", "4", "5", "6", "7+").
 */
export function getWordsByLength(words, bucket) {
  if (bucket === "7+") {
    return words.filter((entry) => entry.word.length >= 7);
  }
  const targetLength = Number(bucket);
  return words.filter((entry) => entry.word.length === targetLength);
}

/**
 * Fisher-Yates-blandning utan att mutera originalarrayen.
 */
export function shuffleArray(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Skapar en blandad kortlek av ord och undviker att det första ordet
 * blir samma som senast visade ord (när det finns fler än ett ord).
 */
export function createShuffledDeck(words, lastWord = null, rng = Math.random) {
  const deck = shuffleArray(words, rng);
  if (deck.length > 1 && lastWord && deck[0].word === lastWord) {
    const swapIndex = 1 + Math.floor(rng() * (deck.length - 1));
    [deck[0], deck[swapIndex]] = [deck[swapIndex], deck[0]];
  }
  return deck;
}

/**
 * Bestämmer om ett ord ska visas med versaler ("upper") eller gemener ("lower").
 */
export function resolveWordCase(caseMode, rng = Math.random) {
  if (caseMode === "lower") return "lower";
  if (caseMode === "random") return rng() < 0.5 ? "upper" : "lower";
  return "upper";
}

/**
 * Formaterar en bokstav enligt valt skiftläge med svensk lokal.
 */
export function formatLetter(letter, activeCase) {
  return activeCase === "lower"
    ? letter.toLocaleLowerCase("sv-SE")
    : letter.toLocaleUpperCase("sv-SE");
}

/**
 * Slumpar fram `count` unika bokstäver (alltid inklusive rätt bokstav).
 */
export function generateLetterChoices(
  targetLetter,
  count = 4,
  alphabet = SWEDISH_ALPHABET,
  rng = Math.random
) {
  const normalizedTarget = targetLetter.toLocaleUpperCase("sv-SE");
  const pool = alphabet.filter((letter) => letter !== normalizedTarget);
  const distractors = shuffleArray(pool, rng).slice(0, Math.max(0, count - 1));
  return shuffleArray([normalizedTarget, ...distractors], rng);
}
