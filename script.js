const canvas =
  document.getElementById("gameCanvas");

const ctx =
  canvas.getContext("2d");

const nextCanvas =
  document.getElementById("nextCanvas");

const nextCtx =
  nextCanvas.getContext("2d");

const scoreText =
  document.getElementById("score");

const highScoreText =
  document.getElementById("highScore");

const levelText =
  document.getElementById("level");

const linesText =
  document.getElementById("lines");

const ROWS = 20;
const COLS = 10;
const SIZE = 30;

canvas.width = COLS * SIZE;
canvas.height = ROWS * SIZE;

const COLORS = [
  null,
  "#00e5ff",
  "#ffea00",
  "#7c4dff",
  "#69f0ae",
  "#ff5252",
  "#ff9100",
  "#40c4ff"
];

const SHAPES = [

  [],

  [[1,1,1,1]],

  [
    [2,2],
    [2,2]
  ],

  [
    [0,3,0],
    [3,3,3]
  ],

  [
    [0,4,4],
    [4,4,0]
  ],

  [
    [5,5,0],
    [0,5,5]
  ],

  [
    [6,0,0],
    [6,6,6]
  ],

  [
    [0,0,7],
    [7,7,7]
  ]
];

let board;
let piece;
let nextPiece;

let score = 0;
let level = 1;
let lines = 0;

let dropSpeed = 600;

let gameLoop;

let isPaused = false;
let gameStarted = false;

let highScore =
  localStorage.getItem("tetraNovaHigh") || 0;

highScoreText.innerText =
  highScore;

// Create Board
function createBoard(){

  board = [];

  for(let r = 0; r < ROWS; r++){

    board.push(
      Array(COLS).fill(0)
    );
  }
}

// Random Piece
function randomPiece(){

  const type =
    Math.floor(Math.random() * 7) + 1;

  return {

    x: 3,

    y: 0,

    shape: SHAPES[type],

    color: type
  };
}

// Draw Square
function drawSquare(x,y,color){

  ctx.fillStyle = COLORS[color];

  ctx.fillRect(
    x * SIZE,
    y * SIZE,
    SIZE - 1,
    SIZE - 1
  );

  ctx.shadowColor = COLORS[color];

  ctx.shadowBlur = 10;
}

// Draw Board
function drawBoard(){

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  for(let r = 0; r < ROWS; r++){

    for(let c = 0; c < COLS; c++){

      if(board[r][c]){

        drawSquare(
          c,
          r,
          board[r][c]
        );
      }
    }
  }
}

// Draw Piece
function drawPiece(){

  piece.shape.forEach((row,r)=>{

    row.forEach((value,c)=>{

      if(value){

        drawSquare(
          piece.x + c,
          piece.y + r,
          piece.color
        );
      }
    });
  });
}

// Collision
function collision(dx,dy,shape){

  for(let r = 0; r < shape.length; r++){

    for(let c = 0; c < shape[r].length; c++){

      if(!shape[r][c]) continue;

      let newX =
        piece.x + c + dx;

      let newY =
        piece.y + r + dy;

      if(
        newX < 0 ||
        newX >= COLS ||
        newY >= ROWS
      ){

        return true;
      }

      if(
        newY >= 0 &&
        board[newY][newX]
      ){

        return true;
      }
    }
  }

  return false;
}

// Merge Piece
function mergePiece(){

  piece.shape.forEach((row,r)=>{

    row.forEach((value,c)=>{

      if(value){

        board[
          piece.y + r
        ][
          piece.x + c
        ] = piece.color;
      }
    });
  });
}

// Rotate
function rotate(){

  const rotated =
    piece.shape[0].map((_,i)=>
      piece.shape.map(row=>row[i]).reverse()
    );

  if(!collision(0,0,rotated)){

    piece.shape = rotated;
  }
}

// Clear Lines
function clearLines(){

  let cleared = 0;

  outer:
  for(let r = ROWS - 1; r >= 0; r--){

    for(let c = 0; c < COLS; c++){

      if(board[r][c] === 0){

        continue outer;
      }
    }

    board.splice(r,1);

    board.unshift(
      Array(COLS).fill(0)
    );

    cleared++;

    r++;
  }

  if(cleared > 0){

    lines += cleared;

    score += cleared * 100 * level;

    if(score > highScore){

      highScore = score;

      localStorage.setItem(
        "tetraNovaHigh",
        highScore
      );

      highScoreText.innerText =
        highScore;
    }

    level =
      Math.floor(lines / 10) + 1;

    dropSpeed =
      Math.max(
        100,
        600 - (level - 1) * 50
      );

    restartLoop();

    updateUI();
  }
}

// Update UI
function updateUI(){

  scoreText.innerText = score;

  levelText.innerText = level;

  linesText.innerText = lines;
}

// Draw Next Piece
function drawNext(){

  nextCtx.clearRect(
    0,
    0,
    120,
    120
  );

  nextPiece.shape.forEach((row,r)=>{

    row.forEach((value,c)=>{

      if(value){

        nextCtx.fillStyle =
          COLORS[nextPiece.color];

        nextCtx.fillRect(
          c * 25 + 20,
          r * 25 + 20,
          24,
          24
        );
      }
    });
  });
}

// Drop
function drop(){

  if(collision(0,1,piece.shape)){

    mergePiece();

    clearLines();

    piece = nextPiece;

    nextPiece = randomPiece();

    drawNext();

    if(collision(0,0,piece.shape)){

      endGame();

      return;
    }

  } else {

    piece.y++;
  }

  draw();
}

// Draw Everything
function draw(){

  drawBoard();

  drawPiece();
}

// Loop
function restartLoop(){

  clearInterval(gameLoop);

  gameLoop =
    setInterval(()=>{

      if(!isPaused){

        drop();
      }

    }, dropSpeed);
}

// Start Game
function startGame(){

  createBoard();

  score = 0;
  lines = 0;
  level = 1;

  updateUI();

  piece = randomPiece();

  nextPiece = randomPiece();

  drawNext();

  draw();

  restartLoop();

  gameStarted = true;
}

// End Game
function endGame(){

  clearInterval(gameLoop);

  gameStarted = false;

  alert(
    "Game Over!\nScore: " + score
  );
}

// Controls
document.addEventListener(
  "keydown",
  e => {

    if(!gameStarted) return;

    if(e.key === "ArrowLeft"){

      if(!collision(-1,0,piece.shape)){

        piece.x--;
      }
    }

    if(e.key === "ArrowRight"){

      if(!collision(1,0,piece.shape)){

        piece.x++;
      }
    }

    if(e.key === "ArrowDown"){

      drop();
    }

    if(e.key === "ArrowUp"){

      rotate();
    }

    if(e.code === "Space"){

      while(
        !collision(0,1,piece.shape)
      ){

        piece.y++;
      }

      drop();
    }

    draw();
  }
);

// Buttons
document
.getElementById("startBtn")
.addEventListener(
  "click",
  ()=>{

    if(gameStarted) return;

    startGame();
  }
);

document
.getElementById("pauseBtn")
.addEventListener(
  "click",
  ()=>{

    if(!gameStarted) return;

    isPaused = !isPaused;

    document
    .getElementById("pauseBtn")
    .innerText =
      isPaused
      ? "Resume"
      : "Pause";
  }
);

document
.getElementById("restartBtn")
.addEventListener(
  "click",
  ()=>{

    startGame();

    isPaused = false;

    document
    .getElementById("pauseBtn")
    .innerText =
      "Pause";
  }
);

document
.getElementById("endBtn")
.addEventListener(
  "click",
  endGame
);