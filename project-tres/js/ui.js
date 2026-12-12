/**
 * Rendering for "tres".
 * Every function returns HTML markup or writes it into a mount point.
 * Game rules are not implemented here — only presentation.
 */

const CARD_BACK_FAN_LIMIT = 7;

function escapeForAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function cardCornerLabel(card) {
  if (card.type === CARD_TYPES.NUMBER) return String(card.value);
  return cardFaceValue(card);
}

/**
 * Card markup. Interactive hand cards are <button>s; the discard pile uses
 * a plain <div>, hence the options.
 */
function renderCard(card, options) {
  const settings = options || {};
  const isButton = settings.tag !== "div";
  const isPlayable = Boolean(settings.playable);
  const isDisabled = settings.disabled !== false;
  const tag = isButton ? "button" : "div";
  const classes = [
    "card",
    `card--${card.color}`,
    `card--type-${card.type}`,
    isPlayable ? "card--playable" : "",
    isDisabled && isButton ? "card--disabled" : "",
    settings.className || "",
  ]
    .filter(Boolean)
    .join(" ");
  const attributes = [
    `class="${classes}"`,
    `aria-label="${escapeForAttribute(cardAriaLabel(card))}"`,
  ];

  if (isButton) {
    attributes.push('type="button"');
    attributes.push(isDisabled ? "disabled" : "");
    if (settings.onClick && !isDisabled) {
      attributes.push(`onclick="${escapeForAttribute(settings.onClick)}"`);
    }
  }

  const colorInfo = COLOR_INFO[card.color];
  const face = cardFaceValue(card);

  return `
    <${tag} ${attributes.filter(Boolean).join(" ")}>
      <span class="card__corner" aria-hidden="true">${cardCornerLabel(card)}</span>
      <span class="card__face" aria-hidden="true">${face}</span>
      <span class="card__mark" aria-hidden="true">${colorInfo.symbol}</span>
    </${tag}>
  `;
}

function renderCardBack() {
  return `
    <div class="card card--back" aria-hidden="true">
      <span class="card__back-mark">tres</span>
    </div>
  `;
}

function cardCountLabel(count) {
  return count === 1 ? "1 Karte" : `${count} Karten`;
}

function renderOpponent(player, isActive) {
  const fanCount = Math.min(player.hand.length, CARD_BACK_FAN_LIMIT);
  const backs = Array.from({ length: fanCount }, () => renderCardBack()).join("");

  return `
    <article class="opponent${isActive ? " opponent--active" : ""}">
      <div class="opponent__meta">
        <span class="opponent__name">${player.name}</span>
        <span class="opponent__count">${cardCountLabel(player.hand.length)}</span>
        ${isActive ? '<span class="opponent__turn">am Zug</span>' : ""}
      </div>
      <div class="opponent__fan">${backs}</div>
    </article>
  `;
}

function renderOpponents(state) {
  return state.players
    .filter((player) => player.isBot)
    .map((player) => {
      const isActive =
        state.phase === PHASES.PLAYING && state.players[state.currentPlayerIndex] === player;
      return renderOpponent(player, isActive);
    })
    .join("");
}

function renderColorChip(color) {
  const info = COLOR_INFO[color];
  return `
    <span class="color-chip__label">Aktuelle Farbe</span>
    <span class="color-chip color-chip--${color}">
      <span class="color-chip__symbol" aria-hidden="true">${info.symbol}</span>
      ${info.label}
    </span>
  `;
}

function renderHand(state) {
  const human = state.players[HUMAN_PLAYER_INDEX];
  const isHumanTurn =
    state.phase === PHASES.PLAYING &&
    state.players[state.currentPlayerIndex] === human;
  const isTresPending = Boolean(state.tres);

  return sortHandForDisplay(human.hand)
    .map((card) => {
      const onlyDrawnCardAllowed =
        state.drawnCardId !== null && card.id !== state.drawnCardId;
      const playable =
        isHumanTurn &&
        !isTresPending &&
        !onlyDrawnCardAllowed &&
        isPlayable(state, card);
      return renderCard(card, {
        playable,
        disabled: !playable,
        onClick: `handleCardClick('${card.id}')`,
      });
    })
    .join("");
}

function renderControls(state) {
  if (state.phase !== PHASES.PLAYING) return "";
  if (state.tres) return "";

  const human = state.players[HUMAN_PLAYER_INDEX];
  const isHumanTurn = state.players[state.currentPlayerIndex] === human;
  if (!isHumanTurn) {
    return '<p class="controls__hint">Bitte warten — ein Bot ist am Zug.</p>';
  }

  if (state.pendingDraw > 0) {
    return `
      <button class="btn btn--danger" type="button" onclick="handleTakePenalty()">
        Strafe aufnehmen (${state.pendingDraw} Karten)
      </button>
      <p class="controls__hint">Oder lege eine passende Zieh-Karte zum Stapeln.</p>
    `;
  }

  const canDraw =
    !state.hasDrawnThisTurn && !canPlayAnyCard(state, human);
  const drawButton = `
    <button class="btn btn--primary" type="button" onclick="handleDraw()" ${canDraw ? "" : "disabled"}>
      Karte ziehen
    </button>
  `;
  const endTurnButton = state.drawnCardId
    ? '<button class="btn btn--ghost" type="button" onclick="handleEndTurn()">Zug beenden</button>'
    : "";

  return `${drawButton}${endTurnButton}`;
}

