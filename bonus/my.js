let testInitial = [{row:1, column:1, value:1},
                  {row:1, column:2, value:2},
                  {row:1, column:3, value:3},
                  {row:1, column:4, value:4},
                  {row:2, column:1, value:5},
                  {row:2, column:2, value:6},
                  {row:2, column:3, value:7},
                  {row:2, column:4, value:8},
                  {row:3, column:1, value:9},
                  {row:3, column:2, value:10},
                  {row:3, column:3, value:11},
                  {row:3, column:4, value:12},
                  {row:4, column:1, value:13},
                  {row:4, column:2, value:14},
                  {row:4, column:3, value:" "},
                  {row:4, column:4, value:15}]

const size = 4;
const totalCells = 16;

let currentGrid = generateSolvableGrid();
//let currentGrid = testInitial;

var pivot = new WebDataRocks({
	container: "#wdr-component",
	toolbar: false,
    height: 152,
    width: 502,
    report: {
    dataSource: {data: currentGrid},
    slice: {
        rows:[{uniqueName: "row"}],
        columns:[{uniqueName: "column"}],
        measures: [{uniqueName: "value"}]},
    options: {
        configuratorButton: false,
        drillThrough: false,
        sorting: "off",
        showHeaders: false,
        showGrandTotals: "none",
        showTotals: "none",
        showHierarchyCaptions: false
    }
    
  }
});



function handleClick(cell) {
    //console.log("1. row, col " + cell.rowIndex + " " + cell.columnIndex);
    const emptyCell = currentGrid.find(c => c.value === " ");
    if (cell.value === " ") return;
    //console.log('cell:', cell);
    //console.log('emptyCell:', emptyCell);

    const rows = [1,2,3,4];
    const columns = [1,2,3,4];
    const clickedR = rows.indexOf(cell.rowIndex)+1;
    const emptyR = emptyCell.row;
    const clickedC = columns.indexOf(cell.columnIndex)+1;
    const emptyC = emptyCell.column;
    //console.log("2. row, col " + cell.rowIndex + " " + cell.columnIndex);
    const isClose = ((Math.abs(clickedR - emptyR) === 1 && clickedC === emptyC) || (Math.abs(clickedC - emptyC) === 1 && clickedR === emptyR));
    //console.log(isClose, clickedR, emptyR, clickedC , emptyC, Math.abs(clickedR - emptyR))
    //console.log("3. row, col " + cell.rowIndex + " " + cell.columnIndex);

    if(isClose) {
        //console.log("cell aaaaaa " + cell.value)
        //console.log("empty aaaaaa " + emptyCell.value)
        emptyCell.value = cell.value;
        //console.log("empty aaaaaa " + emptyCell.value)
        //console.log("cell aaaaaa " + cell.value) 
        let record = currentGrid.find(item => item.row === clickedR && item.column === clickedC);
        if (record) {
            record.value = " ";
        }

        //console.log("4. row, col " + cell.rowIndex + " " + cell.columnIndex);
        
        pivot.updateData({data: currentGrid});
        checkWin(currentGrid);
        //console.log("empty aaaaaa " + emptyCell.value)
        //console.log("5. row, col " + cell.rowIndex + " " + cell.columnIndex);
    }
    //console.log("6. row, col " + cell.rowIndex + " " + cell.columnIndex);

};

function checkWin(data) {
    for (let cell of data) {
        const index = (cell.row - 1) * size + (cell.column - 1);
        const expectedValue = (index === totalCells - 1) ? " " : index + 1;
        if (cell.value !== expectedValue) return false;
    }
    console.log("You won");
    alert("You have won!");
    return true;
};

pivot.on('cellclick', handleClick);



function generateRandomGrid() {
    const numbers = Array.from({ length: totalCells - 1 }, (_, i) => i + 1);
    numbers.push(" ");

    for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    const grid = [];
    for (let index = 0; index < totalCells; index++) {
        const row = Math.floor(index / size) + 1;
        const col = (index % size) + 1;
        grid.push({
            row: row,
            column: col,
            value: numbers[index]
        });
        }
        return grid;
}

function isSolvable(grid) {
    const arr = grid.map(c => c.value).filter(val => val !== "");
    let invCount = 0;

    for (let i = 0; i < arr.length - 1; i++) {
        for (let j = i + 1; j < arr.length; j++) {
        if (arr[i] > arr[j]) invCount++;
        }
    }

    const blankIndex = grid.findIndex(c => c.value === " ");
    const blankRow = Math.floor(blankIndex / size);

    if (size % 2 !== 0) {
        return invCount % 2 === 0;
    } else {
        return (invCount + blankRow) % 2 !== 0;
    }
}

function generateSolvableGrid() {
    let grid;
    do {
        grid = generateRandomGrid();
    } while (!isSolvable(grid));
    return grid;
}