const board = document.querySelector('.board');
const modal = document.querySelector('.modal');

const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const startButton = document.querySelector('.btn-start');
const restartButton = document.querySelector('.btn-restart');

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

const blockHeight = 50;
const blockWidth = 50;

let highScore = localStorage.getItem('highScore') || 0;
let score = 0;
let time = `00-00`;

highScoreElement.innerText = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;

let food = { 
    x: Math.floor(Math.random()*rows),
    y: Math.floor(Math.random()*cols)
};

const blocks = [];
let snake = [
    { x: 1, y: 3 }
];

let direction = 'down';


let foodSound = new Audio('assets/music/food.mp3');
let moveSound = new Audio('assets/music/move.mp3');
moveSound.volume = 0.7;
let musicSound = new Audio('assets/music/music.mp3');
musicSound.volume = 0.1;
let gameOverSound = new Audio('assets/music/gameover.mp3');
// foodSound.play()    


// for(let i=0; i<rows*cols; i++) {
//     const block = document.createElement('div');
//     block.classList.add('block');
//     board.appendChild(block);
// }

for(let row = 0; row < rows; row++) {
    for(let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add('block');
        board.appendChild(block);
        
        // block.innerText = `${row}-${col}`;
        blocks[`${row}-${col}`] = block;
    }
}


function render() {
    let head = null;

    blocks[`${food.x}-${food.y}`].classList.add('food');
    moveSound.play();

    if(direction === 'left') {
        head = { 
            x: snake[0].x,
            y: snake[0].y - 1
        }
    }
    else if(direction === 'right') {
        head = { 
            x: snake[0].x,
            y: snake[0].y + 1
        }
    }
    else if(direction === 'down') {
        head = { 
            x: snake[0].x + 1,
            y: snake[0].y 
        }
    }
    else if(direction === 'up') {
        head = { 
            x: snake[0].x - 1,
            y: snake[0].y  
        }
    }

    // if snake touches the boundary
    if(head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        gameOverSound.play();
        // alert("Game Over");
        clearInterval(intervalId);

        modal.style.display = 'flex';
        startGameModal.style.display = 'none';
        gameOverModal.style.display = 'flex';
        
        return;
    }

    // if snake eats itself
    if(snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOverSound.play();
        // alert("Game Over - Snake ate itself");
        clearInterval(intervalId);

        modal.style.display = 'flex';
        startGameModal.style.display = 'none';
        gameOverModal.style.display = 'flex';
        
        return;
    }
    
    console.log(head in snake)

    // food consumption by snake
    if(head.x == food.x && head.y == food.y) {
        foodSound.play();

        blocks[`${food.x}-${food.y}`].classList.remove('food');
        food = { 
            x: Math.floor(Math.random()*rows),
            y: Math.floor(Math.random()*cols)
        };
        blocks[`${food.x}-${food.y}`].classList.add('food');

        snake.unshift(head);

        score += 10;
        scoreElement.innerHTML = score;

        if(score > highScore) {
            highScore = score;
            localStorage.setItem('highScore', highScore.toString());
        }
    }

    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`]
        .classList.remove('fill');
    })

    snake.unshift(head);
    snake.pop();

    snake.forEach(segment => {
        // console.log(blocks[`${segment.x}-${segment.y}`]);
        blocks[`${segment.x}-${segment.y}`]
        .classList.add('fill');
    })
}


startButton.addEventListener('click', () => {
    musicSound.play();
    
    modal.style.display = 'none';

    intervalId = setInterval(() => {
        render();
    }, 300);

    timerIntervalId = setInterval(() => {
        let [min, sec] = time.split('-').map(Number);
        
        if(sec == 59) {
            min += 1;
            sec = 0;
        } else {
            sec += 1;
        }

        // if(sec < 10 && min < 10) time = `0${min}-0${sec}`;
        // else if(sec < 10) time = `${min}-0${sec}`;
        // else if(min < 10) time = `0${min}-${sec}`;
        // else time = `${min}-${sec}`;

        const formattedMin = min < 10 ? `0${min}` : min;
        const formattedSec = sec < 10 ? `0${sec}` : sec;

        time = `${formattedMin}-${formattedSec}`;
        
        timeElement.innerHTML = time;
    }, 1000)
})

restartButton.addEventListener('click', restartGame);


function restartGame() {
    blocks[`${food.x}-${food.y}`].classList.remove('food');
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove('fill');
    })

    score = 0;
    time = `00-00`;
    
    highScore = localStorage.getItem('highScore');
    
    scoreElement.innerHTML = score;
    timeElement.innerHTML = time;
    highScoreElement.innerHTML = highScore;

    modal.style.display = 'none';
    direction = 'down';

    snake = [
        { x: 1, y: 3 }
    ];
    food = { 
        x: Math.floor(Math.random()*rows),
        y: Math.floor(Math.random()*cols)
    };

    intervalId = setInterval(() => {
        render();
    }, 300);
}


addEventListener('keydown', event => {
    // console.log(event.key)
    if(event.key == 'ArrowUp') {
        direction = 'up';
    } else if(event.key == 'ArrowRight') {
        direction = 'right';
    } else if(event.key == 'ArrowLeft') {
        direction = 'left';
    } else {
        direction = 'down';
    }
})