(function () {
  "use strict";

  const KEYS = {
    coins: "jardim-de-bolso.paw-coins",
    unlocked: "jardim-de-bolso.unlocked",
    fruit: "jardim-de-bolso.fruit-record",
    bakery: "jardim-de-bolso.bakery-record",
    cards: "jardim-de-bolso.cards-wins"
  };
  const DEFAULT_UNLOCKS = ["cat_calico", "item_bed_pink", "item_bowl"];
  const GAME_MODULES = {
    fruit: "FruitMerge",
    bakery: "BunnyBakery",
    petshop: "Petshop",
    cards: "CardGame"
  };
  let activeGame = null;
  let audioContext = null;

  function initializeStorage() {
    if (window.localStorage.getItem(KEYS.coins) === null) {
      window.localStorage.setItem(KEYS.coins, "0");
    }
    if (window.localStorage.getItem(KEYS.unlocked) === null) {
      window.localStorage.setItem(KEYS.unlocked, JSON.stringify(DEFAULT_UNLOCKS));
    }
  }

  function getUnlocked() {
    const saved = window.localStorage.getItem(KEYS.unlocked);
    if (saved === null) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.some(function (item) { return typeof item !== "string"; })) {
      throw new Error("Os itens salvos da coleção estão inválidos.");
    }
    return parsed;
  }

  function refreshWallet() {
    const balance = Number(window.localStorage.getItem(KEYS.coins));
    document.getElementById("paw-coins").textContent =
      String(Number.isFinite(balance) && balance > 0 ? balance : 0);
  }

  const wallet = {
    getCoins: function () {
      const value = Number(window.localStorage.getItem(KEYS.coins));
      return Number.isFinite(value) && value > 0 ? value : 0;
    },
    getUnlocked: getUnlocked,
    isUnlocked: function (id) { return getUnlocked().indexOf(id) !== -1; },
    unlock: function (id) {
      const items = getUnlocked();
      if (items.indexOf(id) === -1) {
        items.push(id);
        window.localStorage.setItem(KEYS.unlocked, JSON.stringify(items));
      }
    },
    addCoins: function (amount) {
      const reward = Math.floor(amount);
      if (!Number.isFinite(reward) || reward < 0) {
        throw new Error("A quantidade de moedas precisa ser um número positivo.");
      }
      const balance = wallet.getCoins() + reward;
      window.localStorage.setItem(KEYS.coins, String(balance));
      refreshWallet();
      return balance;
    },
    spendCoins: function (amount) {
      const price = Math.floor(amount);
      if (!Number.isFinite(price) || price < 0) {
        throw new Error("O preço do item não é válido.");
      }
      const balance = wallet.getCoins();
      if (balance < price) return false;
      window.localStorage.setItem(KEYS.coins, String(balance - price));
      refreshWallet();
      return true;
    }
  };
  window.Wallet = wallet;

  function recordFor(key) {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  function refreshRecords() {
    document.getElementById("fruit-record").textContent = String(recordFor(KEYS.fruit));
    document.getElementById("bakery-record").textContent = String(recordFor(KEYS.bakery));
    document.getElementById("cards-record").textContent = String(recordFor(KEYS.cards));
    const adopted = ["cat_calico", "cat_siamese", "cat_ginger", "cat_white"].filter(function (id) {
      return wallet.isUnlocked(id);
    }).length;
    document.getElementById("pet-record").textContent = String(adopted);
  }

  function updateBest(key, score) {
    const best = Math.max(recordFor(key), score);
    window.localStorage.setItem(key, String(best));
  }

  function soundContext() {
    if (audioContext) return audioContext;
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return null;
    audioContext = new AudioContextType();
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, duration, type, volume, delay) {
    const audio = soundContext();
    if (!audio) return;
    const startAt = audio.currentTime + (delay || 0);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  window.GameSounds = {
    plop: function () { playTone(420, 0.14, "sine", 0.055); },
    sparkle: function () {
      playTone(660, 0.22, "sine", 0.045);
      playTone(880, 0.25, "sine", 0.035, 0.08);
    },
    error: function () {
      playTone(190, 0.18, "triangle", 0.04);
      playTone(155, 0.2, "triangle", 0.03, 0.1);
    },
    meow: function () {
      playTone(540, 0.16, "sine", 0.035);
      playTone(740, 0.2, "sine", 0.025, 0.09);
    }
  };

  function stopGames() {
    Object.keys(GAME_MODULES).forEach(function (game) {
      const module = window[GAME_MODULES[game]];
      if (module) module.stop();
    });
  }

  function activateScreen(id) {
    document.querySelectorAll(".screen").forEach(function (screen) {
      screen.classList.toggle("is-active", screen.id === id);
    });
    window.scrollTo(0, 0);
  }

  function hideModal() {
    document.getElementById("end-modal").hidden = true;
  }

  function refreshHub() {
    refreshWallet();
    refreshRecords();
  }

  function showMenu() {
    stopGames();
    activeGame = null;
    hideModal();
    activateScreen("menu-screen");
    refreshHub();
  }

  function showError(error) {
    const modal = document.getElementById("end-modal");
    document.getElementById("modal-image").src = "assets/bunny_sad.png";
    document.getElementById("modal-eyebrow").textContent = "NÃO FOI POSSÍVEL INICIAR";
    document.getElementById("modal-title").textContent = "Algo deu errado";
    document.getElementById("modal-message").textContent = error && error.message
      ? error.message
      : "Recarregue a página e tente novamente.";
    document.getElementById("play-again").textContent = "Tentar de novo";
    modal.hidden = false;
  }

  function screenFor(game) {
    return {
      fruit: "fruit-screen",
      bakery: "bakery-screen",
      petshop: "petshop-screen",
      cards: "cards-screen"
    }[game];
  }

  function startGame(game) {
    const moduleName = GAME_MODULES[game];
    if (!moduleName) throw new Error("Esse jogo não está disponível.");
    hideModal();
    stopGames();
    activeGame = game;
    activateScreen(screenFor(game));
    try {
      const module = window[moduleName];
      if (!module) throw new Error("O jogo não foi carregado. Recarregue a página.");
      module.start();
    } catch (error) {
      stopGames();
      showError(error);
    }
  }

  function rewardFor(game, score, detail) {
    if (game === "fruit") return Math.floor(score / 20);
    if (game === "bakery") return score * 3;
    if (game === "cards" && detail && detail.won) return 12;
    return 0;
  }

  function finishGame(game, score, detail) {
    const finalScore = Math.max(0, Math.floor(Number(score) || 0));
    const reward = rewardFor(game, finalScore, detail);
    if (game === "fruit") updateBest(KEYS.fruit, finalScore);
    if (game === "bakery") updateBest(KEYS.bakery, finalScore);
    if (game === "cards" && detail && detail.won) {
      window.localStorage.setItem(KEYS.cards, String(recordFor(KEYS.cards) + 1));
    }
    wallet.addCoins(reward);
    refreshHub();
    activeGame = game;
    const modal = document.getElementById("end-modal");
    const isFruit = game === "fruit";
    const isBakery = game === "bakery";
    const isCards = game === "cards";
    document.getElementById("modal-image").src = isFruit
      ? "assets/fruit_3.png"
      : (isBakery ? "assets/bunny_happy.png" : "assets/cat_calico.png");
    document.getElementById("modal-eyebrow").textContent = isFruit
      ? "SUA CESTA FICOU CHEIA"
      : (isBakery ? "A FORNADA TERMINOU" : (detail && detail.won ? "CLIENTE FELIZ" : "MAIS UMA PARTIDA"));
    document.getElementById("modal-title").textContent = isFruit
      ? "Que mistura bonita!"
      : (isBakery ? (finalScore > 0 ? "Que fornada deliciosa!" : "A cozinha pode esperar.")
        : (detail && detail.won ? "O gatinho adorou!" : "O gatinho ainda quer carinho."));
    let summary;
    if (isFruit) summary = "Você juntou " + finalScore + " pontos.";
    else if (isBakery) summary = "Você preparou " + finalScore + (finalScore === 1 ? " receita." : " receitas.");
    else summary = detail && detail.won ? "Você deixou o cliente com 100 de felicidade." : "Tente outra combinação de cartas.";
    document.getElementById("modal-message").textContent =
      summary + " " + (reward > 0 ? "Você recebeu " + reward + " Moedas de Patinha." : "Nenhuma moeda desta vez.");
    document.getElementById("play-again").textContent = "Jogar de novo";
    modal.hidden = false;
  }

  window.finishGame = finishGame;
  initializeStorage();

  document.addEventListener("click", function (event) {
    const target = event.target;
    const openButton = target.closest("[data-open-game]");
    if (openButton) {
      startGame(openButton.dataset.openGame);
      return;
    }
    if (target.closest("[data-back]") || target.closest("#modal-home") || target.closest("[data-home]")) {
      event.preventDefault();
      showMenu();
      return;
    }
    if (target.closest("#play-again") && activeGame) startGame(activeGame);
  });

  refreshHub();
})();
