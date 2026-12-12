/**
 * Wiring for "tres": start screen, human interactions, bot pacing and overlays.
 * Rules live in game.js, rendering in ui.js.
 */

const BOT_MOVE_DELAY_MS = 800;
const DRAW_PASS_DELAY_MS = 1200;
const DEFAULT_BOT_COUNT = 2;
const TRES_WINDOW_MS = 3000;
const TRES_TICK_MS = 100;

const app = {
  game: null,
  botCount: DEFAULT_BOT_COUNT,
  difficulty: DEFAULT_DIFFICULTY,
  botTimer: null,
  tresTimer: null,
  tresTick: null,
};

function readSelectedBotCount() {
  const selected = document.querySelector('input[name="bot-count"]:checked');
  return selected ? Number(selected.value) : DEFAULT_BOT_COUNT;
}

function readSelectedDifficulty() {
  const selected = document.querySelector('input[name="bot-level"]:checked');
  return selected ? selected.value : DEFAULT_DIFFICULTY;
}

function startGame(botCount, difficulty) {
  clearTimeout(app.botTimer);
  clearTresWatchers();
  app.botCount = botCount;
  app.difficulty = normalizeDifficulty(difficulty);
  app.game = createGame(botCount, app.difficulty);
  closeAllOverlays();
  showScreen("game");
  renderGame(app.game);
  scheduleBotTurns();
}

function newRound() {
  startGame(app.botCount, app.difficulty);
}

function backToStart() {
  clearTimeout(app.botTimer);
  clearTresWatchers();
  app.game = null;
  closeAllOverlays();
  showScreen("start");
}

/** Leaves the running round after a short confirmation. */
function handleQuitGame() {
  if (!app.game) return;
  if (!window.confirm("Runde wirklich abbrechen?")) return;
  backToStart();
}

/** Restores keyboard focus after the hand/controls were re-rendered. */
function restoreGameFocus(hadFocusInsideGame) {
  if (!hadFocusInsideGame) return;
  const target =
    document.querySelector("#hand .card--playable:not([disabled])") ||
    document.querySelector("#controls button:not([disabled])") ||
    document.getElementById("status-text") ||
    document.getElementById("game-screen");
  if (target && typeof target.focus === "function") {
    target.focus({ preventScroll: true });
  }
}

function focusWasInsideGame() {
  const active = document.activeElement;
  return Boolean(active && active.closest && active.closest("#game-screen"));
}

function clearTresWatchers() {
  clearTimeout(app.tresTimer);
  clearInterval(app.tresTick);
  app.tresTimer = null;
  app.tresTick = null;
}

/** Starts the 3-second countdown once the human reaches one card. */
function startTresWatchers() {
  const game = app.game;
  if (!game || !game.tres || app.tresTimer) return;

  const deadline = Date.now() + TRES_WINDOW_MS;
  updateTresCountdown(TRES_WINDOW_MS);
  app.tresTick = setInterval(() => {
    updateTresCountdown(deadline - Date.now());
  }, TRES_TICK_MS);

  const button = document.getElementById("tres-button");
  if (button) button.focus({ preventScroll: true });

  app.tresTimer = setTimeout(() => {
    if (app.game !== game || !game.tres) return;
    failTres(game);
    clearTresWatchers();
    renderGame(game);
    restoreGameFocus(true);
    continueAfterHumanAction();
  }, TRES_WINDOW_MS);
}

function handleTresCall() {
  const game = app.game;
  if (!game || !game.tres) return;

  const result = callTres(game);
  if (!result.ok) {
    clearTresWatchers();
    renderGame(game);
    return;
  }

  clearTresWatchers();
  renderGame(game);
  restoreGameFocus(true);
  continueAfterHumanAction();
}

/** Bot turns run one action at a time with a visible pause between moves. */
function scheduleBotTurns() {
  clearTimeout(app.botTimer);
  const game = app.game;
  if (!game || game.phase !== PHASES.PLAYING) return;
  if (game.tres) return;

  const player = getCurrentPlayer(game);
  if (!player.isBot) return;

  app.botTimer = setTimeout(() => {
    if (app.game !== game || game.phase !== PHASES.PLAYING) return;
    if (game.tres) return;
    playBotTurn(game);
    renderGame(game);
    if (game.phase === PHASES.PLAYING) scheduleBotTurns();
  }, BOT_MOVE_DELAY_MS);
}

function continueAfterHumanAction() {
  const game = app.game;
  if (!game || game.phase !== PHASES.PLAYING) return;
  if (game.tres) {
    startTresWatchers();
    return;
  }
  scheduleBotTurns();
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
    startGame(readSelectedBotCount(), readSelectedDifficulty());
  });
  document.getElementById("start-rules-button").addEventListener("click", openRules);
  document.getElementById("game-rules-button").addEventListener("click", openRules);
  document.getElementById("quit-game-button").addEventListener("click", handleQuitGame);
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
  window.handleTresCall = handleTresCall;
}

attachStaticListeners();
renderColorChoices();
showScreen("start");
