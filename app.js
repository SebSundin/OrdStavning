import { WORDS } from "./words.js";
import {
  CASE_MODES,
  createShuffledDeck,
  formatLetter,
  generateLetterChoices,
  getWordsByLength,
  resolveWordCase,
} from "./game-logic.js";
import { ConfettiController } from "./confetti.js";

const STORAGE_KEYS = {
  caseMode: "bokstavsleken:caseMode",
  lastWordPrefix: "bokstavsleken:lastWord:",
};

const CELEBRATION_PHRASES = [
  "Jättebra!",
  "Hurra!",
  "Snyggt jobbat!",
  "Heja dig!",
  "Toppen!",
  "Vilken stjärna!",
];

const CHOICE_COUNT = 4;
const NEXT_LETTER_DELAY_MS = 320;
const WRONG_SHAKE_MS = 360;

// DOM-element
const startView = document.getElementById("start-view");
const gameView = document.getElementById("game-view");
const caseButtons = Array.from(document.querySelectorAll(".case-option"));
const lengthButtons = Array.from(document.querySelectorAll(".length-btn"));
const backBtn = document.getElementById("back-btn");
const skipBtn = document.getElementById("skip-btn");
const modeBadge = document.getElementById("mode-badge");
const imageCard = document.getElementById("image-card");
const wordImage = document.getElementById("word-image");
const letterSlotsEl = document.getElementById("letter-slots");
const letterChoicesEl = document.getElementById("letter-choices");
const celebrationPanel = document.getElementById("celebration-panel");
const celebrationMessage = document.getElementById("celebration-message");
const nextWordBtn = document.getElementById("next-word-btn");
const confetti = new ConfettiController(document.getElementById("confetti-canvas"));

// Speltillstånd
const state = {
  caseMode: readStorage(STORAGE_KEYS.caseMode, "upper"),
  bucket: null,
  deck: [],
  currentEntry: null,
  activeWordCase: "upper",
  letterIndex: 0,
  isCompleted: false,
  isTransitioning: false,
  phraseIndex: 0,
};

if (!CASE_MODES.includes(state.caseMode)) {
  state.caseMode = "upper";
}

function readStorage(key, fallback = null) {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignorera om localStorage är otillgängligt
  }
}

function updateCaseSelectorUI() {
  caseButtons.forEach((btn) => {
    const selected = btn.dataset.case === state.caseMode;
    btn.setAttribute("aria-checked", String(selected));
  });
}

function startBucket(bucket) {
  state.bucket = bucket;
  const bucketWords = getWordsByLength(WORDS, bucket);
  const lastWord = readStorage(`${STORAGE_KEYS.lastWordPrefix}${bucket}`);
  state.deck = createShuffledDeck(bucketWords, lastWord);

  modeBadge.textContent = bucket === "7+" ? "7+ bokstäver" : `${bucket} bokstäver`;

  startView.classList.add("hidden");
  gameView.classList.remove("hidden");

  loadNextWord();
}

function showStartScreen() {
  confetti.clear();
  state.isTransitioning = false;
  gameView.classList.add("hidden");
  startView.classList.remove("hidden");
}

function drawNextWordFromDeck() {
  if (state.deck.length === 0) {
    const bucketWords = getWordsByLength(WORDS, state.bucket);
    const lastWord = state.currentEntry ? state.currentEntry.word : null;
    state.deck = createShuffledDeck(bucketWords, lastWord);
  }
  return state.deck.shift();
}

function loadNextWord() {
  confetti.clear();
  state.isTransitioning = false;
  state.isCompleted = false;
  state.letterIndex = 0;

  const nextEntry = drawNextWordFromDeck();
  state.currentEntry = nextEntry;
  state.activeWordCase = resolveWordCase(state.caseMode);
  writeStorage(`${STORAGE_KEYS.lastWordPrefix}${state.bucket}`, nextEntry.word);

  // Visa bild med mjuk ingångsanimation
  imageCard.classList.remove("is-celebrating", "is-entering");
  void imageCard.offsetWidth;
  imageCard.classList.add("is-entering");
  wordImage.src = nextEntry.image;
  wordImage.alt = "Bild att stava";

  // Visa bokstavsknappar och göm firandepanel
  celebrationPanel.classList.add("hidden");
  letterChoicesEl.classList.remove("hidden");

  renderSlots();
  renderChoices();
}

