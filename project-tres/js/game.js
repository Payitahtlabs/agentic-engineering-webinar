/**
 * Game rules for "tres".
 * State lives in one plain object. Functions mutate the state and return a
 * small result object; rendering lives in ui.js, wiring in main.js.
 * No DOM access in this file.
 */

const HAND_SIZE = 7;
const MIN_BOTS = 1;
const MAX_BOTS = 3;
const HUMAN_PLAYER_INDEX = 0;
const BOT_NAMES = ["Bot 1", "Bot 2", "Bot 3"];
const TRES_HAND_SIZE = 1;
const TRES_PENALTY_CARDS = 2;

const BOT_ACTION_PRIORITY = Object.freeze([
  CARD_TYPES.DRAW_TWO,
  CARD_TYPES.SKIP,
  CARD_TYPES.REVERSE,
]);

const PHASES = Object.freeze({
  PLAYING: "playing",
  ROUND_OVER: "round-over",
});

const DIFFICULTIES = Object.freeze({
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
});

const DEFAULT_DIFFICULTY = DIFFICULTIES.MEDIUM;

const DIFFICULTY_INFO = Object.freeze({
  [DIFFICULTIES.EASY]: { label: "Leicht" },
  [DIFFICULTIES.MEDIUM]: { label: "Mittel" },
  [DIFFICULTIES.HARD]: { label: "Schwer" },
});

/** Hard bots attack the next player once they are this close to winning. */
const HARD_ATTACK_HAND_SIZE = 2;

/** Falls back to the default for unknown values, e.g. from stale markup. */
function normalizeDifficulty(value) {
  return DIFFICULTY_INFO[value] ? value : DEFAULT_DIFFICULTY;
}

function difficultyLabel(value) {
  return DIFFICULTY_INFO[normalizeDifficulty(value)].label;
}

/**
 * Creates a fresh round: shuffled deck, 7 cards per player and an open
 * starting card that is guaranteed to be a number card.
 */
function createGame(botCount, difficulty) {
  const count = Math.min(MAX_BOTS, Math.max(MIN_BOTS, Number(botCount) || 2));
  const players = [
    { id: "human", name: "Du", isBot: false, hand: [] },
  ];
  for (let i = 0; i < count; i += 1) {
    players.push({ id: `bot-${i + 1}`, name: BOT_NAMES[i], isBot: true, hand: [] });
  }

  let deck = shuffled(createDeck());
  let startCard = null;
  while (startCard === null || startCard.type !== CARD_TYPES.NUMBER) {
    startCard = deck.pop();
    if (startCard.type !== CARD_TYPES.NUMBER) {
      deck.push(startCard);
      deck = shuffled(deck);
      startCard = null;
    }
  }

  for (const player of players) {
    for (let i = 0; i < HAND_SIZE; i += 1) {
      player.hand.push(deck.pop());
    }
  }

  return {
    players,
    difficulty: normalizeDifficulty(difficulty),
    drawPile: deck,
    discardPile: [startCard],
    currentColor: startCard.color,
    currentPlayerIndex: HUMAN_PLAYER_INDEX,
    direction: 1,
    pendingDraw: 0,
    pendingTopType: null,
    phase: PHASES.PLAYING,
    winnerIndex: null,
    hasDrawnThisTurn: false,
    drawnCardId: null,
    selectedWildCardId: null,
    tres: null,
    lastAction: "",
    actionHistory: [],
  };
}

function getCurrentPlayer(state) {
  return state.players[state.currentPlayerIndex];
}

function getTopCard(state) {
  return state.discardPile[state.discardPile.length - 1];
}

function nextPlayerIndex(state, steps) {
  const count = state.players.length;
  return ((state.currentPlayerIndex + state.direction * steps) % count + count) % count;
}

function advanceTurn(state, steps) {
  state.currentPlayerIndex = nextPlayerIndex(state, steps);
  state.hasDrawnThisTurn = false;
  state.drawnCardId = null;
}

function isWildCard(card) {
  return card.type === CARD_TYPES.WILD || card.type === CARD_TYPES.WILD_DRAW_FOUR;
}

