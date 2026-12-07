import { toSearchBoard, bfs, dfs } from "./search.js";

const WIN_LINES = [
  [[0, 0], [0, 1], [0, 2]],
  [[1, 0], [1, 1], [1, 2]],
  [[2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1]],
  [[0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 0]],
];

class GameState {
  constructor() {
    this.count = 0;
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
    this.whichPlayer = "X";
  }
  reset() {
    this.count = 0;
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
    this.whichPlayer = "X";
  }
  makeMove(row, col) {
    if (this.board[row][col] === "") {
      this.board[row][col] = this.whichPlayer;
      this.count++;
      this.whichPlayer = this.whichPlayer === "X" ? "O" : "X";
      return true;
    }
    return false;
  }
  // Undo: clear a square and give the turn back
  undoMove(row, col) {
    if (this.board[row][col] !== "") {
      this.whichPlayer = this.board[row][col];
      this.board[row][col] = "";
      this.count--;
    }
  }
  checkWinner() {
    const b = this.board;
    for (let i = 0; i < 3; i++) {
      if (b[i][0] && b[i][0] === b[i][1] && b[i][1] === b[i][2]) return b[i][0];
      if (b[0][i] && b[0][i] === b[1][i] && b[1][i] === b[2][i]) return b[0][i];
    }
    if (b[0][0] && b[0][0] === b[1][1] && b[1][1] === b[2][2]) return b[0][0];
    if (b[0][2] && b[0][2] === b[1][1] && b[1][1] === b[2][0]) return b[0][2];
    return null;
  }
  // Returns the 3 winning squares, or null
  getWinningLine() {
    const b = this.board;
    for (const line of WIN_LINES) {
      const [[r1, c1], [r2, c2], [r3, c3]] = line;
      if (b[r1][c1] && b[r1][c1] === b[r2][c2] && b[r2][c2] === b[r3][c3]) {
        return line;
      }
    }
    return null;
  }
  getCurrentPlayer() {
    return this.whichPlayer;
  }
  getBoard() {
    return this.board;
  }
  getCount() {
    return this.count;
  }
}

// ----- page elements -----
const htmlboard = document.querySelector(".board");
const cells = htmlboard.querySelectorAll("td");
const statusLine = document.querySelector(".status");
const searchResult = document.querySelector(".searchresult");
const startButton = document.querySelector(".strbtn");
const restartButton = document.querySelector(".restartbtn");
const undoButton = document.querySelector(".undobtn");
const bfsButton = document.querySelector(".bfsbtn");
const dfsButton = document.querySelector(".dfsbtn");
const resetScoresButton = document.querySelector(".resetscoresbtn");
const xScoreEl = document.querySelector(".xscore");
const oScoreEl = document.querySelector(".oscore");
const drawScoreEl = document.querySelector(".drawscore");

// ----- game state -----
let data = null; // null until Start is pressed
let gameOver = false;
let moveStack = []; // Undo: every move is pushed here
const scores = { X: 0, O: 0, draw: 0 };

function getCell(row, col) {
  return htmlboard.querySelector(`td[class~="${row}${col}"]`);
}

function clearBoardDisplay() {
  cells.forEach((td) => {
    td.innerHTML = "";
    td.classList.remove("win");
  });
}

function showTurn() {
  statusLine.textContent = `Turn: ${data.getCurrentPlayer()}`;
}

function updateScoreboard() {
  xScoreEl.textContent = scores.X;
  oScoreEl.textContent = scores.O;
  drawScoreEl.textContent = scores.draw;
}

function newGame() {
  if (data === null) {
    data = new GameState();
  } else {
    data.reset();
  }
  gameOver = false;
  moveStack = [];
  clearBoardDisplay();
  searchResult.textContent = "";
  showTurn();
}

// ----- Start / Restart -----
startButton.addEventListener("click", function (e) {
  e.stopPropagation();
  newGame();
});

restartButton.addEventListener("click", function (e) {
  e.stopPropagation();
  newGame();
});

// ----- board clicks -----
htmlboard.addEventListener("click", function (e) {
  const td = e.target.closest("td");
  if (!td) return;
  if (data === null) return; // game not started yet
  if (gameOver) return; // block clicks after win/draw

  const row = +td.className[0];
  const col = +td.className[1];

  const player = data.getCurrentPlayer();
  if (!data.makeMove(row, col)) return; // square already taken

  td.innerHTML = player;
  moveStack.push([row, col]);
  searchResult.textContent = "";

  const winner = data.checkWinner();
  if (winner) {
    gameOver = true;
    statusLine.textContent = `${winner} wins`;
    data.getWinningLine().forEach(([r, c]) => getCell(r, c).classList.add("win"));
    scores[winner]++;
    updateScoreboard();
  } else if (data.getCount() === 9) {
    gameOver = true;
    statusLine.textContent = "Draw";
    scores.draw++;
    updateScoreboard();
  } else {
    showTurn();
  }
});

// ----- Undo (stack) -----
undoButton.addEventListener("click", function () {
  if (data === null || gameOver || moveStack.length === 0) return;
  const [row, col] = moveStack.pop();
  data.undoMove(row, col);
  getCell(row, col).innerHTML = "";
  searchResult.textContent = "";
  showTurn();
});

// ----- BFS / DFS -----
function currentBoard2D() {
  // Before Start, search from an empty board
  return data === null ? new GameState().getBoard() : data.getBoard();
}

bfsButton.addEventListener("click", function () {
  const count = bfs(toSearchBoard(currentBoard2D()));
  searchResult.textContent = `BFS visited ${count} states`;
});

dfsButton.addEventListener("click", function () {
  const count = dfs(toSearchBoard(currentBoard2D()));
  searchResult.textContent = `DFS visited ${count} states`;
});

// ----- Scoreboard -----
resetScoresButton.addEventListener("click", function () {
  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScoreboard();
});
