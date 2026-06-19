const ROWS = 9;
const COLS = 9;
const MINES_TOTAL = 10;

const SYM_CLOSED = "⬜";
const SYM_FLAG   = "🚩";
const SYM_MINE   = "💣";


let gridData = [];
let gameOver = false;
let gameWon = false;
let flagMode = false;
let timerInterval = null;
let seconds = 0;
let timerStarted = false;
let explodedRow = -1;
let explodedCol = -1;

const elMineCounter = document.getElementById("mine-counter");
const elTimer       = document.getElementById("timer");
const elFace        = document.getElementById("face");
const elModeToggle  = document.getElementById("mode-toggle");
const elModeIcon    = document.getElementById("mode-icon");
const elModeText    = document.getElementById("mode-text");
const elRestartBtn  = document.getElementById("restart-btn");


let pivot = null;



function generateGrid() 
{
    const data = [];

    for (let r = 0; r < ROWS; r++) 
    {
        for (let c = 0; c < COLS; c++) 
        {
            data.push({
                Row: `Рядок ${r + 1}`,
                Col: `Кол ${c + 1}`,
                IsMine: false,
                MinesAround: 0,
                IsOpen: false,
                IsFlagged: false,
                Display: SYM_CLOSED,
                _row: r,
                _col: c
            });
        }
    }

    let minesPlaced = 0;
    while (minesPlaced < MINES_TOTAL) 
    {
        const idx = Math.floor(Math.random() * data.length);
        if (!data[idx].IsMine) 
        {
            data[idx].IsMine = true;
            minesPlaced++;
        }
    }

    for (let r = 0; r < ROWS; r++) 
    {
        for (let c = 0; c < COLS; c++) 
        {
            const cell = getCellByRC(data, r, c);
            if (cell.IsMine) continue; // для мін не рахуємо
            let count = 0;
            forEachNeighbor(r, c, (nr, nc) => {
                const neighbor = getCellByRC(data, nr, nc);
                if (neighbor && neighbor.IsMine) count++;
            });
            cell.MinesAround = count;
        }
    }

    return data;
}


function getCellByRC(data, row, col) 
{
    return data[row * COLS + col];
}


function forEachNeighbor(row, col, callback) 
{
    for (let dr = -1; dr <= 1; dr++) 
    {
        for (let dc = -1; dc <= 1; dc++) 
        {
            if (dr === 0 && dc === 0) continue;
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) 
            {
                callback(nr, nc);
            }
        }
    }
}



function startGame() {
    gameOver = false;
    gameWon = false;
    flagMode = false;
    seconds = 0;
    timerStarted = false;
    explodedRow = -1;
    explodedCol = -1;
    clearInterval(timerInterval);
    timerInterval = null;

    elFace.textContent = "🙂";
    elTimer.textContent = "000";
    elModeIcon.textContent = "⛏️";
    elModeText.textContent = "Копати";
    elModeToggle.classList.remove("flag-mode");
    document.body.classList.remove("game-won");

    gridData = generateGrid();
    updateMineCounter();

    if (pivot) 
        {
        applyReport();
    }
}


function updateMineCounter() 
{
    const flagsCount = gridData.filter(c => c.IsFlagged).length;
    const remaining = MINES_TOTAL - flagsCount;
    elMineCounter.textContent = String(remaining).padStart(2, "0");
}



function startTimer() 
{
    if (timerStarted) return;
    timerStarted = true;
    timerInterval = setInterval(() => {
        seconds++;
        if (seconds > 999) seconds = 999;
        elTimer.textContent = String(seconds).padStart(3, "0");
    }, 1000);
}


function stopTimer() 
{
    clearInterval(timerInterval);
    timerInterval = null;
}



function buildReport() 
{
    return {
        dataSource: {
            data: prepareDataForWDR()
        },
        slice: {
            rows: [{ uniqueName: "Row" }],
            columns: [{ uniqueName: "Col" }],
            measures: [{
                uniqueName: "Display",
                aggregation: "max"
            }]
        },
        options: {
            grid: {
                type: "classic",
                showGrandTotals: "off",
                showTotals: "off"
            },
            showAggregationLabels: false
        }
    };
}


function prepareDataForWDR() 
{
    return gridData.map(cell => ({
        Row: cell.Row,
        Col: cell.Col,
        Display: cell.Display
    }));
}


function applyReport() 
{
    pivot.setReport(buildReport());
}



function refreshPivot() 
{
    if (!pivot) return;
    pivot.updateData({ data: prepareDataForWDR() });
}



