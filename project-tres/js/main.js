/**
 * Wiring for "tres": start screen, human interactions, bot pacing and overlays.
 * Rules live in game.js, rendering in ui.js.
 */

const BOT_MOVE_DELAY_MS = 800;
const DRAW_PASS_DELAY_MS = 1200;
const DEFAULT_BOT_COUNT = 2;

const app = {
  game: null,
  botCount: DEFAULT_BOT_COUNT,
  botTimer: null,
};

function readSelectedBotCount() {
  const selected = document.querySelector('input[name="bot-count"]:checked');
  return selected ? Number(selected.value) : DEFAULT_BOT_COUNT;
}

function startGame(botCount) {
  clearTimeout(app.botTimer);
  app.botCount = botCount;
  app.game = createGame(botCount);
  closeAllOverlays();
  showScreen("game");
  renderGame(app.game);
  scheduleBotTurns();
}

function newRound() {
  startGame(app.botCount);
}

function backToStart() {
  clearTimeout(app.botTimer);
  app.game = null;
  closeAllOverlays();
  showScreen("start");
}

/** Restores keyboard focus after the hand/controls were re-rendered. */
function restoreGameFocus(hadFocusInsideGame) {
  if (!hadFocusInsideGame) return;
  const target =
    document.querySelector("#hand .card--playable:not([disabled])") ||
    document.querySelector("#controls button:not([disabled])") ||
    document.getElementById("game-screen");
  if (target && typeof target.focus === "function") {
    target.focus({ preventScroll: true });
  }
}

function focusWasInsideGame() {
  const active = document.activeElement;
  return Boolean(active && active.closest && active.closest("#game-screen"));
}

/** Bot turns run one action at a time with a visible pause between moves. */
function scheduleBotTurns() {
  clearTimeout(app.botTimer);
  const game = app.game;
  if (!game || game.phase !== PHASES.PLAYING) return;

  const player = getCurrentPlayer(game);
  if (!player.isBot) return;

  app.botTimer = setTimeout(() => {
    if (app.game !== game || game.phase !== PHASES.PLAYING) return;
    playBotTurn(game);
    renderGame(game);
    if (game.phase === PHASES.PLAYING) scheduleBotTurns();
  }, BOT_MOVE_DELAY_MS);
}

function continueAfterHumanAction() {
  if (app.game && app.game.phase === PHASES.PLAYING) {
    scheduleBotTurns();
  }
}

function handleCardClick(cardId) {
  const game = app.game;
  if (!game || game.phase !== PHASES.PLAYING) return;
  if (getCurrentPlayer(game).isBot) return;

  const hadFocus = focusWasInsideGame();
  const result = playCard(game, cardId);
  if (!result.ok) return;

  if (result.needsColor) {
    openOverlay("color-overlay");
    return;
  }

  renderGame(game);
  restoreGameFocus(hadFocus);
  continueAfterHumanAction();
}

function handleColorChoice(color) {
  const game = app.game;
  if (!game) return;
  const result = chooseColor(game, color);
  if (!result.ok) return;

  closeOverlay("color-overlay");
  renderGame(game);
  continueAfterHumanAction();
}

function handleDraw() {
  const game = app.game;
  if (!game) return;

  const hadFocus = focusWasInsideGame();
  const result = drawCard(game);
  if (!result.ok) return;

  renderGame(game);
  restoreGameFocus(hadFocus);

  if (result.card === null) {
    document.getElementById("status-text").textContent =
      "Keine Karte mehr im Nachziehstapel — dein Zug endet.";
    scheduleEndTurnAfterDraw(DRAW_PASS_DELAY_MS);
    return;
  }

  if (!result.playable) {
    document.getElementById("status-text").textContent =
      "Die gezogene Karte passt nicht — dein Zug endet.";
    scheduleEndTurnAfterDraw(DRAW_PASS_DELAY_MS);
  }
}

function scheduleEndTurnAfterDraw(delay) {
  const game = app.game;
  setTimeout(() => {
    if (app.game !== game || !game || game.phase !== PHASES.PLAYING) return;
    endTurnAfterDraw(game);
    renderGame(game);
    continueAfterHumanAction();
  }, delay);
}

function handleEndTurn() {
  const game = app.game;
  if (!game) return;
  const hadFocus = focusWasInsideGame();
  const result = endTurnAfterDraw(game);
  if (!result.ok) return;
  renderGame(game);
  restoreGameFocus(hadFocus);
  continueAfterHumanAction();
}

function handleTakePenalty() {
  const game = app.game;
  if (!game) return;
  const hadFocus = focusWasInsideGame();
  const result = takePenalty(game);
  if (!result.ok) return;
  renderGame(game);
  restoreGameFocus(hadFocus);
  continueAfterHumanAction();
}

function openRules() {
  openOverlay("rules-overlay");
}

function attachStaticListeners() {
  document.getElementById("start-button").addEventListener("click", () => {
    startGame(readSelectedBotCount());
  });
  document.getElementById("start-rules-button").addEventListener("click", openRules);
  document.getElementById("game-rules-button").addEventListener("click", openRules);
  document.getElementById("new-round-button").addEventListener("click", newRound);
  document.getElementById("change-players-button").addEventListener("click", backToStart);

  document.querySelectorAll("[data-close-overlay]").forEach((button) => {
    button.addEventListener("click", () => {
      closeOverlay(button.getAttribute("data-close-overlay"));
    });
  });

  document.getElementById("rules-overlay").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeOverlay("rules-overlay");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeOverlay("rules-overlay");
  });

  // Expose handlers used by inline onclick attributes in templates.
  window.handleCardClick = handleCardClick;
  window.handleColorChoice = handleColorChoice;
  window.handleDraw = handleDraw;
  window.handleEndTurn = handleEndTurn;
  window.handleTakePenalty = handleTakePenalty;
}

attachStaticListeners();
renderColorChoices();
showScreen("start");
