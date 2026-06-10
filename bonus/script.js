let board = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, ""]
];

let moves = 0;
let pivot = null;

const movesElement = document.getElementById("moves");
const messageElement = document.getElementById("message");
const shuffleButton = document.getElementById("shuffleBtn");

function boardToData() {
  return board.map(row => ({
    col1: String(row[0]),
    col2: String(row[1]),
    col3: String(row[2]),
    col4: String(row[3])
  }));
}

function getReport() {
  return {
    dataSource: {
      data: boardToData()
    },
    slice: {
      rows: [
        { uniqueName: "col1" },
        { uniqueName: "col2" },
        { uniqueName: "col3" },
        { uniqueName: "col4" }
      ]
    },
    options: {
      grid: {
        type: "flat",
        showHeaders: false,
        showTotals: false,
        showGrandTotals: false
      }
    }
  };
}

function renderBoard() {
  if (!pivot) {
    pivot = new WebDataRocks({
      container: "#wdr-component",
      toolbar: false,
      report: getReport()
    });

    pivot.on("cellclick", function (cell) {
      const value = cell.label;

      if (value === "") {
        return;
      }

      const number = Number(value);

      if (isNaN(number)) {
        return;
      }

      const tile = findTile(number);

      if (!tile) {
        return;
      }

      moveTile(tile.row, tile.col);
    });
  } else {
    pivot.setReport(getReport());
  }
}

function findEmpty() {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (board[row][col] === "") {
        return { row, col };
      }
    }
  }

  return null;
}

function findTile(number) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (Number(board[row][col]) === number) {
        return { row, col };
      }
    }
  }

  return null;
}

function canMove(row, col) {
  const empty = findEmpty();

  if (!empty) {
    return false;
  }

  const rowDiff = Math.abs(row - empty.row);
  const colDiff = Math.abs(col - empty.col);

  return rowDiff + colDiff === 1;
}

function moveTile(row, col) {
  if (!canMove(row, col)) {
    return;
  }

  const empty = findEmpty();

  board[empty.row][empty.col] = board[row][col];
  board[row][col] = "";

  moves++;
  movesElement.textContent = moves;
  messageElement.textContent = "";

  renderBoard();

  if (isSolved()) {
    messageElement.textContent = "Вітаю! Ви зібрали п'ятнашки!";
  }
}

function isSolved() {
  const correct = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, ""]
  ];

  return JSON.stringify(board) === JSON.stringify(correct);
}

function shuffleBoard() {
  for (let i = 0; i < 100; i++) {
    const empty = findEmpty();

    const possibleMoves = [
      { row: empty.row - 1, col: empty.col },
      { row: empty.row + 1, col: empty.col },
      { row: empty.row, col: empty.col - 1 },
      { row: empty.row, col: empty.col + 1 }
    ].filter(pos =>
      pos.row >= 0 &&
      pos.row < 4 &&
      pos.col >= 0 &&
      pos.col < 4
    );

    const randomMove =
      possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

    board[empty.row][empty.col] = board[randomMove.row][randomMove.col];
    board[randomMove.row][randomMove.col] = "";
  }

  moves = 0;
  movesElement.textContent = moves;
  messageElement.textContent = "";

  renderBoard();
}

shuffleButton.addEventListener("click", shuffleBoard);

renderBoard();