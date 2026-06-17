const moveCounter = document.querySelector("span");

let board = [];

for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 4; j++) {
    board.push({"row": `${i}`, "column": `${j}`, "value": (i*4) + j + 1},)
  }
}
board[15].value = null;

function getTableData() {
  return [
    {
      "row": { "type": "string" },
      "column": { "type": "string" },
      "value": { "type": "number" }
    },
    ...board
  ];
}

function getNeighborsIndices(cellIndex) {
  let validIndices = [];
  
  if (cellIndex % 4 !== 0) validIndices.push(cellIndex - 1);
  if ((cellIndex + 1) % 4 !== 0) validIndices.push(cellIndex + 1);
  if (cellIndex >= 4) validIndices.push(cellIndex - 4);
  if (cellIndex <= 11) validIndices.push(cellIndex + 4);
  
  return validIndices;
}

function swapCells(firstCellIndex, secondCellIndex) {
  const cellA = board[firstCellIndex];
  const cellB = board[secondCellIndex];

  [cellA.value, cellB.value] = [cellB.value, cellA.value];
}

function randomizeGameBoard() {
  let currentCell = 15;

  for (let i = 0; i < 100; i++) {
    const neighbors = getNeighborsIndices(currentCell);
    const randomNeighbor = Math.floor(Math.random() * (neighbors.length));

    console.log(`Обміняно з: ${board[neighbors[randomNeighbor]].value}`);
    swapCells(currentCell, neighbors[randomNeighbor]);
   
    currentCell = neighbors[randomNeighbor];
  }
}

function checkWin() {
  for (let i = 0; i < 15; i++) {
    if (board[i].value !== i+1) return false;
  }

  return true;
}

randomizeGameBoard();

const pivot = new WebDataRocks({
  container: "#pivotContainer",
  toolbar: false,
  report: {
    dataSource: {
      data: getTableData()
    },
    slice: {
      rows: [{uniqueName: "row"}],
      columns: [
        {uniqueName: "column"},
        {uniqueName: "Measures"}
      ],
      measures: [{uniqueName: "value", aggregation: "sum"}]
    },
    options: {
      grid: {
        showHeaders: false,
        showHierarchyCaptions: false,
        showTotals: "off",
        showGrandTotals: "off"
      }
    },
    tableSizes: {
      columns: [
        { idx: 0, width: 80 }, { idx: 1, width: 80 },
        { idx: 2, width: 80 }, { idx: 3, width: 80 }, { idx: 4, width: 80 }
      ],
      rows: [
        { idx: 0, height: 80 }, { idx: 1, height: 80 },
        { idx: 2, height: 80 }, { idx: 3, height: 80 }, { idx: 4, height: 80 }
      ]
    }
  },
  customizeCell: (builder, { type, value }) => {
    if (type !== "value") return;

    builder.text = value 
      ? `<div class="value-cell">${value}</div>` 
      : `<div class="empty-cell"></div>`;
  }
});

pivot.on("cellclick", (cellData) => {
  if (!cellData.measure) return;

  const cellRow = +(cellData.rows[0].caption);
  const cellColumn = +(cellData.columns[0].caption);
  const currentCellIndex = cellRow * 4 + cellColumn;

  let neighbors = [];
  const neighborsIndices = getNeighborsIndices(currentCellIndex);
  neighborsIndices.map(neighborIndex => neighbors.push(board[neighborIndex]));

  const freeNeighbor = neighbors.find(cell => !cell.value);

  if (!freeNeighbor) return;
  const freeNeighborIndex = (+freeNeighbor.row * 4) + (+freeNeighbor.column);

  swapCells(currentCellIndex, freeNeighborIndex);
  let currentReport = pivot.getReport();
  currentReport.dataSource.data = getTableData();
  pivot.setReport(currentReport);

  let counterValue = +(moveCounter.textContent);
  moveCounter.textContent = ++counterValue;

  if (checkWin()) {
    setTimeout(() => {
      const counterValue = +(moveCounter.textContent);
      let repeatGame = confirm(`Вітаю! Ви пройшли головоломку за ${counterValue} ходів! Бажаєте повторити?`);
      
      if (repeatGame) {
        moveCounter.textContent = 0;

        randomizeGameBoard();

        let currentReport = pivot.getReport();
        currentReport.dataSource.data = getTableData();
        pivot.setReport(currentReport);
      }
    }, 100);
  }
});