/** During an open penalty only equal or higher draw cards may be stacked. */
function canStackCard(state, card) {
  if (!isDrawCard(card)) return false;
  if (state.pendingTopType === CARD_TYPES.WILD_DRAW_FOUR) {
    return card.type === CARD_TYPES.WILD_DRAW_FOUR;
  }
  return true;
}

/** A card may be played given the top card, current color and open penalty. */
function isPlayable(state, card) {
  if (state.pendingDraw > 0) {
    return canStackCard(state, card);
  }

  const top = getTopCard(state);

  if (isWildCard(card)) return true;
  if (card.color === state.currentColor) return true;

  if (card.type === CARD_TYPES.NUMBER && top.type === CARD_TYPES.NUMBER) {
    return card.value === top.value;
  }

  return card.type !== CARD_TYPES.NUMBER && card.type === top.type;
}

function canPlayAnyCard(state, player) {
  return player.hand.some((card) => isPlayable(state, card));
}

function playerVerb(player, botForm, humanForm) {
  return player.isBot ? botForm : humanForm;
}

const ACTION_HISTORY_LENGTH = 2;

/** Keeps the last two actions so consecutive bot moves stay visible. */
function pushAction(state, message) {
  state.lastAction = message;
  state.actionHistory.push(message);
  if (state.actionHistory.length > ACTION_HISTORY_LENGTH) {
    state.actionHistory.shift();
  }
}

function appendToLastAction(state, suffix) {
  state.lastAction += suffix;
  if (state.actionHistory.length > 0) {
    state.actionHistory[state.actionHistory.length - 1] = state.lastAction;
  }
}

/** Status line after a card was played, e.g. "Bot 1 legt Rot 7." */
function describePlay(state, player, card, options) {
  const settings = options || {};
  const verb = playerVerb(player, "legt", "legst");
  const actionVerb =
    settings.stacked !== undefined
      ? playerVerb(player, "stapelt", "stapelst")
      : verb;
  let message = `${player.name} ${actionVerb} ${cardShortLabel(card)}`;

  if (settings.chosenColor) {
    message += ` und wählt ${COLOR_INFO[settings.chosenColor].label}`;
  }
  if (settings.stacked) {
    message += ` — ${state.pendingDraw} Strafkarten`;
  }
  if (settings.won) {
    message += ` und ${playerVerb(player, "gewinnt", "gewinnst")} die Runde`;
  }

  pushAction(state, `${message}.`);
}

/**
 * Opens the 3-second "Tres!" window for the human after the penultimate card.
 * Bots call correctly on their own and only get a status message.
 */
function openTresIfNeeded(state, playerIndex) {
  const player = state.players[playerIndex];
  if (player.hand.length !== TRES_HAND_SIZE) return;

  if (player.isBot) {
    appendToLastAction(state, ` ${player.name} ruft Tres!`);
  } else {
    state.tres = { playerIndex };
  }
}

/** One card from the draw pile; reshuffles the discard pile when empty. */
function drawOneCard(state) {
  if (state.drawPile.length === 0) {
    const topCard = state.discardPile[state.discardPile.length - 1];
    const rest = state.discardPile.slice(0, -1);
    if (rest.length === 0) return null;
    state.drawPile = shuffled(rest);
    state.discardPile = [topCard];
  }
  return state.drawPile.pop() || null;
}

