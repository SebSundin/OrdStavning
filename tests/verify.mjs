import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { WORDS } from "../words.js";
import {
  SWEDISH_ALPHABET,
  LENGTH_BUCKETS,
  getWordsByLength,
  createShuffledDeck,
  resolveWordCase,
  formatLetter,
  generateLetterChoices,
} from "../game-logic.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ALPHABET_SET = new Set(SWEDISH_ALPHABET);

test("ordlistan innehåller inga dubbletter och bara giltiga svenska bokstäver", () => {
  const seen = new Set();
  for (const entry of WORDS) {
    assert.ok(entry.word.length >= 3, `Ordet "${entry.word}" är för kort`);
    assert.ok(!seen.has(entry.word), `Dubblett i ordlistan: ${entry.word}`);
    seen.add(entry.word);

    for (const ch of Array.from(entry.word)) {
      assert.ok(
        ALPHABET_SET.has(ch),
        `Ogiltig bokstav "${ch}" i ordet "${entry.word}"`
      );
    }
  }
});

test("varje ordlängd (3, 4, 5, 6, 7+) har minst 20 ord", () => {
  for (const bucket of LENGTH_BUCKETS) {
    const items = getWordsByLength(WORDS, bucket);
    assert.ok(
      items.length >= 20,
      `Kategorin ${bucket} har bara ${items.length} ord (förväntade minst 20)`
    );
  }
});

test("varje ord har en existerande och giltig lokal SVG-bild", () => {
  for (const entry of WORDS) {
    const fullPath = path.join(ROOT, entry.image);
    assert.ok(fs.existsSync(fullPath), `Saknar bildfil: ${entry.image} (${entry.word})`);
    const content = fs.readFileSync(fullPath, "utf8");
    assert.ok(content.includes("<svg"), `Ogiltig SVG i ${entry.image}`);
    assert.ok(content.length > 100, `För liten bildfil: ${entry.image}`);
  }
});

test("createShuffledDeck blandar alla ord utan upprepning och undviker lastWord först", () => {
  const threeLetterWords = getWordsByLength(WORDS, "3");
  const lastWord = threeLetterWords[0].word;

  for (let run = 0; run < 50; run += 1) {
    const deck = createShuffledDeck(threeLetterWords, lastWord);
    assert.equal(deck.length, threeLetterWords.length);
    assert.notEqual(deck[0].word, lastWord);

    const unique = new Set(deck.map((d) => d.word));
    assert.equal(unique.size, threeLetterWords.length);
  }
});

test("generateLetterChoices ger alltid 4 unika giltiga bokstäver inklusive rätt bokstav", () => {
  for (const letter of SWEDISH_ALPHABET) {
    for (let run = 0; run < 10; run += 1) {
      const choices = generateLetterChoices(letter, 4);
      assert.equal(choices.length, 4);
      assert.ok(choices.includes(letter), `Saknar målbokstaven ${letter}`);
      assert.equal(new Set(choices).size, 4, "Bokstavsval innehåller dubbletter");
      for (const ch of choices) {
        assert.ok(ALPHABET_SET.has(ch), `Ogiltigt bokstavsval: ${ch}`);
      }
    }
  }
});

test("skiftlägen (versaler, gemener, slumpat) hanterar svenska tecken rätt", () => {
  assert.equal(resolveWordCase("upper"), "upper");
  assert.equal(resolveWordCase("lower"), "lower");
  assert.equal(resolveWordCase("random", () => 0.1), "upper");
  assert.equal(resolveWordCase("random", () => 0.9), "lower");

  assert.equal(formatLetter("Å", "lower"), "å");
  assert.equal(formatLetter("Ä", "lower"), "ä");
  assert.equal(formatLetter("Ö", "lower"), "ö");
  assert.equal(formatLetter("å", "upper"), "Å");
  assert.equal(formatLetter("ä", "upper"), "Ä");
  assert.equal(formatLetter("ö", "upper"), "Ö");
});
