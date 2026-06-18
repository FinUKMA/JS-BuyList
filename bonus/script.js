const initialBoard = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

let currentBoard = JSON.parse(JSON.stringify(initialBoard));

function formatDataForWDR(board) {
    const data = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            data.push({
                "Рядок": `R${r + 1}`,
                "Колонка": `C${c + 1}`,
                "Значення": board[r][c] === 0 ? null : board[r][c], 
                "IsFixed": initialBoard[r][c] !== 0 
            });
        }
    }
    return data;
}

const pivot = new WebDataRocks({
    container: "#wdr-component",
    toolbar: false, 
    report: {
        dataSource: {
            data: formatDataForWDR(currentBoard)
        },
        slice: {
            rows: [{ uniqueName: "Рядок" }],
            columns: [{ uniqueName: "Колонка" }],
            measures: [{ uniqueName: "Значення", aggregation: "sum" }]
        },
        options: {
            grid: {
                showGrandTotals: "off", 
                showTotals: "off",
                showHeaders: false
            },
            drillThrough: false
        }
    }
});

pivot.on('celldoubleclick', function(cellData) {
    if (cellData.type !== "value") return;

    const rIndex = parseInt(cellData.rows[0].caption.replace('R', '')) - 1;
    const cIndex = parseInt(cellData.columns[0].caption.replace('C', '')) - 1;

    if (initialBoard[rIndex][cIndex] !== 0) {
        alert("Це стартове число, його не можна змінити!");
        return;
    }

    const input = prompt("Введіть число від 1 до 9 (або залиште порожнім для очищення):");
    
    if (input === null) return; 

    const num = parseInt(input);

    if (input === "") {
        currentBoard[rIndex][cIndex] = 0; 
    } else if (num >= 1 && num <= 9) {
        currentBoard[rIndex][cIndex] = num;
    } else {
        alert("Некоректне значення! Тільки числа від 1 до 9.");
        return;
    }

    updateGrid();
    checkWinCondition();
});

function updateGrid() {
    pivot.updateData({
        data: formatDataForWDR(currentBoard)
    });
}

function checkWinCondition() {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (currentBoard[r][c] === 0) return; 
        }
    }

    if (isValidSudoku(currentBoard)) {
        document.getElementById('game-status').textContent = "Перемога! 🎉";
        document.getElementById('game-status').style.color = "green";
    } else {
        document.getElementById('game-status').textContent = "Є помилки!";
        document.getElementById('game-status').style.color = "red";
    }
}

function isValidSudoku(board) {
    for (let i = 0; i < 9; i++) {
        const row = new Set(); 
        const col = new Set(); 
        const box = new Set();
        
        for (let j = 0; j < 9; j++) {
            if (row.has(board[i][j])) return false;
            row.add(board[i][j]);
            
            if (col.has(board[j][i])) return false;
            col.add(board[j][i]);
            
            const r = 3 * Math.floor(i / 3) + Math.floor(j / 3);
            const c = 3 * (i % 3) + (j % 3);
            
            if (box.has(board[r][c])) return false;
            box.add(board[r][c]);
        }
    }
    return true; 
}

document.getElementById('reset-btn').addEventListener('click', () => {
    currentBoard = JSON.parse(JSON.stringify(initialBoard));
    updateGrid();
    document.getElementById('game-status').textContent = "Гра триває";
    document.getElementById('game-status').style.color = "inherit";
});