function buildStatusText(state) {
  const history =
    state.actionHistory && state.actionHistory.length > 0
      ? state.actionHistory.join(" ")
      : state.lastAction;

  if (state.phase === PHASES.ROUND_OVER) {
    if (history) return history;
    return state.winnerIndex === HUMAN_PLAYER_INDEX
      ? "Du hast gewonnen!"
      : `${state.players[state.winnerIndex].name} gewinnt.`;
  }

  const player = getCurrentPlayer(state);
  let turnText;

  if (state.tres) {
    turnText = "Ruf jetzt „Tres!“ — sonst 2 Strafkarten.";
  } else if (state.pendingDraw > 0) {
    turnText = player.isBot
      ? `${player.name} reagiert auf ${state.pendingDraw} Strafkarten …`
      : `Offene Strafe: ${state.pendingDraw} Karten. Stapel eine Zieh-Karte oder nimm die Strafe auf.`;
  } else if (player.isBot) {
    turnText = `${player.name} ist dran …`;
  } else if (state.drawnCardId) {
    turnText = "Die gezogene Karte passt. Lege sie oder beende deinen Zug.";
  } else {
    turnText = "Du bist dran.";
  }

  return history ? `${history} ${turnText}` : turnText;
}

function renderTresBanner(state) {
  const banner = document.getElementById("tres-banner");
  const isOpen = Boolean(state.tres);
  banner.hidden = !isOpen;
  document
    .getElementById("game-screen")
    .classList.toggle("game-screen--tres-open", isOpen);
  if (isOpen) {
    const button = document.getElementById("tres-button");
    if (button && document.activeElement !== button) {
      button.focus({ preventScroll: true });
    }
  }
}

function updateTresCountdown(remainingMs) {
  const countdown = document.getElementById("tres-countdown");
  const progress = document.getElementById("tres-progress");
  if (countdown) {
    countdown.textContent = `${Math.max(0, Math.ceil(remainingMs / 1000))} s`;
  }
  if (progress) {
    const ratio = Math.max(0, Math.min(1, remainingMs / 3000));
    progress.style.transform = `scaleX(${ratio})`;
  }
}

function renderWinner(state) {
  const overlay = document.getElementById("winner-overlay");
  const title = document.getElementById("winner-title");
  const hint = document.getElementById("winner-hint");

  const humanWon = state.winnerIndex === HUMAN_PLAYER_INDEX;
  title.textContent = humanWon ? "Du hast gewonnen!" : `${state.players[state.winnerIndex].name} gewinnt.`;
  hint.textContent = humanWon
    ? "Alle Karten losgeworden — stark gespielt."
    : "Knapp verloren? Direkt noch eine Runde.";

  overlay.hidden = false;
  const firstButton = overlay.querySelector("button");
  if (firstButton) firstButton.focus();
}

/** Renders the whole game screen from state. */
function renderGame(state) {
  document.getElementById("opponents").innerHTML = renderOpponents(state);

  const drawPile = document.getElementById("draw-pile");
  drawPile.innerHTML = renderCardBack();
  document.getElementById("draw-pile-label").textContent =
    `Nachziehstapel · ${state.drawPile.length}`;

  const topCard = getTopCard(state);
  document.getElementById("discard-pile").innerHTML =
    renderCard(topCard, { tag: "div" }) +
    `<span class="visually-hidden">Oberste Ablagekarte: ${cardAriaLabel(topCard)}</span>`;

  document.getElementById("current-color").innerHTML = renderColorChip(state.currentColor);
  document.getElementById("direction").textContent =
    state.direction === 1
      ? "Richtung: im Uhrzeigersinn ↻"
      : "Richtung: gegen den Uhrzeigersinn ↺";

  const human = state.players[HUMAN_PLAYER_INDEX];
  document.getElementById("hand").innerHTML = renderHand(state);
  document.getElementById("hand-count").textContent = cardCountLabel(human.hand.length);
  document.getElementById("controls").innerHTML = renderControls(state);
  document.getElementById("bot-level-text").textContent =
    `Bots: ${difficultyLabel(state.difficulty)}`;
  document.getElementById("status-text").textContent = buildStatusText(state);
  renderTresBanner(state);

  const winnerOverlay = document.getElementById("winner-overlay");
  if (state.phase === PHASES.ROUND_OVER) {
    if (winnerOverlay.hidden) renderWinner(state);
  } else {
    winnerOverlay.hidden = true;
  }
}

function renderColorChoices() {
  document.getElementById("color-choice").innerHTML = PLAYABLE_COLORS.map((color) => {
    const info = COLOR_INFO[color];
    return `
      <button class="color-button color-button--${color}" type="button" onclick="handleColorChoice('${color}')">
        <span class="color-button__symbol" aria-hidden="true">${info.symbol}</span>
        ${info.label}
      </button>
    `;
  }).join("");
}

function showScreen(screenName) {
  document.getElementById("start-screen").hidden = screenName !== "start";
  document.getElementById("game-screen").hidden = screenName !== "game";
}

function openOverlay(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.hidden = false;
  const focusTarget = overlay.querySelector("button");
  if (focusTarget) focusTarget.focus();
}

function closeOverlay(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.hidden = true;
}

function closeAllOverlays() {
  ["rules-overlay", "color-overlay", "winner-overlay"].forEach(closeOverlay);
}
