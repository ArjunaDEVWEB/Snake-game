const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const overlay = document.getElementById('overlay');
const overlayText = document.getElementById('overlay-text');
const restartBtn = document.getElementById('restart');
const restartOverlayBtn = document.getElementById('restart-overlay');
const controlButtons = document.querySelectorAll('.ctrl');

const grid = 18;
const tileCount = canvas.width / grid;
const speed = 140;

let snake;
let food;
let dir;
let nextDir;
let score;
let gameOver;
let gameLoop;

function resetGame() {
  snake = [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ];
  food = spawnFood();
  dir = { x: 1, y: 0 };
  nextDir = { ...dir };
  score = 0;
  gameOver = false;
  scoreEl.textContent = '0';
  overlay.classList.add('hidden');
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(tick, speed);
  draw();
}

function spawnFood() {
  let candidate;
  do {
    candidate = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake?.some((segment) => segment.x === candidate.x && segment.y === candidate.y));
  return candidate;
}

function setDirection(direction) {
  const map = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const proposed = map[direction];
  if (!proposed) return;

  const isReverse = proposed.x === -dir.x && proposed.y === -dir.y;
  if (!isReverse) nextDir = proposed;
}

function tick() {
  if (gameOver) return;

  dir = nextDir;
  const head = {
    x: snake[0].x + dir.x,
    y: snake[0].y + dir.y,
  };

  const hitWall = head.x < 0 || head.y < 0 || head.x >= tileCount || head.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score);
    food = spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function endGame() {
  gameOver = true;
  clearInterval(gameLoop);
  overlayText.textContent = `Game Over • Skor ${score}`;
  overlay.classList.remove('hidden');
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < tileCount; y++) {
    for (let x = 0; x < tileCount; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#111936' : '#0d142d';
      ctx.fillRect(x * grid, y * grid, grid, grid);
    }
  }

  ctx.fillStyle = '#ff5470';
  ctx.beginPath();
  ctx.arc(food.x * grid + grid / 2, food.y * grid + grid / 2, grid / 2.4, 0, Math.PI * 2);
  ctx.fill();

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#6cf2b8' : '#45d7a0';
    ctx.fillRect(segment.x * grid + 1.5, segment.y * grid + 1.5, grid - 3, grid - 3);
  });
}

window.addEventListener('keydown', (e) => {
  const keyMap = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
  };
  const direction = keyMap[e.key];
  if (direction) setDirection(direction);
});

controlButtons.forEach((btn) => {
  btn.addEventListener('click', () => setDirection(btn.dataset.dir));
});

let touchStart = null;
canvas.addEventListener(
  'touchstart',
  (e) => {
    const touch = e.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  },
  { passive: true }
);

canvas.addEventListener(
  'touchend',
  (e) => {
    if (!touchStart) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;

    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? 'right' : 'left');
    } else if (Math.abs(dy) > 8) {
      setDirection(dy > 0 ? 'down' : 'up');
    }

    touchStart = null;
  },
  { passive: true }
);

restartBtn.addEventListener('click', resetGame);
restartOverlayBtn.addEventListener('click', resetGame);

resetGame();
