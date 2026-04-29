const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const speedRange = document.getElementById('speedRange');
const speedValue = document.getElementById('speedValue');
const startBtn = document.getElementById('startBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let score = 0;
let dx = 0;
let dy = 0;
let snake = [
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 }
];
let food = { x: 5, y: 5 };
let gameLoop;
let isGameOver = false;
let isPaused = true;

// 速度控制
let speed = parseInt(speedRange.value);
speedValue.textContent = speed;

speedRange.addEventListener('input', (e) => {
    speed = parseInt(e.target.value);
    speedValue.textContent = speed;
    if (!isPaused && !isGameOver) {
        resetGameLoop();
    }
});

function resetGameLoop() {
    clearInterval(gameLoop);
    // 速度越高，间隔越短。1级约200ms，10级约50ms
    const interval = 220 - (speed * 17);
    gameLoop = setInterval(draw, interval);
}

function draw() {
    if (isPaused) {
        drawPauseOverlay();
        return;
    }

    moveSnake();
    if (checkGameOver()) {
        endGame();
        return;
    }

    checkFoodCollision();
    clearCanvas();
    drawFood();
    drawSnake();
}

function drawPauseOverlay() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
    ctx.font = '16px Arial';
    ctx.fillText('按空格键或按钮继续', canvas.width / 2, canvas.height / 2 + 40);
}

function clearCanvas() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#4ecca3' : '#45b293';
        ctx.strokeStyle = '#16213e';
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
        ctx.strokeRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
    });
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    if (dx !== 0 || dy !== 0) {
        snake.unshift(head);
        snake.pop();
    }
}

function drawFood() {
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath();
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    ctx.arc(centerX, centerY, gridSize / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
}

function checkFoodCollision() {
    if (snake[0].x === food.x && snake[0].y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        // 增加蛇的长度
        const tail = { ...snake[snake.length - 1] };
        snake.push(tail);
        createFood();
    }
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    // 确保食物不生成在蛇身上
    if (snake.some(part => part.x === food.x && part.y === food.y)) {
        createFood();
    }
}

function checkGameOver() {
    const head = snake[0];
    
    // 撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }

    // 撞自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }

    return false;
}

function endGame() {
    isGameOver = true;
    isPaused = true;
    clearInterval(gameLoop);
    alert(`游戏结束！得分: ${score}`);
    startBtn.textContent = '重新开始';
}

function resetGame() {
    score = 0;
    scoreElement.textContent = score;
    dx = 0;
    dy = -1; // 初始向上移动
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    isGameOver = false;
    isPaused = false;
    createFood();
    resetGameLoop();
    startBtn.textContent = '暂停游戏';
}

function togglePause() {
    if (isGameOver) {
        resetGame();
        return;
    }

    isPaused = !isPaused;
    if (isPaused) {
        startBtn.textContent = '继续游戏';
        clearInterval(gameLoop);
        drawPauseOverlay(); // 立即显示暂停覆盖层
    } else {
        startBtn.textContent = '暂停游戏';
        resetGameLoop();
    }
}

startBtn.addEventListener('click', togglePause);

window.addEventListener('keydown', (e) => {
    // 防止空格键滚动页面
    if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        togglePause();
        return;
    }

    if (isPaused) return; // 暂停时不响应方向键

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
});

// 初始化画面
clearCanvas();
drawSnake();
createFood();
drawFood();
