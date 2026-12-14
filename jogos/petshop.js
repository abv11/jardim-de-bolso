(function () {
  "use strict";

  const CATS = [
    { id: "cat_calico", name: "Pipoca", price: 0 },
    { id: "cat_siamese", name: "Nuvem", price: 20 },
    { id: "cat_ginger", name: "Mingau", price: 25 },
    { id: "cat_white", name: "Algodão", price: 30 }
  ];
  const FURNITURE = [
    { id: "item_bed_pink", name: "Caminha rosa", price: 10 },
    { id: "item_house_wood", name: "Casinha de madeira", price: 15 },
    { id: "item_scratcher", name: "Arranhador", price: 8 },
    { id: "item_yarn", name: "Novelo de lã", price: 5 },
    { id: "item_bowl", name: "Tigela", price: 8 }
  ];
  const WISHES = ["quer um lanchinho", "está com soninho", "quer brincar"];
  const STORAGE_KEY = "jardim-de-bolso.placed-furniture";
  const POSITIONS = [
    { left: "7%", bottom: "8%" },
    { left: "32%", bottom: "7%" },
    { left: "58%", bottom: "9%" },
    { left: "77%", bottom: "8%" },
    { left: "42%", bottom: "23%" }
  ];

  let room;
  let inventory;
  let message;
  let mode = "room";
  let category = "cats";
  let placed = [];
  let roomHandler;
  let inventoryHandler;
  let tabHandler;
  let categoryHandler;

  function loadPlaced() {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return ["item_bed_pink", "item_bowl"];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      throw new Error("A lista de móveis salvos está inválida.");
    }
    return parsed.filter(function (id) {
      return FURNITURE.some(function (item) { return item.id === id; });
    });
  }

  function savePlaced() {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(placed));
  }

  function adoptedCats() {
    return CATS.filter(function (cat) {
      return window.Wallet.isUnlocked(cat.id);
    });
  }

  function renderCats() {
    const cats = adoptedCats();
    const container = document.getElementById("room-cats");
    container.innerHTML = "";
    cats.forEach(function (cat, index) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "room-cat cat-walker cat-walker-" + (index % 4);
      button.dataset.cat = cat.id;
      button.style.setProperty("--cat-position", (10 + index * 20) + "%");
      button.setAttribute("aria-label", "Fazer carinho em " + cat.name);
      button.innerHTML = '<img src="assets/' + cat.id + '.png" alt=""><span class="cat-name">' + cat.name + "</span>";
      container.appendChild(button);
    });
    document.getElementById("room-cat-count").textContent =
      cats.length + (cats.length === 1 ? " gatinho" : " gatinhos");
    document.getElementById("pet-record").textContent = String(cats.length);
  }

  function renderFurniture() {
    const container = document.getElementById("room-furniture");
    container.innerHTML = "";
    placed.forEach(function (id, index) {
      const item = FURNITURE.find(function (entry) { return entry.id === id; });
      if (!item) return;
      const position = POSITIONS[index % POSITIONS.length];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "placed-furniture";
      button.dataset.furniture = id;
      button.style.left = position.left;
      button.style.bottom = position.bottom;
      button.setAttribute("aria-label", item.name + ", clique para mudar de lugar");
      button.innerHTML = '<img src="assets/' + id + '.png" alt="">';
      container.appendChild(button);
    });
  }

  function renderInventory() {
    const container = document.getElementById("petshop-inventory");
    container.innerHTML = "";
    const items = category === "cats" ? CATS : FURNITURE;
    items.forEach(function (item) {
      const unlocked = window.Wallet.isUnlocked(item.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shop-item" + (unlocked ? " is-unlocked" : "");
      button.dataset.shopItem = item.id;
      button.innerHTML =
        '<img src="assets/' + item.id + '.png" alt=""><span class="shop-item-name">' +
        item.name + '</span><span class="shop-item-action">' +
        (unlocked ? (category === "cats" ? "Adotado" : (mode === "room" ? "Colocar" : "Liberado"))
          : item.price + " moedas") + "</span>";
      container.appendChild(button);
    });
  }

  function setMode(nextMode) {
    mode = nextMode;
    document.getElementById("room-tab").classList.toggle("is-active", mode === "room");
    document.getElementById("shop-tab").classList.toggle("is-active", mode === "shop");
    document.getElementById("cozy-room").classList.toggle("is-preview", mode === "shop");
    document.querySelectorAll("[data-pet-panel]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.petPanel === category);
    });
    renderInventory();
    message.textContent = mode === "shop"
      ? "Escolha um gatinho para adotar ou um móvel para o seu quartinho."
      : "Um cantinho quentinho para os seus gatinhos.";
  }

  function onRoomClick(event) {
    const furniture = event.target.closest("[data-furniture]");
    if (furniture) {
      const index = placed.indexOf(furniture.dataset.furniture);
      if (index >= 0) placed.push(placed.splice(index, 1)[0]);
      savePlaced();
      renderFurniture();
      return;
    }
    const catButton = event.target.closest("[data-cat]");
    if (catButton) {
      const cat = CATS.find(function (entry) { return entry.id === catButton.dataset.cat; });
      const wish = WISHES[Math.floor(Math.random() * WISHES.length)];
      document.getElementById("room-desire").textContent = cat.name + " " + wish;
      message.textContent = cat.name + " ronrona feliz com o carinho.";
      if (window.GameSounds) window.GameSounds.meow();
    }
  }

  function onInventoryClick(event) {
    const button = event.target.closest("[data-shop-item]");
    if (!button) return;
    const id = button.dataset.shopItem;
    const cat = CATS.find(function (entry) { return entry.id === id; });
    const furniture = FURNITURE.find(function (entry) { return entry.id === id; });
    const item = cat || furniture;
    if (!item) return;
    if (!window.Wallet.isUnlocked(id)) {
      if (!window.Wallet.spendCoins(item.price)) {
        message.textContent = "Ainda faltam algumas Moedas de Patinha.";
        if (window.GameSounds) window.GameSounds.error();
        return;
      }
      window.Wallet.unlock(id);
      message.textContent = cat
        ? item.name + " agora faz parte da família."
        : item.name + " foi adicionado à sua coleção.";
      if (window.GameSounds) window.GameSounds.sparkle();
    } else if (furniture) {
      placed.push(id);
      savePlaced();
      renderFurniture();
      message.textContent = item.name + " está no seu quartinho.";
      if (window.GameSounds) window.GameSounds.plop();
    } else {
      message.textContent = item.name + " já está passeando no quartinho.";
    }
    renderCats();
    renderInventory();
  }

  function onTabClick(event) {
    const tab = event.target.closest("[data-shop-tab]");
    if (!tab) return;
    setMode(tab.dataset.shopTab);
  }

  function onCategoryClick(event) {
    const tab = event.target.closest("[data-pet-panel]");
    if (!tab) return;
    category = tab.dataset.petPanel;
    renderInventory();
    document.querySelectorAll("[data-pet-panel]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.petPanel === category);
    });
  }

  function start() {
    stop();
    if (!window.Wallet) throw new Error("A carteira de Moedas de Patinha não foi iniciada.");
    room = document.getElementById("cozy-room");
    inventory = document.getElementById("petshop-inventory");
    message = document.getElementById("petshop-message");
    mode = "room";
    category = "cats";
    placed = loadPlaced();
    savePlaced();
    roomHandler = onRoomClick;
    inventoryHandler = onInventoryClick;
    tabHandler = onTabClick;
    categoryHandler = onCategoryClick;
    room.addEventListener("click", roomHandler);
    inventory.addEventListener("click", inventoryHandler);
    document.querySelector(".petshop-screen").addEventListener("click", categoryHandler);
    document.querySelector(".petshop-screen .game-header").addEventListener("click", tabHandler);
    document.querySelector(".petshop-toolbar").addEventListener("click", tabHandler);
    renderCats();
    renderFurniture();
    renderInventory();
    setMode("room");
  }

  function stop() {
    if (room && roomHandler) room.removeEventListener("click", roomHandler);
    if (inventory && inventoryHandler) inventory.removeEventListener("click", inventoryHandler);
    if (document.querySelector(".petshop-screen") && categoryHandler) {
      document.querySelector(".petshop-screen").removeEventListener("click", categoryHandler);
    }
    if (document.querySelector(".petshop-screen .game-header") && tabHandler) {
      document.querySelector(".petshop-screen .game-header").removeEventListener("click", tabHandler);
    }
    if (document.querySelector(".petshop-toolbar") && tabHandler) {
      document.querySelector(".petshop-toolbar").removeEventListener("click", tabHandler);
    }
    room = null;
    inventory = null;
    message = null;
    roomHandler = null;
    inventoryHandler = null;
    tabHandler = null;
    categoryHandler = null;
  }

  window.Petshop = { start: start, stop: stop };
})();
