(function () {
  "use strict";

  const INGREDIENTS = [
    { id: "flour", name: "Farinha" },
    { id: "milk", name: "Leite" },
    { id: "sugar", name: "Açúcar" },
    { id: "egg", name: "Ovos" },
    { id: "strawberry", name: "Morango" },
    { id: "chocolate", name: "Chocolate" },
    { id: "butter", name: "Manteiga" },
    { id: "vanilla", name: "Baunilha" }
  ];

  let score = 0;
  let lives = 3;
  let timeLeft = 60;
  let recipe = [];
  let selected = [];
  let phase = "stopped";
  let ticker = 0;
  let memorizationTicker = 0;
  let nextRoundTimeout = 0;
  let ingredientGrid;
  let clearButton;
  let ingredientHandler;
  let clearHandler;

  function ingredientById(id) {
    return INGREDIENTS.find(function (item) { return item.id === id; });
  }

  function renderIngredients() {
    ingredientGrid.innerHTML = "";
    INGREDIENTS.forEach(function (item) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ingredient-button";
      button.dataset.ingredient = item.id;
      button.setAttribute("aria-label", "Adicionar " + item.name);
      button.innerHTML = '<img src="assets/ing_' + item.id + '.png" alt=""><span>' + item.name + "</span>";
      ingredientGrid.appendChild(button);
    });
  }

  function setIngredientsEnabled(enabled) {
    if (!ingredientGrid) return;
    ingredientGrid.querySelectorAll("button").forEach(function (button) {
      button.disabled = !enabled;
    });
    const clear = document.getElementById("clear-order");
    if (clear) clear.disabled = !enabled;
  }

  function renderRecipe(visible) {
    const items = document.getElementById("recipe-items");
    const content = document.getElementById("recipe-content");
    const instruction = document.getElementById("recipe-instruction");
    const count = document.getElementById("recipe-count");
    items.innerHTML = "";
    content.classList.toggle("is-memorizing", visible);
    if (visible) {
      recipe.forEach(function (id, index) {
        const item = ingredientById(id);
        const wrapper = document.createElement("div");
        wrapper.className = "recipe-item";
        wrapper.innerHTML = '<img src="assets/ing_' + item.id + '.png" alt=""><span>' + item.name + "</span>";
        items.appendChild(wrapper);
        if (index < recipe.length - 1) {
          const arrow = document.createElement("span");
          arrow.className = "recipe-arrow";
          arrow.setAttribute("aria-hidden", "true");
          arrow.textContent = ">";
          items.appendChild(arrow);
        }
      });
      instruction.textContent = "Memorize os ingredientes e a ordem.";
    } else {
      instruction.textContent = "Clique nos ingredientes na ordem em que apareceram.";
    }
    count.textContent = visible ? "4 segundos" : recipe.length + " ingredientes";
  }

  function renderSelection() {
    const bowlItems = document.getElementById("bowl-items");
    const selectionCount = document.getElementById("selection-count");
    bowlItems.innerHTML = "";
    selected.forEach(function (id) {
      const item = ingredientById(id);
      const image = document.createElement("img");
      image.src = "assets/ing_" + item.id + ".png";
      image.alt = item.name;
      bowlItems.appendChild(image);
    });
    selectionCount.textContent = selected.length + (selected.length === 1 ? " item" : " itens");
  }

  function showDish(filename, description) {
    const bowlItems = document.getElementById("bowl-items");
    const image = document.createElement("img");
    image.className = "baked-dish";
    image.src = "assets/dish_" + filename + ".png";
    image.alt = description;
    bowlItems.innerHTML = "";
    bowlItems.appendChild(image);
  }

  function updateStatus(text, mood) {
    document.getElementById("recipe-status").textContent = text;
    document.getElementById("bunny-message").textContent = text;
    const image = mood === "sad"
      ? "assets/bunny_sad.png"
      : "assets/bunny_happy.png";
    document.getElementById("bunny-mood").src = image;
    document.getElementById("bunny-mood").alt = mood === "sad"
      ? "Coelhinha preocupada"
      : "Coelhinha feliz";
    document.getElementById("bunny-companion").src = image;
    document.getElementById("bunny-companion").alt = mood === "sad"
      ? "Coelhinho preocupado"
      : "Coelhinho feliz";
  }

  function updateHud() {
    document.getElementById("bakery-score").textContent = String(score);
    document.getElementById("bakery-time").textContent = String(timeLeft);
    const livesContainer = document.getElementById("bakery-lives");
    livesContainer.innerHTML = "";
    for (let index = 0; index < 3; index += 1) {
      const pip = document.createElement("span");
      pip.className = "life-pip" + (index >= lives ? " is-lost" : "");
      pip.setAttribute("aria-hidden", "true");
      livesContainer.appendChild(pip);
    }
    livesContainer.setAttribute("aria-label", lives + " de 3 vidas restantes");
  }

  function makeRecipe() {
    const options = INGREDIENTS.map(function (item) { return item.id; });
    for (let index = options.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      const temp = options[index];
      options[index] = options[swap];
      options[swap] = temp;
    }
    const length = 3 + Math.floor(Math.random() * 3);
    return options.slice(0, length);
  }

  function beginRound() {
    if (phase === "stopped" || timeLeft <= 0 || lives <= 0) return;
    if (memorizationTicker) {
      window.clearInterval(memorizationTicker);
      memorizationTicker = 0;
    }
    recipe = makeRecipe();
    selected = [];
    phase = "memorize";
    renderRecipe(true);
    renderSelection();
    document.getElementById("recipe-title").textContent = "Receita secreta";
    document.getElementById("recipe-count").textContent = "4 segundos";
    updateStatus("Olhe com atenção e memorize a receita.", "happy");
    setIngredientsEnabled(false);
    let remaining = 4;
    const count = document.getElementById("recipe-count");
    memorizationTicker = window.setInterval(function () {
      remaining -= 1;
      if (phase !== "memorize") {
        window.clearInterval(memorizationTicker);
        memorizationTicker = 0;
        return;
      }
      if (remaining <= 0) {
        window.clearInterval(memorizationTicker);
        memorizationTicker = 0;
        phase = "input";
        renderRecipe(false);
        setIngredientsEnabled(true);
        updateStatus("Agora prepare a receita na ordem certa.", "happy");
      } else {
        count.textContent = remaining + (remaining === 1 ? " segundo" : " segundos");
      }
    }, 1000);
  }

  function finish() {
    if (phase === "stopped") return;
    phase = "stopped";
    stopTimers();
    setIngredientsEnabled(false);
    const finalScore = score;
    stop();
    if (typeof window.finishGame === "function") {
      window.finishGame("bakery", finalScore);
    }
  }

  function processSelection() {
    const correct = selected.every(function (id, index) {
      return id === recipe[index];
    });
    if (!correct) {
      lives -= 1;
      updateHud();
      showDish("burnt", "Receita queimada");
      const workspace = document.querySelector(".bakery-workspace");
      workspace.classList.remove("shake");
      void workspace.offsetWidth;
      workspace.classList.add("shake");
      if (window.GameSounds) window.GameSounds.error();
      if (lives <= 0) {
        updateStatus("As receitas acabaram por hoje. Vamos tentar de novo!", "sad");
        finish();
        return;
      }
      phase = "waiting";
      setIngredientsEnabled(false);
      updateStatus("Quase! Vamos tentar uma nova receita.", "sad");
    } else {
      score += 1;
      updateHud();
      const dishes = ["cake", "cupcake", "pie", "cookie"];
      const dish = dishes[Math.floor(Math.random() * dishes.length)];
      showDish(dish, "Prato pronto");
      if (window.GameSounds) window.GameSounds.sparkle();
      phase = "waiting";
      setIngredientsEnabled(false);
      updateStatus("Receita perfeita! Os clientes vão adorar.", "happy");
    }
    nextRoundTimeout = window.setTimeout(beginRound, 900);
  }

  function chooseIngredient(event) {
    const button = event.target.closest("button[data-ingredient]");
    if (!button || phase !== "input" || button.disabled) return;
    selected.push(button.dataset.ingredient);
    renderSelection();
    if (window.GameSounds) window.GameSounds.plop();
    if (selected.length >= recipe.length) processSelection();
  }

  function clearSelection() {
    if (phase !== "input") return;
    selected = [];
    renderSelection();
    updateStatus("Tigela limpa. Tente lembrar a sequência.", "happy");
  }

  function stopTimers() {
    if (ticker) {
      window.clearInterval(ticker);
      ticker = 0;
    }
    if (memorizationTicker) {
      window.clearInterval(memorizationTicker);
      memorizationTicker = 0;
    }
    if (nextRoundTimeout) {
      window.clearTimeout(nextRoundTimeout);
      nextRoundTimeout = 0;
    }
  }

  function start() {
    stop();
    score = 0;
    lives = 3;
    timeLeft = 60;
    phase = "waiting";
    ingredientGrid = document.getElementById("ingredient-grid");
    clearButton = document.getElementById("clear-order");
    renderIngredients();
    ingredientHandler = chooseIngredient;
    clearHandler = clearSelection;
    ingredientGrid.addEventListener("click", ingredientHandler);
    clearButton.addEventListener("click", clearHandler);
    updateHud();
    renderSelection();
    beginRound();
    ticker = window.setInterval(function () {
      if (phase === "stopped") return;
      timeLeft -= 1;
      updateHud();
      if (timeLeft <= 0) {
        updateStatus("O tempo acabou. Obrigado por cozinhar!", "sad");
        finish();
      }
    }, 1000);
  }

  function stop() {
    stopTimers();
    if (ingredientGrid && ingredientHandler) {
      ingredientGrid.removeEventListener("click", ingredientHandler);
    }
    if (clearButton && clearHandler) {
      clearButton.removeEventListener("click", clearHandler);
    }
    ingredientGrid = null;
    clearButton = null;
    ingredientHandler = null;
    clearHandler = null;
    phase = "stopped";
    setIngredientsEnabled(false);
  }

  window.BunnyBakery = { start: start, stop: stop };
})();
