(function () {
  "use strict";

  const CARDS = [
    { id: "fish", name: "Peixe", description: "+15 felicidade" },
    { id: "yarn", name: "Brincadeira", description: "+10 e uma carta" },
    { id: "nap", name: "Soneca", description: "+1 turno" },
    { id: "purr", name: "Ronronar", description: "Dobra o combo" }
  ];
  const CUSTOMERS = [
    { name: "Mingau quer um pouco de carinho", cat: "cat_ginger" },
    { name: "Pipoca adora uma brincadeira", cat: "cat_calico" },
    { name: "Nuvem está pronta para ronronar", cat: "cat_siamese" },
    { name: "Algodão procura um lugar macio", cat: "cat_white" }
  ];
  let turns;
  let happiness;
  let hand;
  let selected = new Set();
  let bonusCards = 0;
  let ended = false;
  let handElement;
  let clickHandler;
  let playButton;
  let playHandler;

  function drawHand(size) {
    return Array.from({ length: size }, function () {
      return CARDS[Math.floor(Math.random() * CARDS.length)].id;
    });
  }

  function renderHand() {
    handElement.innerHTML = "";
    hand.forEach(function (id, index) {
      const card = CARDS.find(function (item) { return item.id === id; });
      const button = document.createElement("button");
      button.type = "button";
      button.className = "playing-card" + (selected.has(index) ? " is-selected" : "");
      button.dataset.cardIndex = String(index);
      button.setAttribute("aria-pressed", selected.has(index) ? "true" : "false");
      button.setAttribute("aria-label", card.name + ", " + card.description);
      button.innerHTML =
        '<span class="card-flipper"><img class="card-back" src="assets/card_back.png" alt="">' +
        '<img class="card-front" src="assets/card_' + id + '.png" alt="' + card.name + '"></span>' +
        '<span class="playing-card-label">' + card.name + "</span>";
      handElement.appendChild(button);
    });
    document.getElementById("selected-cards-label").textContent =
      selected.size + (selected.size === 1 ? " carta escolhida" : " cartas escolhidas");
    playButton.disabled = selected.size === 0 || ended;
  }

  function updateHud() {
    document.getElementById("cards-turns").textContent = String(turns);
    document.getElementById("happiness-value").textContent = String(happiness);
    document.getElementById("happiness-fill").style.width = Math.min(100, happiness) + "%";
  }

  function setMessage(text, mood) {
    document.getElementById("cards-message").textContent = text;
    document.getElementById("customer-cat").src = "assets/" + mood + ".png";
  }

  function toggleCard(event) {
    const button = event.target.closest("[data-card-index]");
    if (!button || ended) return;
    const index = Number(button.dataset.cardIndex);
    if (selected.has(index)) {
      selected.delete(index);
    } else if (selected.size < 4) {
      selected.add(index);
    }
    renderHand();
    if (window.GameSounds) window.GameSounds.plop();
  }

  function resolveTurn() {
    if (ended || selected.size === 0) return;
    let points = 0;
    let extraTurns = 0;
    let extraCards = 0;
    let doubles = false;
    selected.forEach(function (index) {
      const id = hand[index];
      if (id === "fish") points += 15;
      if (id === "yarn") {
        points += 10;
        extraCards += 1;
      }
      if (id === "nap") extraTurns += 1;
      if (id === "purr") doubles = true;
    });
    if (doubles) points *= 2;
    happiness = Math.min(100, happiness + points);
    turns = turns - 1 + extraTurns;
    bonusCards += extraCards;
    updateHud();
    if (points > 0) {
      setMessage(doubles
        ? "Um combo de ronronados em dobro!"
        : "O gatinho recebeu um carinho especial.", "cat_ginger");
    } else if (extraTurns > 0) {
      setMessage("Uma sonequinha e mais um tempinho para brincar.", "cat_white");
    }
    if (window.GameSounds) {
      if (happiness >= 100) window.GameSounds.meow();
      else window.GameSounds.sparkle();
    }
    if (happiness >= 100) {
      finish(true);
      return;
    }
    if (turns <= 0) {
      finish(false);
      return;
    }
    hand = drawHand(4 + bonusCards);
    bonusCards = 0;
    selected.clear();
    renderHand();
  }

  function finish(won) {
    if (ended) return;
    ended = true;
    renderHand();
    const score = Math.floor(happiness / 10);
    stop();
    if (typeof window.finishGame === "function") {
      window.finishGame("cards", score, { won: won, happiness: happiness });
    }
  }

  function start() {
    stop();
    turns = 8;
    happiness = 0;
    bonusCards = 0;
    ended = false;
    selected = new Set();
    handElement = document.getElementById("card-hand");
    playButton = document.getElementById("play-cards");
    const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    document.getElementById("customer-name").textContent = customer.name;
    document.getElementById("customer-cat").src = "assets/" + customer.cat + ".png";
    document.getElementById("customer-cat").alt = "Gatinho cliente: " + customer.name;
    setMessage("Escolha cartas para animar o gatinho.", customer.cat);
    hand = drawHand(4);
    clickHandler = toggleCard;
    playHandler = resolveTurn;
    handElement.addEventListener("click", clickHandler);
    playButton.addEventListener("click", playHandler);
    updateHud();
    renderHand();
  }

  function stop() {
    if (handElement && clickHandler) handElement.removeEventListener("click", clickHandler);
    if (playButton && playHandler) playButton.removeEventListener("click", playHandler);
    handElement = null;
    playButton = null;
    clickHandler = null;
    playHandler = null;
  }

  window.CardGame = { start: start, stop: stop };
})();
