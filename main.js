const inputItem = document.querySelector("#new-item-input");
const btnAddItem = document.querySelector("#btn-add-new");
const listContainer = document.querySelector("#items-list");
const statsRemaining = document.querySelector("#left-stats");
const statsBought = document.querySelector("#right-stats");

let cartData = [];
let itemIdCounter = 1;

function saveDataLocally() {
    localStorage.setItem("shoppingCartData", JSON.stringify(cartData));
}

function refreshUI() {
    listContainer.innerHTML = "";
    statsRemaining.innerHTML = "";
    statsBought.innerHTML = "";

    cartData.forEach(item => {
        const liElement = document.createElement("li");
        liElement.className = "item";
        liElement.dataset.id = item.id;
        liElement.innerHTML = buildItemMarkup(item);
        listContainer.appendChild(liElement);

        const statBadge = document.createElement("span");
        if (item.purchased) {
            statBadge.className = "tag done";
            statBadge.innerHTML = `${item.title} <span class="t-num">${item.amount}</span>`;
            statsBought.appendChild(statBadge);
        } else {
            statBadge.className = "tag";
            statBadge.innerHTML = `${item.title} <span class="t-num">${item.amount}</span>`;
            statsRemaining.appendChild(statBadge);
        }
    });

    saveDataLocally();
}

function buildItemMarkup(item) {
    if (item.purchased) {
        return `
            <span class="name done">${item.title}</span>
            <div class="acts">
                <span class="num">${item.amount}</span>
                <button class="btn-state">Не куплено</button>
            </div>
        `;
    } else {
        const minusStyle = item.amount === 1 ? "btn-icon btn-minus off" : "btn-icon btn-minus";
        
        return `
            <span class="name">${item.title}</span>
            <div class="acts">
                <div class="qty">
                    <button class="${minusStyle}">−</button>
                    <span class="num">${item.amount}</span>
                    <button class="btn-icon btn-plus">+</button>
                </div>
                <button class="btn-state">Куплено</button>
                <button class="btn-del">×</button>
            </div>
        `;
    }
}

function createNewProduct(productName) {
    if (!productName) return;

    cartData.push({
        id: itemIdCounter++,
        title: productName,
        amount: 1,
        purchased: false
    });

    inputItem.value = "";
    inputItem.focus();
    refreshUI();
}

btnAddItem.addEventListener("click", () => {
    createNewProduct(inputItem.value.trim());
});

inputItem.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        createNewProduct(inputItem.value.trim());
    }
});

listContainer.addEventListener("click", (e) => {
    const clickedElement = e.target;
    const parentLi = clickedElement.closest(".item");
    
    if (!parentLi) return;

    const currentId = parseInt(parentLi.dataset.id);
    const itemObj = cartData.find(el => el.id === currentId);

    if (clickedElement.classList.contains("btn-del")) {
        cartData = cartData.filter(el => el.id !== currentId);
        refreshUI();
    } 
    else if (clickedElement.classList.contains("btn-state")) {
        itemObj.purchased = !itemObj.purchased;
        refreshUI();
    } 
    else if (clickedElement.classList.contains("btn-plus")) {
        itemObj.amount += 1;
        refreshUI();
    } 
    else if (clickedElement.classList.contains("btn-minus")) {
        if (itemObj.amount > 1) {
            itemObj.amount -= 1;
            refreshUI();
        }
    } 
    else if (clickedElement.classList.contains("name") && !itemObj.purchased) {
        const inputField = document.createElement("input");
        inputField.type = "text";
        inputField.className = "edit-input";
        inputField.value = itemObj.title;

        clickedElement.replaceWith(inputField);
        inputField.focus();

        const applyChanges = () => {
            const newTitle = inputField.value.trim();
            if (newTitle !== "") {
                itemObj.title = newTitle;
            }
            refreshUI();
        };

        inputField.addEventListener("blur", applyChanges);
        inputField.addEventListener("keydown", (event) => {
            if (event.key === "Enter") applyChanges();
        });
    }
});

window.addEventListener("DOMContentLoaded", () => {
    const storedData = localStorage.getItem("shoppingCartData");

    if (storedData) {
        cartData = JSON.parse(storedData);
        if (cartData.length > 0) {
            itemIdCounter = Math.max(...cartData.map(item => item.id)) + 1;
        }
    } else {
        cartData = [
            { id: 1, title: "Помідори", amount: 2, purchased: true },
            { id: 2, title: "Печиво", amount: 2, purchased: false },
            { id: 3, title: "Сир", amount: 1, purchased: false }
        ];
        itemIdCounter = 4;
    }

    refreshUI();
});