let goods = [
    { id: 1, name: "Помідори", amount: 2, isBought: true },
    { id: 2, name: "Печиво", amount: 2, isBought: false },
    { id: 3, name: "Сир", amount: 2, isBought: false }
];

let nextId = 4;

const searchItemInput = document.getElementById("search-item");
const addButton = document.getElementById("add-button");
const goodsListContainer = document.getElementById("goods-list");
const remainingListContainer = document.getElementById("remaining-list");
const boughtListContainer = document.getElementById("bought-list");

function update() {
    goodsListContainer.innerHTML = "";
    remainingListContainer.innerHTML = "";
    boughtListContainer.innerHTML = "";

    for (const item of goods) {
        const itemRow = document.createElement("div");
        itemRow.className = "row-with-item";

        const nameEditor = document.createElement("div");
        nameEditor.className = "tomato";

        if (item.isBought) {
            nameEditor.style.textDecoration = "line-through";
            nameEditor.textContent = item.name;
        } else {
            nameEditor.textContent = item.name;
            nameEditor.style.cursor = "pointer";

            nameEditor.addEventListener("click", function() {
                const input = document.createElement("input");
                input.type = "text";
                input.className = "cheese-input";
                input.value = item.name;

                nameEditor.innerHTML = "";
                nameEditor.appendChild(input);
                input.focus();

                input.addEventListener("blur", function() {
                    const cleanValue = input.value.trim();
                    if (cleanValue) {
                        item.name = cleanValue;
                    }
                    update();
                });

                input.addEventListener("keydown", function(e) {
                    if (e.key === "Enter") {
                        input.blur();
                    }
                });
            });
        }
        itemRow.appendChild(nameEditor);

        const controllerAmount = document.createElement("div");
        controllerAmount.className = "controller-amount";

        if (!item.isBought) {
            const minusBtn = document.createElement("button");
            minusBtn.className = "minus";
            minusBtn.type = "button";
            minusBtn.textContent = "-";
            minusBtn.dataset.tooltip = "Відняти одиницю товару";

            if (item.amount <= 1) {
                minusBtn.disabled = true;
            }

            minusBtn.addEventListener("click", function() {
                if (item.amount > 1) {
                    item.amount--;
                    update();
                }
            });

            const amountDisplay = document.createElement("button");
            amountDisplay.type = "button";
            amountDisplay.className = "choice-2-2";
            amountDisplay.textContent = item.amount;

            const plusBtn = document.createElement("button");
            plusBtn.className = "plus";
            plusBtn.type = "button";
            plusBtn.textContent = "+";
            plusBtn.dataset.tooltip = "Додати одиницю товару";

            plusBtn.addEventListener("click", function() {
                item.amount++;
                update();
            });

            controllerAmount.appendChild(minusBtn);
            controllerAmount.appendChild(amountDisplay);
            controllerAmount.appendChild(plusBtn);
        } else {
            const amountDisplay = document.createElement("button");
            amountDisplay.type = "button";
            amountDisplay.className = "choice-2-1";
            amountDisplay.style.background = "#e0e0e0";
            amountDisplay.textContent = item.amount;
            controllerAmount.appendChild(amountDisplay);
        }
        itemRow.appendChild(controllerAmount);

        const buyController = document.createElement("div");
        buyController.className = "buy-controller";

        const statusBtn = document.createElement("button");
        statusBtn.type = "button";

        if (item.isBought) {
            statusBtn.className = "buy";
            statusBtn.textContent = "Не куплено";
            statusBtn.dataset.tooltip = "Зробити не купленим";
            statusBtn.style.background = "#9e9e9e";

            statusBtn.addEventListener("click", function() {
                item.isBought = false;
                update();
            });
            buyController.appendChild(statusBtn);
        } else {
            statusBtn.className = "buy";
            statusBtn.textContent = "Куплено";
            statusBtn.dataset.tooltip = "Куплено";

            statusBtn.addEventListener("click", function() {
                item.isBought = true;
                update();
            });
            buyController.appendChild(statusBtn);

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "x";
            deleteBtn.type = "button";
            deleteBtn.textContent = "X";
            deleteBtn.dataset.tooltip = "Видалити товар";

            deleteBtn.addEventListener("click", function() {
                let targetIndex = -1;
                for (let i = 0; i < goods.length; i++) {
                    if (goods[i].id === item.id) {
                        targetIndex = i;
                        break;
                    }
                }
                if (targetIndex !== -1) {
                    goods.splice(targetIndex, 1);
                }
                update();
            });
            buyController.appendChild(deleteBtn);
        }

        itemRow.appendChild(buyController);
        goodsListContainer.appendChild(itemRow);

        const badgeItem = document.createElement("span");
        badgeItem.className = "product-item";
        if (item.isBought) {
            badgeItem.style.textDecoration = "line-through";
        }
        badgeItem.innerHTML = item.name + ' <span class="amount">' + item.amount + '</span>';

        if (item.isBought) {
            boughtListContainer.appendChild(badgeItem);
        } else {
            remainingListContainer.appendChild(badgeItem);
        }
    }
}

function addNewItem() {
    const itemName = searchItemInput.value.trim();
    if (itemName === "") return;

    const newItem = {
        id: nextId,
        name: itemName,
        amount: 1,
        isBought: false
    };

    nextId++;
    goods.push(newItem);
    searchItemInput.value = "";
    searchItemInput.focus();
    update();
}

addButton.addEventListener("click", addNewItem);

searchItemInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        addNewItem();
    }
});

update();