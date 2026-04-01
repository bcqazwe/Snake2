const BOARD_SIZE = 30;
const INITIAL_SPEED = 200;
const MIN_SPEED = 10;
const SPEED_STEP = 2;

const boardEl = document.getElementById('board');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const scoreEl = document.getElementById('score');

let cells = [];
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let speed = INITIAL_SPEED;
let gameInterval = null;
let isRunning = false;

function createBoard() {
  const fragment = document.createDocumentFragment();
  cells = [];

  for (let y = 0; y < BOARD_SIZE; y += 1) {
    for (let x = 0; x < BOARD_SIZE; x += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      fragment.appendChild(cell);
      cells.push(cell);
    }
  }

  boardEl.appendChild(fragment);
}

function getCell(x, y) {
  return cells[y * BOARD_SIZE + x];
}

function draw() {
  for (const cell of cells) {
    cell.classList.remove('snake', 'food');
  }

  const foodCell = getCell(food.x, food.y);
  if (foodCell) {
    foodCell.classList.add('food');
  }

  for (const part of snake) {
    const snakeCell = getCell(part.x, part.y);
    if (snakeCell) {
      snakeCell.classList.add('snake');
    }
  }
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * BOARD_SIZE),
    y: Math.floor(Math.random() * BOARD_SIZE)
  };
}

function updateScore() {
  scoreEl.textContent = String(score);
}

function clearGameLoop() {
  if (gameInterval !== null) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
}

function startGameLoop() {
  clearGameLoop();
  gameInterval = setInterval(tick, speed);
}

function gameOver() {
  clearGameLoop();
  isRunning = false;
  alert('Game Over');
}

function tick() {
  direction = { ...nextDirection };

  const head = snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  if (newHead.x < 0) newHead.x = BOARD_SIZE - 1;
  if (newHead.x >= BOARD_SIZE) newHead.x = 0;
  if (newHead.y < 0) newHead.y = BOARD_SIZE - 1;
  if (newHead.y >= BOARD_SIZE) newHead.y = 0;

  const hitSelf = snake.some((part) => part.x === newHead.x && part.y === newHead.y);
  if (hitSelf) {
    gameOver();
    return;
  }

  snake.unshift(newHead);

  const ateFood = newHead.x === food.x && newHead.y === food.y;
  if (ateFood) {
    score += 1;
    updateScore();

    speed = Math.max(MIN_SPEED, speed - SPEED_STEP);
    food = randomFood();
    startGameLoop();
  } else {
    snake.pop();
  }

  draw();
}

function startNewGame() {
  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 }
  ];

  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = INITIAL_SPEED;
  food = randomFood();

  updateScore();
  draw();

  isRunning = true;
  startGameLoop();
}

function togglePause() {
  if (!isRunning) {
    return;
  }

  if (gameInterval === null) {
    startGameLoop();
  } else {
    clearGameLoop();
  }
}

function setNextDirection(key) {
  if (!isRunning || gameInterval === null) {
    return;
  }

  const map = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };

  const desired = map[key];
  if (!desired) {
    return;
  }

  const isReverse = desired.x === -direction.x && desired.y === -direction.y;
  if (!isReverse) {
    nextDirection = desired;
  }
}

window.addEventListener('keydown', (event) => {
  setNextDirection(event.key);
});

startBtn.addEventListener('click', startNewGame);
pauseBtn.addEventListener('click', togglePause);

createBoard();
draw();