function drawMany(state, player, amount) {
  const drawn = [];
  for (let i = 0; i < amount; i += 1) {
    const card = drawOneCard(state);
    if (card === null) break;
    player.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

/**
 * Plays a card for the current player.
 * Wild cards without `chosenColor` return `needsColor: true` and wait for
 * chooseColor(); everything else is resolved immediately.
 */
function playCard(state, cardId, chosenColor) {
  if (state.phase !== PHASES.PLAYING) {
    return { ok: false, reason: "round-over" };
  }
  if (state.tres !== null) {
    return { ok: false, reason: "tres-pending" };
  }
  if (state.selectedWildCardId !== null && state.selectedWildCardId !== cardId) {
    return { ok: false, reason: "color-choice-pending" };
  }

  const player = getCurrentPlayer(state);
  const playerIndex = state.currentPlayerIndex;
  const card = player.hand.find((candidate) => candidate.id === cardId);
  if (!card) {
    return { ok: false, reason: "not-in-hand" };
  }
  if (state.drawnCardId !== null && card.id !== state.drawnCardId) {
    return { ok: false, reason: "only-drawn-card" };
  }
  if (state.pendingDraw > 0 ? !canStackCard(state, card) : !isPlayable(state, card)) {
    return { ok: false, reason: "not-playable" };
  }

  if (isWildCard(card) && !PLAYABLE_COLORS.includes(chosenColor)) {
    state.selectedWildCardId = card.id;
    return { ok: true, needsColor: true, card };
  }

  const wasPenalty = state.pendingDraw > 0;
  const chosenLabel = isWildCard(card) ? chosenColor : undefined;
  state.selectedWildCardId = null;
  state.drawnCardId = null;
  state.hasDrawnThisTurn = false;

  player.hand = player.hand.filter((candidate) => candidate.id !== card.id);
  state.discardPile.push(card);
  state.currentColor = isWildCard(card) ? chosenColor : card.color;

  // Playing the last card wins immediately; an open penalty expires.
  if (player.hand.length === 0) {
    state.phase = PHASES.ROUND_OVER;
    state.winnerIndex = playerIndex;
    state.pendingDraw = 0;
    state.pendingTopType = null;
    describePlay(state, player, card, { chosenColor: chosenLabel, won: true });
    return { ok: true, card, won: true };
  }

  if (wasPenalty) {
    state.pendingDraw += drawValue(card);
    state.pendingTopType = card.type;
    describePlay(state, player, card, { chosenColor: chosenLabel, stacked: true });
    advanceTurn(state, 1);
    openTresIfNeeded(state, playerIndex);
    return { ok: true, card, stacked: true };
  }

  describePlay(state, player, card, { chosenColor: chosenLabel });

  switch (card.type) {
    case CARD_TYPES.SKIP:
      advanceTurn(state, 2);
      break;
    case CARD_TYPES.REVERSE:
      state.direction *= -1;
      advanceTurn(state, state.players.length === 2 ? 2 : 1);
      break;
    case CARD_TYPES.DRAW_TWO:
      state.pendingDraw = 2;
      state.pendingTopType = CARD_TYPES.DRAW_TWO;
      advanceTurn(state, 1);
      break;
    case CARD_TYPES.WILD_DRAW_FOUR:
      state.pendingDraw = 4;
      state.pendingTopType = CARD_TYPES.WILD_DRAW_FOUR;
      advanceTurn(state, 1);
      break;
    default:
      advanceTurn(state, 1);
      break;
  }

  openTresIfNeeded(state, playerIndex);
  return { ok: true, card };
}

/** Completes a wild card play after the color was picked. */
function chooseColor(state, color) {
  if (state.selectedWildCardId === null) {
    return { ok: false, reason: "no-wild-pending" };
  }
  if (!PLAYABLE_COLORS.includes(color)) {
    return { ok: false, reason: "invalid-color" };
  }
  const cardId = state.selectedWildCardId;
  state.selectedWildCardId = null;
  return playCard(state, cardId, color);
}

/** Human called "Tres!" in time. */
function callTres(state) {
  if (state.tres === null) return { ok: false, reason: "no-tres" };

  const player = state.players[state.tres.playerIndex];
  if (player.hand.length !== TRES_HAND_SIZE) {
    state.tres = null;
    return { ok: false, reason: "hand-changed" };
  }

  state.tres = null;
  pushAction(state, "Tres! richtig gerufen.");
  return { ok: true };
}

/** Countdown ran out: the human draws the penalty cards. */
function failTres(state) {
  if (state.tres === null) return { ok: false, reason: "no-tres" };

  const player = state.players[state.tres.playerIndex];
  state.tres = null;
  const drawn = drawMany(state, player, TRES_PENALTY_CARDS);
  pushAction(state, `Tres! vergessen — ${drawn.length} Strafkarten.`);
  return { ok: true, drawn };
}

/**
 * Draws one card. Only allowed without an open penalty and when no card in
 * hand is playable. Returns whether the drawn card may be played immediately.
 */
function drawCard(state) {
  if (state.phase !== PHASES.PLAYING) return { ok: false, reason: "round-over" };
  if (state.tres !== null) return { ok: false, reason: "tres-pending" };
  if (state.selectedWildCardId !== null) return { ok: false, reason: "color-choice-pending" };
  if (state.pendingDraw > 0) return { ok: false, reason: "penalty-open" };
  if (state.hasDrawnThisTurn) return { ok: false, reason: "already-drawn" };

  const player = getCurrentPlayer(state);
  if (canPlayAnyCard(state, player)) return { ok: false, reason: "must-play" };

  const card = drawOneCard(state);
  state.hasDrawnThisTurn = true;

  if (card === null) {
    state.drawnCardId = null;
    pushAction(
      state,
      `${player.name} ${playerVerb(player, "findet", "findest")} keine Karte zum Ziehen.`
    );
    return { ok: true, card: null, playable: false };
  }

  player.hand.push(card);
  pushAction(
    state,
    `${player.name} ${playerVerb(player, "zieht", "ziehst")} eine Karte.`
  );
  const playable = isPlayable(state, card);
  state.drawnCardId = playable ? card.id : null;
  return { ok: true, card, playable };
}

/** Ends the turn after drawing a card that cannot be played. */
function endTurnAfterDraw(state) {
  if (state.tres !== null) return { ok: false, reason: "tres-pending" };
  if (!state.hasDrawnThisTurn) return { ok: false, reason: "no-draw" };
  advanceTurn(state, 1);
  return { ok: true };
}

/** The player takes the accumulated penalty cards and the turn ends. */
function takePenalty(state) {
  if (state.phase !== PHASES.PLAYING) return { ok: false, reason: "round-over" };
  if (state.tres !== null) return { ok: false, reason: "tres-pending" };
  if (state.selectedWildCardId !== null) return { ok: false, reason: "color-choice-pending" };
  if (state.pendingDraw === 0) return { ok: false, reason: "no-penalty" };

  const player = getCurrentPlayer(state);
  const amount = state.pendingDraw;
  const drawn = drawMany(state, player, amount);

  pushAction(
    state,
    `${player.name} ${playerVerb(player, "nimmt", "nimmst")} ${drawn.length} Strafkarten auf.`
  );
  state.pendingDraw = 0;
  state.pendingTopType = null;
  advanceTurn(state, 1);

  return { ok: true, drawn, amount };
}

/** Most frequent color in the bot's own hand, used as its wild choice. */
function pickBotColor(player) {
  const counts = {};
  for (const color of PLAYABLE_COLORS) counts[color] = 0;
  for (const card of player.hand) {
    if (counts[card.color] !== undefined) counts[card.color] += 1;
  }
  let best = PLAYABLE_COLORS[0];
  for (const color of PLAYABLE_COLORS) {
    if (counts[color] > counts[best]) best = color;
  }
  return best;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

/** Wild color: random on easy, the most frequent own color otherwise. */
function chooseBotColor(state, player) {
  if (state.difficulty === DIFFICULTIES.EASY) {
    return randomItem(PLAYABLE_COLORS);
  }
  return pickBotColor(player);
}

/**
 * Medium heuristic: play a non-wild action card first, then a number card in
 * the color the bot holds most, and keep wild cards as the last resort.
 */
function chooseMediumBotCard(player, playable) {
  const actionCards = playable.filter(
    (card) => !isWildCard(card) && card.type !== CARD_TYPES.NUMBER
  );
  if (actionCards.length > 0) {
    return actionCards
      .slice()
      .sort(
        (a, b) =>
          BOT_ACTION_PRIORITY.indexOf(a.type) - BOT_ACTION_PRIORITY.indexOf(b.type)
      )[0];
  }

  const numberCards = playable.filter((card) => card.type === CARD_TYPES.NUMBER);
  if (numberCards.length > 0) {
    const favoriteColor = pickBotColor(player);
    const favoriteColorCards = numberCards.filter(
      (card) => card.color === favoriteColor
    );
    return (favoriteColorCards.length > 0 ? favoriteColorCards : numberCards)[0];
  }

  return playable[0];
}

/**
 * Hard heuristic: attack the next player with a draw-two or skip while they
 * are close to winning, otherwise keep action cards for later and play
 * number cards. Wild draw four is reserved for hopeless hands or a target
 * that is about to win. Only public information is used (own hand and the
 * number of cards the other players hold).
 */
function chooseHardBotCard(state, player, playable) {
  const target = state.players[nextPlayerIndex(state, 1)];
  const targetIsClose = target.hand.length <= HARD_ATTACK_HAND_SIZE;

  if (targetIsClose) {
    const attackCards = playable
      .filter(
        (card) => card.type === CARD_TYPES.DRAW_TWO || card.type === CARD_TYPES.SKIP
      )
      .sort(
        (a, b) =>
          BOT_ACTION_PRIORITY.indexOf(a.type) - BOT_ACTION_PRIORITY.indexOf(b.type)
      );
    if (attackCards.length > 0) return attackCards[0];

    const wildDrawFour = playable.find(
      (card) => card.type === CARD_TYPES.WILD_DRAW_FOUR
    );
    if (wildDrawFour) return wildDrawFour;
  }

  const numberCards = playable.filter((card) => card.type === CARD_TYPES.NUMBER);
  if (numberCards.length > 0) {
    const favoriteColor = pickBotColor(player);
    const favoriteColorCards = numberCards.filter(
      (card) => card.color === favoriteColor
    );
    return (favoriteColorCards.length > 0 ? favoriteColorCards : numberCards)[0];
  }

  const actionCards = playable.filter(
    (card) => !isWildCard(card) && card.type !== CARD_TYPES.NUMBER
  );
  if (actionCards.length > 0) {
    return actionCards
      .slice()
      .sort(
        (a, b) =>
          BOT_ACTION_PRIORITY.indexOf(a.type) - BOT_ACTION_PRIORITY.indexOf(b.type)
      )[0];
  }

  const plainWild = playable.find((card) => card.type === CARD_TYPES.WILD);
  if (plainWild) return plainWild;

  return playable[0];
}

function chooseBotCard(state, player, playable) {
  if (state.difficulty === DIFFICULTIES.EASY) {
    return randomItem(playable);
  }
  if (state.difficulty === DIFFICULTIES.HARD) {
    return chooseHardBotCard(state, player, playable);
  }
  return chooseMediumBotCard(player, playable);
}

/**
 * Plan rule: always stack when possible and prefer draw two over wild draw
 * four. Easy picks randomly among the equally strong stackable cards.
 */
function chooseStackCard(state, stackable) {
  const sorted = stackable.slice().sort((a, b) => drawValue(a) - drawValue(b));
  if (state.difficulty === DIFFICULTIES.EASY) {
    const lowestValue = drawValue(sorted[0]);
    return randomItem(sorted.filter((card) => drawValue(card) === lowestValue));
  }
  return sorted[0];
}

/**
 * Performs exactly one bot action. main.js calls this repeatedly with a
 * visible delay between turns.
 */
function playBotTurn(state) {
  if (state.phase !== PHASES.PLAYING) return { ok: false, reason: "round-over" };
  if (state.tres !== null) return { ok: false, reason: "tres-pending" };
  const player = getCurrentPlayer(state);
  if (!player.isBot) return { ok: false, reason: "not-a-bot" };

  if (state.pendingDraw > 0) {
    const stackable = player.hand.filter((card) => canStackCard(state, card));

    if (stackable.length > 0) {
      const card = chooseStackCard(state, stackable);
      const color = isWildCard(card) ? chooseBotColor(state, player) : undefined;
      return playCard(state, card.id, color);
    }

    const result = takePenalty(state);
    return { ...result, action: "penalty" };
  }

  const playable = player.hand.filter((card) => isPlayable(state, card));
  if (playable.length > 0) {
    const card = chooseBotCard(state, player, playable);
    const color = isWildCard(card) ? chooseBotColor(state, player) : undefined;
    return playCard(state, card.id, color);
  }

  const drawResult = drawCard(state);
  if (drawResult.card && drawResult.playable) {
    const color = isWildCard(drawResult.card)
      ? chooseBotColor(state, player)
      : undefined;
    const playResult = playCard(state, drawResult.card.id, color);
    return { ...playResult, action: "draw-and-play" };
  }

  endTurnAfterDraw(state);
  return { ...drawResult, action: "draw-and-pass" };
}
