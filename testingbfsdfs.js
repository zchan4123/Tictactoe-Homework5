/*
 * BFS and DFS over Tic-Tac-Toe board states.
 *
 * Q1: BFS and DFS visit the same number of states. What is different about
 *     the order they visit them in?
 * A1: BFS uses a queue, so it takes boards out in the order they were added.
 *     It finishes every board that is 1 move away before any board that is
 *     2 moves away, so it goes level by level. DFS uses a stack, so it always
 *     takes the newest board first and follows one line of moves all the way
 *     to a finished game before it backs up and tries another branch. They end
 *     up visiting the same set of boards, just in a different order.
 *
 * Q2: Why does the code keep a visited Set, and what is stored in it?
 * A2: The same board can be reached by playing the same moves in a different
 *     order, so without the Set we would process and count it more than once.
 *     The Set stores a string key for each board (JSON.stringify of the flat
 *     9-cell array), because a Set compares arrays by reference, not by their
 *     contents, so two equal boards would not match as arrays.
 */

let board = ["x", "x", null, null, "o", "o", null, null, null];

function getNextState(board, player) {
  let state = [];

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      const next = [...board];
      next[i] = player;

      state.push(next);
    }
  }

  // return something

  return state;
}

function bfs(startboard) {
  let queue = [startboard];
  let visited = new Set();
  let head = 0;

  while (head < queue.length) {
    const board = queue[head++];

    const key = JSON.stringify(board);

    if (visited.has(key)) continue;

    visited.add(key);
    console.log("bfs");
    printBoard(board);

    if (isGameOver(board)) continue;

    const player = getNextPlayer(board);

    queue.push(...getNextState(board, player));
  }
}

function dfs(startboard) {
  let stack = [startboard];
  let visited = new Set();

  while (stack.length > 0) {
    const board = stack.pop();

    const key = JSON.stringify(board);

    if (visited.has(key)) continue;

    visited.add(key);
    console.log("DFS");
    printBoard(board);

    if (isGameOver(board)) continue;

    const player = getNextPlayer(board);

    stack.push(...getNextState(board, player));
  }
}

function getNextPlayer(board) {
  const x = board.filter((c) => c === "x").length;

  const o = board.filter((c) => c === "o").length;

  return x === o ? "x" : "o";
}

function isGameOver(board) {
  const wins = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const winner = wins.some(
    ([a, b, c]) =>
      board[a] != null && board[a] === board[b] && board[b] === board[c],
  );

  return winner || board.every((c) => c !== null);
}

function printBoard(board) {
  for (let i = 0; i < 9; i += 3) {
    console.log(
      board
        .slice(i, i + 3)
        .map((c) => c ?? "-")
        .join(" | "),
    );
  }
  console.log("---------");
}




console.log("==== DFS ====");

dfs(board);
