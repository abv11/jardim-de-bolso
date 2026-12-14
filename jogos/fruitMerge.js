(function () {
  "use strict";

  const NAMES = [
    "Mirtilo", "Morango", "Framboesa", "Pêssego", "Limão", "Ameixa",
    "Laranja", "Maçã", "Caqui", "Melão", "Melancia"
  ];
  const MatterApi = window.Matter;

  let engine;
  let runner;
  let canvas;
  let context;
  let board;
  let animationId = 0;
  let resizeHandler;
  let pointerHandler;
  let dropHandler;
  let collisionHandler;
  let fruitImages = [];
  let boundaries = [];
  let mergedBodies = new Set();
  let boardWidth = 0;
  let boardHeight = 0;
  let pixelRatio = 1;
  let pointerX = 0;
  let currentFruit = 0;
  let nextFruit = 0;
  let score = 0;
  let lastDropAt = 0;
  let aboveLineSince = null;
  let running = false;
  let ended = false;
  let droppedAny = false;

  function radiusFor(index) {
    return 17 + index * 6.1;
  }

  function randomFruit() {
    const roll = Math.random();
    if (roll < 0.47) return 0;
    if (roll < 0.76) return 1;
    if (roll < 0.93) return 2;
    return 3;
  }

  function createFruit(index, x, y) {
    const radius = radiusFor(index);
    const body = MatterApi.Bodies.circle(x, y, radius, {
      restitution: 0.16,
      friction: 0.36,
      frictionStatic: 0.55,
      density: 0.001 + index * 0.00006,
      label: "fruit-" + index
    });
    body.plugin = body.plugin || {};
    body.plugin.fruitIndex = index;
    return body;
  }

  function addBoundaries() {
    boundaries = [
      MatterApi.Bodies.rectangle(-18, boardHeight / 2, 36, boardHeight * 2, { isStatic: true }),
      MatterApi.Bodies.rectangle(boardWidth + 18, boardHeight / 2, 36, boardHeight * 2, { isStatic: true }),
      MatterApi.Bodies.rectangle(boardWidth / 2, boardHeight + 20, boardWidth + 80, 40, { isStatic: true })
    ];
    MatterApi.Composite.add(engine.world, boundaries);
  }

  function resize() {
    if (!board || !canvas || !context || !engine) return;
    const rect = board.getBoundingClientRect();
    boardWidth = Math.max(240, rect.width);
    boardHeight = Math.max(300, rect.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(boardWidth * pixelRatio);
    canvas.height = Math.round(boardHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    MatterApi.Composite.remove(engine.world, boundaries);
    addBoundaries();
    pointerX = Math.max(radiusFor(currentFruit), Math.min(boardWidth - radiusFor(currentFruit), pointerX || boardWidth / 2));
  }

  function drawFruit(image, x, y, radius, angle) {
    if (!image || !image.complete || !image.naturalWidth) return;
    context.save();
    context.translate(x, y);
    context.rotate(angle || 0);
    context.drawImage(image, -radius, -radius, radius * 2, radius * 2);
    context.restore();
  }

  function updateScore(amount) {
    score += amount;
    const scoreNode = document.getElementById("fruit-score");
    const fill = document.getElementById("fruit-progress-fill");
    const text = document.getElementById("fruit-progress-text");
    if (scoreNode) scoreNode.textContent = String(score);
    if (fill) fill.style.width = (score % 100) + "%";
    if (text) text.textContent = (score % 100) + " / 100";
  }

  function checkGameOver(now) {
    const fruits = MatterApi.Composite.allBodies(engine.world)
      .filter(function (body) { return !body.isStatic && body.plugin && Number.isInteger(body.plugin.fruitIndex); });
    const dangerLine = 62;
    const isInDanger = fruits.some(function (body) {
      return body.position.y - radiusFor(body.plugin.fruitIndex) < dangerLine;
    });
    if (!isInDanger) {
      aboveLineSince = null;
    } else if (aboveLineSince === null) {
      aboveLineSince = now;
    } else if (now - aboveLineSince >= 2000) {
      endGame();
    }
  }

  function draw() {
    if (!running || !context) return;
    context.clearRect(0, 0, boardWidth, boardHeight);
    context.fillStyle = "rgba(255, 248, 240, 0.17)";
    context.fillRect(0, 0, boardWidth, boardHeight);

    const dangerLine = 62;
    context.save();
    context.setLineDash([7, 7]);
    context.strokeStyle = "rgba(198, 129, 128, 0.72)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(13, dangerLine);
    context.lineTo(boardWidth - 13, dangerLine);
    context.stroke();
    context.restore();

    const bodies = MatterApi.Composite.allBodies(engine.world);
    bodies.forEach(function (body) {
      if (body.isStatic || !body.plugin || !Number.isInteger(body.plugin.fruitIndex)) return;
      drawFruit(
        fruitImages[body.plugin.fruitIndex],
        body.position.x,
        body.position.y,
        radiusFor(body.plugin.fruitIndex),
        body.angle
      );
    });

    if (!ended && !droppedAny) {
      const radius = radiusFor(currentFruit);
      const x = Math.max(radius, Math.min(boardWidth - radius, pointerX));
      context.save();
      context.globalAlpha = 0.62;
      context.setLineDash([4, 5]);
      context.strokeStyle = "#b98e79";
      context.beginPath();
      context.moveTo(x, 66);
      context.lineTo(x, boardHeight - 15);
      context.stroke();
      context.restore();
      drawFruit(fruitImages[currentFruit], x, 38 + radius * 0.35, radius, 0);
    }

    checkGameOver(performance.now());
    if (running) animationId = window.requestAnimationFrame(draw);
  }

  function updateNextFruit() {
    const image = document.getElementById("next-fruit-image");
    const name = document.getElementById("next-fruit-name");
    if (image) {
      image.src = "assets/fruit_" + nextFruit + ".png";
      image.alt = "Próxima fruta: " + NAMES[nextFruit];
    }
    if (name) name.textContent = NAMES[nextFruit];
  }

  function dropFruit(event) {
    if (!running || ended) return;
    const now = performance.now();
    if (now - lastDropAt < 420) return;
    const bounds = canvas.getBoundingClientRect();
    const x = Math.max(
      radiusFor(currentFruit) + 2,
      Math.min(boardWidth - radiusFor(currentFruit) - 2, event.clientX - bounds.left)
    );
    const fruit = createFruit(currentFruit, x, 38 + radiusFor(currentFruit));
    MatterApi.Composite.add(engine.world, fruit);
    lastDropAt = now;
    droppedAny = true;
    aboveLineSince = null;
    currentFruit = nextFruit;
    nextFruit = randomFruit();
    pointerX = x;
    updateNextFruit();
    const hint = document.getElementById("drop-hint");
    if (hint) hint.classList.add("is-hidden");
    if (window.GameSounds) window.GameSounds.plop();
  }

  function mergePair(pair) {
    const first = pair.bodyA;
    const second = pair.bodyB;
    const firstIndex = first.plugin && first.plugin.fruitIndex;
    const secondIndex = second.plugin && second.plugin.fruitIndex;
    if (!Number.isInteger(firstIndex) || firstIndex !== secondIndex || firstIndex >= 10) return;
    if (mergedBodies.has(first.id) || mergedBodies.has(second.id)) return;
    mergedBodies.add(first.id);
    mergedBodies.add(second.id);
    const x = (first.position.x + second.position.x) / 2;
    const y = (first.position.y + second.position.y) / 2;
    const next = createFruit(firstIndex + 1, x, y);
    MatterApi.Composite.remove(engine.world, first);
    MatterApi.Composite.remove(engine.world, second);
    MatterApi.Composite.add(engine.world, next);
    updateScore((firstIndex + 1) * 10);
    if (window.GameSounds) window.GameSounds.sparkle();
  }

  function endGame() {
    if (ended) return;
    ended = true;
    const finalScore = score;
    stop();
    if (typeof window.finishGame === "function") {
      window.finishGame("fruit", finalScore);
    }
  }

  function start() {
    if (!MatterApi) {
      throw new Error("Matter.js não foi carregado. Verifique a conexão e recarregue a página.");
    }
    stop();
    board = document.getElementById("fruit-board");
    canvas = document.getElementById("fruit-canvas");
    context = canvas.getContext("2d");
    engine = MatterApi.Engine.create();
    engine.gravity.y = 1.05;
    runner = MatterApi.Runner.create();
    score = 0;
    ended = false;
    running = true;
    lastDropAt = 0;
    aboveLineSince = null;
    droppedAny = false;
    mergedBodies = new Set();
    currentFruit = randomFruit();
    nextFruit = randomFruit();
    pointerX = board.clientWidth / 2;
    document.getElementById("fruit-score").textContent = "0";
    document.getElementById("fruit-progress-fill").style.width = "0%";
    document.getElementById("fruit-progress-text").textContent = "0 / 100";
    document.getElementById("drop-hint").classList.remove("is-hidden");
    fruitImages = NAMES.map(function (_, index) {
      const image = new Image();
      image.src = "assets/fruit_" + index + ".png";
      return image;
    });
    resize();
    updateNextFruit();
    collisionHandler = function (event) {
      event.pairs.forEach(mergePair);
    };
    MatterApi.Events.on(engine, "collisionStart", collisionHandler);
    pointerHandler = function (event) {
      const bounds = canvas.getBoundingClientRect();
      pointerX = Math.max(0, Math.min(boardWidth, event.clientX - bounds.left));
    };
    dropHandler = dropFruit;
    resizeHandler = resize;
    canvas.addEventListener("pointermove", pointerHandler);
    canvas.addEventListener("pointerdown", dropHandler);
    window.addEventListener("resize", resizeHandler);
    MatterApi.Runner.run(runner, engine);
    animationId = window.requestAnimationFrame(draw);
  }

  function stop() {
    running = false;
    if (animationId) {
      window.cancelAnimationFrame(animationId);
      animationId = 0;
    }
    if (canvas && pointerHandler) canvas.removeEventListener("pointermove", pointerHandler);
    if (canvas && dropHandler) canvas.removeEventListener("pointerdown", dropHandler);
    if (resizeHandler) window.removeEventListener("resize", resizeHandler);
    if (engine && collisionHandler) MatterApi.Events.off(engine, "collisionStart", collisionHandler);
    if (runner) MatterApi.Runner.stop(runner);
    if (engine) {
      MatterApi.Composite.clear(engine.world, false);
      MatterApi.Engine.clear(engine);
    }
    engine = null;
    runner = null;
    canvas = null;
    context = null;
    board = null;
    collisionHandler = null;
    pointerHandler = null;
    dropHandler = null;
    resizeHandler = null;
    boundaries = [];
  }

  window.FruitMerge = { start: start, stop: stop };
})();
