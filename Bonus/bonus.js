let sudoku;
let userSudoku;
const gameState = {};

const startBttn = document.querySelector("#start-bttn");
const startScreen = document.querySelector("#start-screen");
// Початок гри
startBttn.addEventListener("click", function(event){
    sudoku = generateSudoku();
    userSudoku = generateUserSudoku(sudoku);

    // Для швидкої перевірки
    for(row of sudoku){
        console.log(row);
    }

    startScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");


    var pivot = new WebDataRocks({
        container: "#sudoku",
        toolbar: false,
        report: {
            dataSource: {
                data: convertToInlineJson(userSudoku)
            },
            grid: {
                type: "flat",
                showHeaders: false,
                showGrandTotals: "off",
            },
            slice: {
                rows: [{uniqueName: "Row", caption: " "}],
                columns: Array.from({length: 9}, (_, i) => ({uniqueName: `C${i+1}`}))
            },
            tableSizes: {
                rows: Array.from({length: 10}, (_, i) => ({ idx: i, height: 65 })),
                columns: Array.from({length: 10}, (_, i) => ({ idx: i, width: 65 }))
            }
        },
        global: {
            options: {
                sorting: "off",
                configuratorButton: false,
                configuratorButton: false
            }
        },
        reportcomplete: function() {
            insertUserInput(userSudoku);
            attachInputListeners();
        }
    });
});

// Відновити user-inputs при ресайзі
window.addEventListener("resize", function(){
    setTimeout(function(){
        insertUserInput(userSudoku);
        attachInputListeners();
        renewInputs();
    }, 100);
})

// Вставити input для вводу цифр користувачем
function insertUserInput(userSudoku){
    const template = document.querySelector("template.input-template");
    const allCells = document.querySelectorAll("div.wdr-cell");

    allCells.forEach(cell => {
        const r = parseInt(cell.dataset.r);
        const c = parseInt(cell.dataset.c);
        
        if(isNaN(r) || isNaN(c)) return;
        if(r === 0 || c === 0) return;
        if(r > 9 || c > 9) return;
        
        if(userSudoku[r - 1][c - 1] === " "){
            cell.textContent = "";
            const input = template.content.cloneNode(true).querySelector("input");
            
            input.dataset.r = r;
            input.dataset.c = c;

            cell.appendChild(input);
        }
    }
    )
}

function attachInputListeners(){
    const userInputs = document.querySelectorAll(".user-input");
    const allInputs = document.querySelectorAll(".user-input");

    userInputs.forEach(function(input){
        input.addEventListener("mousedown", function(event){
            event.stopPropagation();
        })
    });

    // Перевірка введення
    userInputs.forEach(function(input){
        input.addEventListener("input", function(event){
            const value = parseInt(event.target.value);
            if(isNaN(value) || value === 0){
                event.target.value="";
            }
        })
    });

    // Перевірка на правильність, збереження даних гри
    userInputs.forEach(function(input){
        input.addEventListener("blur", function(event){
            // Зберегти зміни
            const key = `${event.target.dataset.r}-${event.target.dataset.c}`;
            gameState[key] = {value: event.target.value};

            if(event.target.value === ""){
                event.target.classList.remove("correct", "incorrect");
                return;
            }

            const value = parseInt(event.target.value);
            event.target.classList.remove("correct", "incorrect");
            const cell = event.target.closest("div.wdr-cell");
            const row = parseInt(cell.dataset.r)-1;
            const column = parseInt(cell.dataset.c)-1;
            if(value === sudoku[row][column]){
                event.target.classList.add("correct");
                gameState[key].cls="correct";
                // Перевірка, чи гра завершена
                const allCorrect = [...allInputs].every(input => input.classList.contains("correct"));
                if(allCorrect) dialogWin.showModal();
            } else{
                event.target.classList.add("incorrect");
                gameState[key].cls="incorrect";
            }
        })
    });
}

// Оновити дані про input
function renewInputs(){
    const allInputs = document.querySelectorAll(".user-input");
    allInputs.forEach(function(input){
        const key = `${input.dataset.r}-${input.dataset.c}`;
        if(gameState[key]){
            input.value = gameState[key].value;
            if(gameState[key].cls){
                input.classList.add(gameState[key].cls);
            }
        }
    });
}

// Кнопка виходу на стартовому вікні
const exitBttn = document.querySelector("#exit-bttn");
const gameScreen = document.querySelector("#game-screen");
exitBttn.addEventListener("click", function(event){
    startScreen.classList.remove("hidden");
    gameScreen.classList.add("hidden");
});

// Генерація масиву для Судоку
function generateSudoku(){
    const sudoku = Array.from({ length: 9}, () => Array(9).fill(0)); // масив 9х9
    solve(sudoku);
    return sudoku;
}

// Заповнення масиву рекурсивно
function solve(arr, pos=0){
    if(pos === 81) return true;

    const row = Math.floor(pos/9);
    const col = pos%9;

    for(const num of generateRandom()){
        if(isValid(arr, row, col, num)){
            arr[row][col] = num;
            if(solve(arr, pos+1)) return true;
            arr[row][col] = 0;
        }
    }
    return false;
}

// Fisher-Yates Shuffle
function generateRandom(){
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for(let i=nums.length-1; i>0; i--){
            const j = Math.floor(Math.random()*(i+1));
            [nums[i], nums[j]] = [nums[j], nums[i]];
        }
        return nums;
    }

// Перевірка на коректність
function isValid(array, row, col, num){
    if(array[row].includes(num)) return false; // у рядку

    for(let r=0; r<9; r++){
        if(array[r][col] === num) return false; // у стовпці
    }

    const startRow = Math.floor(row/3)*3; // у квадраті 3х3
    const startCol = Math.floor(col/3)*3;
    for(let r=startRow; r<startRow+3; r++){
        for(let c=startCol; c<startCol+3; c++){
            if(array[r][c] === num) return false;
        }
    }
    return true;
}

// Перетворення масиву в inline JSON
function convertToInlineJson(arr){
    return arr.map((row, rowIndex) => {
        const rowObject = {};
        rowObject["Row"] = `R${rowIndex + 1}`;
        row.forEach((num, colIndex) => {
            rowObject[`C${colIndex+1}`] = num;
        });
        return rowObject;
    })
}

// Вибір складності
const diffSelect = document.querySelector("#difficulty-select");
function generateUserSudoku(arr){
    const userSudoku = arr.map(row => [...row]);
    let cellsToShow = 40;
    const difficulty = diffSelect.value;
    if(difficulty === "medium"){
        cellsToShow = 30;
    }else if(difficulty === "hard"){
        cellsToShow = 25;
    }
    let cellsToRemove = 81 - cellsToShow;
    while(cellsToRemove>0){
        const row = Math.floor(Math.random()*9);
        const col = Math.floor(Math.random()*9);
        if(userSudoku[row][col] !== " "){
            userSudoku[row][col] = " ";
            cellsToRemove--;
        }
    }
    return userSudoku;
}

// Діалогове вікно перемоги
const dialogWin = document.querySelector("dialog");
const dialogExitBttn = document.querySelector("#close-dialog-bttn");
dialogExitBttn.addEventListener("click", function(event){
    dialogWin.close();
});