function renderSlots() {
  const letters = Array.from(state.currentEntry.word);
  letterSlotsEl.style.setProperty("--slot-count", String(letters.length));
  letterSlotsEl.classList.toggle("is-long", letters.length >= 8);
  letterSlotsEl.innerHTML = "";

  letters.forEach((letter, idx) => {
    const slot = document.createElement("div");
    slot.className = "letter-slot";
    slot.style.setProperty("--slot-index", String(idx));

    if (idx < state.letterIndex) {
      slot.textContent = formatLetter(letter, state.activeWordCase);
      slot.classList.add("is-filled");
    } else if (idx === state.letterIndex && !state.isCompleted) {
      slot.classList.add("is-active");
    }

    if (state.isCompleted) {
      slot.textContent = formatLetter(letter, state.activeWordCase);
      slot.classList.add("is-complete");
    }

    letterSlotsEl.appendChild(slot);
  });
}

function renderChoices() {
  const targetLetter = Array.from(state.currentEntry.word)[state.letterIndex];
  const choices = generateLetterChoices(targetLetter, CHOICE_COUNT);

  letterChoicesEl.innerHTML = "";
  choices.forEach((letter) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.dataset.letter = letter;
    btn.textContent = formatLetter(letter, state.activeWordCase);
    btn.addEventListener("click", () => handleChoice(btn, letter));
    letterChoicesEl.appendChild(btn);
  });
}

function handleChoice(button, chosenLetter) {
  if (state.isTransitioning || state.isCompleted || button.disabled) {
    return;
  }

  const letters = Array.from(state.currentEntry.word);
  const expectedLetter = letters[state.letterIndex];

  if (chosenLetter === expectedLetter) {
    state.isTransitioning = true;
    button.classList.add("is-correct");

    // Inaktivera övriga knappar kort under övergången
    letterChoicesEl.querySelectorAll(".choice-btn").forEach((b) => {
      if (b !== button) b.disabled = true;
    });

    // Fyll i aktuell ruta direkt så kopplingen mellan knapptryck och ruta blir tydlig
    const activeSlot = letterSlotsEl.children[state.letterIndex];
    if (activeSlot) {
      activeSlot.textContent = formatLetter(expectedLetter, state.activeWordCase);
      activeSlot.classList.remove("is-active");
      activeSlot.classList.add("is-filled");
    }

    state.letterIndex += 1;

    window.setTimeout(() => {
      state.isTransitioning = false;
      if (state.letterIndex >= letters.length) {
        completeWord();
      } else {
        const nextSlot = letterSlotsEl.children[state.letterIndex];
        if (nextSlot) {
          nextSlot.classList.add("is-active");
        }
        renderChoices();
      }
    }, NEXT_LETTER_DELAY_MS);
  } else {
    // Fel val: skaka mjukt och inaktivera/tona ner knappen
    button.disabled = true;
    button.classList.add("is-wrong");

    window.setTimeout(() => {
      button.classList.remove("is-wrong");
      button.classList.add("is-disabled-wrong");
    }, WRONG_SHAKE_MS);
  }
}

function completeWord() {
  state.isCompleted = true;

  // Fira på bild och ordrutor
  imageCard.classList.remove("is-entering");
  imageCard.classList.add("is-celebrating");

  Array.from(letterSlotsEl.children).forEach((slot) => {
    slot.classList.remove("is-active");
    slot.classList.add("is-complete");
  });

  // Byt bokstavsknapparna mot firande + Nästa ord-knapp
  const phrase = CELEBRATION_PHRASES[state.phraseIndex % CELEBRATION_PHRASES.length];
  state.phraseIndex += 1;
  celebrationMessage.textContent = `${phrase} ✨`;

  letterChoicesEl.classList.add("hidden");
  celebrationPanel.classList.remove("hidden");

  confetti.burst();
}

// Händelselyssnare
caseButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.caseMode = btn.dataset.case;
    writeStorage(STORAGE_KEYS.caseMode, state.caseMode);
    updateCaseSelectorUI();
  });
});

lengthButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    startBucket(btn.dataset.length);
  });
});

backBtn.addEventListener("click", showStartScreen);
skipBtn.addEventListener("click", () => {
  if (!state.isTransitioning) {
    loadNextWord();
  }
});
nextWordBtn.addEventListener("click", loadNextWord);

// Tangentbordsstöd för dator / iPad med tangentbord
window.addEventListener("keydown", (event) => {
  if (gameView.classList.contains("hidden")) return;

  if (state.isCompleted && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    loadNextWord();
    return;
  }

  if (state.isTransitioning || state.isCompleted) return;

  const pressed = event.key.toLocaleUpperCase("sv-SE");
  if (pressed.length !== 1) return;

  const matchingBtn = Array.from(letterChoicesEl.querySelectorAll(".choice-btn")).find(
    (btn) => !btn.disabled && btn.dataset.letter === pressed
  );
  if (matchingBtn) {
    matchingBtn.click();
  }
});

// Initiera UI
updateCaseSelectorUI();
