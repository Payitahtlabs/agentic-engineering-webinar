/**
 * Card data for "tres".
 * Pure data + deck helpers. No DOM access in this file.
 */

const COLORS = Object.freeze({
  RED: "red",
  YELLOW: "yellow",
  GREEN: "green",
  BLUE: "blue",
  WILD: "wild",
});

const PLAYABLE_COLORS = Object.freeze([
  COLORS.RED,
  COLORS.YELLOW,
  COLORS.GREEN,
  COLORS.BLUE,
]);

const CARD_TYPES = Object.freeze({
  NUMBER: "number",
  SKIP: "skip",
  REVERSE: "reverse",
  DRAW_TWO: "draw-two",
  WILD: "wild",
  WILD_DRAW_FOUR: "wild-draw-four",
});

// Visual identity per color: own symbol + short label (color is never the only cue).
const COLOR_INFO = Object.freeze({
  [COLORS.RED]: { label: "Rot", symbol: "▲", short: "R" },
  [COLORS.YELLOW]: { label: "Gelb", symbol: "●", short: "G" },
  [COLORS.GREEN]: { label: "Grün", symbol: "■", short: "G" },
  [COLORS.BLUE]: { label: "Blau", symbol: "◆", short: "B" },
  [COLORS.WILD]: { label: "Bunt", symbol: "✦", short: "W" },
});

// Display order for sorting the human hand.
const COLOR_SORT_ORDER = Object.freeze([
  COLORS.RED,
  COLORS.YELLOW,
  COLORS.GREEN,
  COLORS.BLUE,
  COLORS.WILD,
]);

const TYPE_SORT_ORDER = Object.freeze([
  CARD_TYPES.NUMBER,
  CARD_TYPES.SKIP,
  CARD_TYPES.REVERSE,
  CARD_TYPES.DRAW_TWO,
  CARD_TYPES.WILD,
  CARD_TYPES.WILD_DRAW_FOUR,
]);

const DECK_NUMBER_VALUES = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9]);
const NUMBER_OF_COPIES = 2;
const WILD_COPIES = 4;

/** SVG-free display token for a card (value, symbol or "+2"). */
function cardFaceValue(card) {
  switch (card.type) {
    case CARD_TYPES.SKIP:
      return "⊘";
    case CARD_TYPES.REVERSE:
      return "⇄";
    case CARD_TYPES.DRAW_TWO:
      return "+2";
    case CARD_TYPES.WILD:
      return "✦";
    case CARD_TYPES.WILD_DRAW_FOUR:
      return "+4";
    default:
      return String(card.value);
  }
}

function cardTypeLabel(card) {
  switch (card.type) {
    case CARD_TYPES.SKIP:
      return "Aussetzen";
    case CARD_TYPES.REVERSE:
      return "Richtungswechsel";
    case CARD_TYPES.DRAW_TWO:
      return "Zieh zwei";
    case CARD_TYPES.WILD:
      return "Farbwahl";
    case CARD_TYPES.WILD_DRAW_FOUR:
      return "Farbwahl, zieh vier";
    default:
      return String(card.value);
  }
}

/** Accessible label, e.g. "Rote 7" or "Bunte Aussetzen". */
function cardAriaLabel(card) {
  const colorLabel = COLOR_INFO[card.color].label;
  const typeLabel = cardTypeLabel(card);
  if (card.type === CARD_TYPES.NUMBER) {
    return `${colorLabel}e ${typeLabel}`;
  }
  if (card.type === CARD_TYPES.WILD || card.type === CARD_TYPES.WILD_DRAW_FOUR) {
    return `Bunte Karte: ${typeLabel}`;
  }
  return `${colorLabel}e ${typeLabel}`;
}

/** Short label for status messages, e.g. "Rot 7", "Gelb Aussetzen", "Bunt +4". */
function cardShortLabel(card) {
  const colorLabel = COLOR_INFO[card.color].label;
  switch (card.type) {
    case CARD_TYPES.NUMBER:
      return `${colorLabel} ${card.value}`;
    case CARD_TYPES.SKIP:
      return `${colorLabel} Aussetzen`;
    case CARD_TYPES.REVERSE:
      return `${colorLabel} Richtungswechsel`;
    case CARD_TYPES.DRAW_TWO:
      return `${colorLabel} +2`;
    case CARD_TYPES.WILD:
      return "Bunt";
    case CARD_TYPES.WILD_DRAW_FOUR:
      return "Bunt +4";
    default:
      return cardAriaLabel(card);
  }
}

/** True when a card counts toward an open draw penalty. */
function isDrawCard(card) {
  return card.type === CARD_TYPES.DRAW_TWO || card.type === CARD_TYPES.WILD_DRAW_FOUR;
}

function drawValue(card) {
  return card.type === CARD_TYPES.WILD_DRAW_FOUR ? 4 : 2;
}

function makeNumberCard(color, value, copy) {
  return {
    id: `${color}-number-${value}-${copy}`,
    color,
    type: CARD_TYPES.NUMBER,
    value,
  };
}

function makeActionCard(color, type, copy) {
  return {
    id: `${color}-${type}-${copy}`,
    color,
    type,
    value: null,
  };
}

/** Builds the full 108-card deck: 0 once, 1-9 twice, actions twice, wilds 4x. */
function createDeck() {
  const deck = [];

  for (const color of PLAYABLE_COLORS) {
    deck.push(makeNumberCard(color, 0, "a"));
    for (const value of DECK_NUMBER_VALUES) {
      for (let copy = 0; copy < NUMBER_OF_COPIES; copy += 1) {
        deck.push(makeNumberCard(color, value, copy === 0 ? "a" : "b"));
      }
    }
    for (const type of [CARD_TYPES.SKIP, CARD_TYPES.REVERSE, CARD_TYPES.DRAW_TWO]) {
      for (let copy = 0; copy < NUMBER_OF_COPIES; copy += 1) {
        deck.push(makeActionCard(color, type, copy === 0 ? "a" : "b"));
      }
    }
  }

  for (let copy = 0; copy < WILD_COPIES; copy += 1) {
    deck.push({
      id: `wild-${CARD_TYPES.WILD}-${copy}`,
      color: COLORS.WILD,
      type: CARD_TYPES.WILD,
      value: null,
    });
    deck.push({
      id: `wild-${CARD_TYPES.WILD_DRAW_FOUR}-${copy}`,
      color: COLORS.WILD,
      type: CARD_TYPES.WILD_DRAW_FOUR,
      value: null,
    });
  }

  return deck;
}

/** Fisher-Yates shuffle. Returns a new array, input stays untouched. */
function shuffled(cards) {
  const result = cards.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Human hand ordering: color (red, yellow, green, blue, wild), then type, then value. */
function sortHandForDisplay(hand) {
  return hand.slice().sort((a, b) => {
    const colorDiff =
      COLOR_SORT_ORDER.indexOf(a.color) - COLOR_SORT_ORDER.indexOf(b.color);
    if (colorDiff !== 0) return colorDiff;

    const typeDiff = TYPE_SORT_ORDER.indexOf(a.type) - TYPE_SORT_ORDER.indexOf(b.type);
    if (typeDiff !== 0) return typeDiff;

    return (a.value ?? 0) - (b.value ?? 0);
  });
}
