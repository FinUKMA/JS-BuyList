"use strict";
let initialItems = [
    {
        name: "Помідор",
        state: "Куплено",
        amount: 2,
    },
    {
        name: "Сир",
        state: "Не куплено",
        amount: 3,
    },
    {
        name: "Печиво",
        state: "Не куплено",
        amount: 5,
    },
];
function main() {
    initialItems.map((item) => {
        localStorage.setItem(item.name, JSON.stringify(item));
        console.log(item.name);
    });
    localStorage.setItem("state", JSON.stringify("set"));
}
if (localStorage.getItem("state") === null) {
    main();
}
function renderAll() {
    for (let i = 0; i < localStorage.length; i++) {
        let name = localStorage.key(i);
        if (name === "state") {
            continue;
        }
        if (name === null)
            continue;
        let jsonString = localStorage.getItem(name);
        if (jsonString === null)
            continue;
        let item = JSON.parse(jsonString);
        renderItemInStorage(item);
        renderItem(item);
    }
}
renderAll();
const addButton = document.getElementById("add");
let inputTag = document.getElementById("textbox");
addButton === null || addButton === void 0 ? void 0 : addButton.addEventListener("click", () => {
    addNewItem();
});
inputTag.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addNewItem();
    }
});
function haveSameName(name) {
    for (let i = 0; i < localStorage.length; i++) {
        let nameKey = localStorage.key(i);
        if (nameKey === null)
            continue;
        if (nameKey === name) {
            return true;
        }
    }
    return false;
}
function addNewItem() {
    let text = inputTag.value;
    if (text === "" || haveSameName(text)) {
        alert("Wrong input!! Try again!");
        inputTag.value = "";
        return;
    }
    let newItem = {
        name: text,
        amount: 1,
        state: "Не куплено"
    };
    inputTag.value = "";
    renderItem(newItem);
    renderItemInStorage(newItem);
    localStorage.setItem(newItem.name, JSON.stringify(newItem));
    inputTag.focus();
}
function renderItem(item) {
    let father = document.getElementById("container");
    let itemDiv = document.createElement("div");
    itemDiv.className = "item";
    itemDiv.id = item.name;
    let nameDiv = document.createElement("div");
    nameDiv.className = "name";
    if (item.name.length > 7)
        nameDiv.textContent = item.name.slice(0, 7) + "...";
    else
        nameDiv.textContent = item.name;
    itemDiv.appendChild(nameDiv);
    let buttonPlus = document.createElement("button");
    buttonPlus.className = "plus-button";
    buttonPlus.textContent = "+";
    buttonPlus.setAttribute("data-tooltip", "Додати товар");
    itemDiv.appendChild(buttonPlus);
    let counterDiv = document.createElement("div");
    counterDiv.className = "item-counter";
    counterDiv.textContent = item.amount.toString();
    itemDiv.appendChild(counterDiv);
    let buttonMinus = document.createElement("button");
    buttonMinus.className = "minus-button";
    buttonMinus.textContent = "-";
    buttonMinus.setAttribute("data-tooltip", "Видалити");
    itemDiv.appendChild(buttonMinus);
    let statusDiv = document.createElement("button");
    statusDiv.className = "bought-button";
    statusDiv.textContent = item.state;
    itemDiv.appendChild(statusDiv);
    let removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.textContent = "✖";
    itemDiv.appendChild(removeButton);
    if (item.state === "Куплено") {
        removeButton.style = "visibility: hidden;";
        buttonPlus.style = "visibility: hidden;";
        buttonMinus.style = "visibility: hidden;";
        nameDiv.style = "text-decoration: line-through;";
    }
    if (item.amount < 2) {
        buttonMinus.disabled = true;
        buttonMinus.style.background = "grey";
    }
    buttonPlus.addEventListener("click", () => {
        console.log("+");
        item.amount++;
        if (item.amount > 1) {
            buttonMinus.disabled = false;
            buttonMinus.style.background = " #f43838";
        }
        counterDiv.textContent = item.amount.toString();
        localStorage.setItem(item.name, JSON.stringify(item));
        const counterStorageDiv = document.getElementById(item.name + "-counter-storage");
        if (counterStorageDiv) {
            counterStorageDiv.textContent = item.amount.toString();
        }
    });
    buttonMinus.addEventListener("click", () => {
        if (item.amount < 2) {
            buttonMinus.disabled = true;
            buttonMinus.style.background = "grey";
        }
        else {
            item.amount--;
            localStorage.setItem(item.name, JSON.stringify(item));
            if (item.amount < 2) {
                buttonMinus.disabled = true;
                buttonMinus.style.background = "grey";
            }
            counterDiv.textContent = item.amount.toString();
            const counterStorageDiv = document.getElementById(item.name + "-counter-storage");
            if (counterStorageDiv) {
                counterStorageDiv.textContent = item.amount.toString();
            }
        }
    });
    removeButton.addEventListener("click", () => {
        var _a, _b;
        if (item.state === "Не куплено") {
            console.log(item.name);
            (_a = document.getElementById(item.name)) === null || _a === void 0 ? void 0 : _a.remove();
            (_b = document.getElementById(item.name + "-storage")) === null || _b === void 0 ? void 0 : _b.remove();
            localStorage.removeItem(item.name);
        }
    });
    nameDiv.addEventListener("click", (event) => {
        if (item.state === "Не куплено") {
            const input = document.createElement('input');
            input.type = 'text';
            input.value = item.name;
            input.style = "width:10em";
            nameDiv.replaceWith(input);
            input.focus();
            let storageDiv = document.getElementById(item.name + "-storage");
            input.addEventListener("focusout", (event) => {
                if (input.textContent === null
                    || haveSameName(input.textContent)
                    || input.value === "") {
                    alert("Wrong input!! Try again!");
                }
                else {
                    localStorage.removeItem(item.name);
                    let newItem = {
                        name: input.value,
                        state: item.state,
                        amount: item.amount,
                    };
                    item = newItem;
                    localStorage.setItem(input.value, JSON.stringify(newItem));
                    itemDiv.id = newItem.name;
                    storageDiv.remove();
                    renderItemInStorage(newItem);
                    if (input.value.length > 7) {
                        nameDiv.textContent = input.value.slice(0, 7) + "...";
                    }
                    else {
                        nameDiv.textContent = input.value;
                    }
                    input.replaceWith(nameDiv);
                }
            });
        }
    });
    statusDiv.addEventListener("click", (event) => {
        var _a, _b;
        if (item.state === "Куплено") {
            item.state = "Не куплено";
            statusDiv.textContent = item.state;
            localStorage.removeItem(item.name);
            localStorage.setItem(item.name, JSON.stringify(item));
            buttonPlus.disabled = false;
            buttonMinus.disabled = false;
            buttonMinus.style.visibility = "visible";
            buttonMinus.style.color = "black";
            buttonPlus.style.visibility = "visible";
            buttonPlus.style.color = "black";
            statusDiv.style.visibility = "visible";
            nameDiv.style = "text-decoration: none";
            removeButton.style.visibility = "visible";
            (_a = document.getElementById(item.name + "-storage")) === null || _a === void 0 ? void 0 : _a.remove();
            renderItemInStorage(item);
        }
        else {
            item.state = "Куплено";
            localStorage.removeItem(item.name);
            localStorage.setItem(item.name, JSON.stringify(item));
            statusDiv.textContent = item.state;
            buttonPlus.disabled = true;
            buttonMinus.disabled = true;
            buttonMinus.style.visibility = "hidden";
            buttonPlus.style.visibility = "hidden";
            nameDiv.style = "text-decoration: line-through;";
            removeButton.style.visibility = "hidden";
            (_b = document.getElementById(item.name + "-storage")) === null || _b === void 0 ? void 0 : _b.remove();
            renderItemInStorage(item);
        }
    });
    father.appendChild(itemDiv);
}
function renderItemInStorage(item) {
    let father;
    if (item.state === "Не куплено") {
        father = document.getElementById("items-storage");
    }
    else {
        father = document.getElementById("unbought-items-storage");
    }
    const itemDiv = document.createElement("div");
    itemDiv.className = "item-box";
    if (item.name.length > 7)
        itemDiv.textContent = item.name.slice(0, 7) + "...";
    else
        itemDiv.textContent = item.name;
    itemDiv.id = item.name + "-storage";
    const counterDiv = document.createElement("div");
    counterDiv.className = "counter";
    counterDiv.id = item.name + "-counter-storage";
    counterDiv.textContent = item.amount.toString();
    if (item.state == "Куплено") {
        itemDiv.style = "text-decoration: line-through;";
        counterDiv.style = "text-decoration: line-through;";
    }
    itemDiv.appendChild(counterDiv);
    father.appendChild(itemDiv);
    return;
}