function onCustomizeCell(cell, data) 
{
    if (!data || data.type !== "value") return;

    const rowName = (data.rows && data.rows.length > 0) ? (data.rows[0].caption || data.rows[0].member) : null;
    const colName = (data.columns && data.columns.length > 0) ? (data.columns[0].caption || data.columns[0].member) : null;

    if (!rowName || !colName) return;

    const cellObj = gridData.find(c => c.Row === rowName && c.Col === colName);
    if (!cellObj) return;

    const value = cellObj.Display;
    cell.text = value;

    if (value === SYM_CLOSED) 
    {
        cell.addClass("cell-closed");
    } 
    else if (value === SYM_FLAG) 
    {
        cell.addClass("cell-flag");
    } 
    else if (value === SYM_MINE) 
    {
        if (cellObj._row === explodedRow && cellObj._col === explodedCol) 
        {
            cell.addClass("cell-mine-exploded");
        }
        else 
        {
            cell.addClass("cell-mine");
        }
    } 
    else if (value === "·") 
    {
        cell.addClass("cell-open-0");
        cell.text = "";
    } 
    else 
    {
        const num = parseInt(value, 10);
        if (!isNaN(num) && num >= 1 && num <= 8) {
            cell.addClass("cell-open-number");
            cell.addClass("cell-num-" + num);
        }
    }
}


function onCellClick(cellData) 
{
    if (gameOver || gameWon) return;

    if (!cellData || !cellData.rows || cellData.rows.length === 0 ||
        !cellData.columns || cellData.columns.length === 0) {
        return;
    }

    if (!cellData.measure) return;

    const rowName = cellData.rows[0].caption || cellData.rows[0].member;


    const colObj = cellData.columns.find(c => c.hierarchyName === "Col" || (c.caption && c.caption.startsWith("Кол")));
    if (!colObj) return;
    const colName = colObj.caption || colObj.member;

    const cell = gridData.find(c => c.Row === rowName && c.Col === colName);
    if (!cell) return;

    startTimer();

    if (flagMode) 
    {
        handleFlagClick(cell);
    } 
    else 
    {
        handleDigClick(cell);
    }
}


function handleDigClick(cell) 
{

    if (cell.IsOpen || cell.IsFlagged) return;

    if (cell.IsMine) 
    {

        handleGameOver(cell);
    } 
    else if (cell.MinesAround === 0) 
    {
        openCell(cell);
        floodFill(cell._row, cell._col);
        refreshPivot();
        checkWin();
    } 
    else 
    {
        openCell(cell);
        refreshPivot();
        checkWin();
    }
}


function handleFlagClick(cell) 
{
    if (cell.IsOpen) return;


    cell.IsFlagged = !cell.IsFlagged;
    cell.Display = cell.IsFlagged ? SYM_FLAG : SYM_CLOSED;

    updateMineCounter();
    refreshPivot();
}


function openCell(cell) 
{
    if (cell.IsOpen || cell.IsFlagged) return;
    cell.IsOpen = true;

    if (cell.MinesAround === 0)
    {
        cell.Display = "·";
    } 
    else 
    {
        cell.Display = String(cell.MinesAround);
    }
}


function floodFill(row, col) 
{
    forEachNeighbor(row, col, (nr, nc) => {
        const neighbor = getCellByRC(gridData, nr, nc);
        if (neighbor.IsOpen || neighbor.IsFlagged || neighbor.IsMine) return;

        openCell(neighbor);

        if (neighbor.MinesAround === 0) 
        {
            floodFill(nr, nc);
        }
    });
}



function handleGameOver(clickedMine) {
    gameOver = true;
    stopTimer();


    explodedRow = clickedMine._row;
    explodedCol = clickedMine._col;


    gridData.forEach(cell => {
        if (cell.IsMine) {
            cell.IsOpen = true;
            cell.Display = SYM_MINE;
        }
    });


    elFace.textContent = "😵";



    refreshPivot();
}


function checkWin() 
{
    const nonMineCells = gridData.filter(c => !c.IsMine);
    const allOpened = nonMineCells.every(c => c.IsOpen);

    if (allOpened) 
    {
        gameWon = true;
        stopTimer();

        elFace.textContent = "😎";

        gridData.forEach(cell => {
            if (cell.IsMine && !cell.IsFlagged) {
                cell.IsFlagged = true;
                cell.Display = SYM_FLAG;
            }
        });
        updateMineCounter();

        document.body.classList.add("game-won");

        refreshPivot();
    }
}



elRestartBtn.addEventListener("click", () => {
    startGame();
});

elModeToggle.addEventListener("click", () => {
    flagMode = !flagMode;

    if (flagMode) 
    {
        elModeIcon.textContent = "🚩";
        elModeText.textContent = "Прапорець";
        elModeToggle.classList.add("flag-mode");
    } 
    else 
    {
        elModeIcon.textContent = "⛏️";
        elModeText.textContent = "Копати";
        elModeToggle.classList.remove("flag-mode");
    }
});



let cellClickRegistered = false;

function initPivot() 
{
    gridData = generateGrid();
    updateMineCounter();

    pivot = new WebDataRocks({
        container: "#wdr-container",
        toolbar: false,
        width: "100%",
        height: "auto",
        report: buildReport(),
        customizeCell: onCustomizeCell,
        reportcomplete: function () {
            if (!cellClickRegistered) 
            {
                cellClickRegistered = true;
                pivot.on("cellclick", onCellClick);
            }
        }
    });
}

document.addEventListener("DOMContentLoaded", initPivot);
