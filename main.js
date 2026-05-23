const mainInput = document.querySelector(".main-search-bar input");
const addButton = document.querySelector(".main-search-bar button");
const prodList = document.querySelector("#left-cont ul");
const remainedProdList = document.querySelector(".prod-remained .prod-list");
const boughtProdList = document.querySelector(".prod-bought .prod-list");
const saveButton = document.querySelector("#save-btn");
let itemsInList = [];
let nextProdID = 0;

function addProduct(name) {
    if (name === "") return;
    const currentID = nextProdID++;

    const prod = {
        id: currentID,
        name: name,
        quantity: 1,
        isBought: false
    }
    itemsInList.push(prod);
    showProduct(prod);
    updateStatistics();
}

function showProduct(product) {
    const newProd = document.createElement("li");
    newProd.dataset.id = product.id;

    newProd.innerHTML = generateProdHTML(product);

    prodList.appendChild(newProd);
    mainInput.value = "";
    mainInput.focus();
}

function removeProduct(id) {
    itemsInList = itemsInList.filter(item => item.id !== id);
}

function updateStatistics() {
    remainedProdList.innerHTML = "";
    boughtProdList.innerHTML = "";

    itemsInList.forEach(item => {
        const prodElement = document.createElement("span")
        
        if(item.isBought) {
            prodElement.className = "prod-item-bought";
            prodElement.innerHTML = `${item.name}<span class="prod-quantity-right">${item.quantity}</span>`;
            boughtProdList.appendChild(prodElement);
        }else {
            prodElement.className = "prod-item-rem";
            prodElement.innerHTML = `${item.name}<span class="prod-quantity-right">${item.quantity}</span>`;
            remainedProdList.appendChild(prodElement);
        }
    });
}

function generateProdHTML(product) {
    const isSubDisabled = product.quantity === 1;
    const subClass = isSubDisabled ? "sub-non-active" : "sub";
    const quantitySection = product.isBought ? `<span class="prod-quantity-left">${product.quantity}</span>` 
                                             :  `<button class=${subClass} data-tooltip="Відняти одиницю товару" ${isSubDisabled ? "disabled" : ""}>-</button>
                                                <span class="prod-quantity-left">${product.quantity}</span>
                                                <button class="add" data-tooltip="Додати одиницю товару">+</button>` 

    return `<span class="prod-name ${product.isBought ? "bought" : ""}">${product.name}</span>

            <div class="quantity-reg">
                ${quantitySection}
            </div>
            <div class="card-status">
                <button class="buy-btn">${product.isBought ? "Зробити не купленим" : "Зробити купленим"}</button>
                <span class="status">${product.isBought ? "Куплено" : "Не куплено"}</span>
                ${product.isBought ? "" : `<button class="discard" data-tooltip="Вилучити товар">&times;</button>`}
            </div>`;
}

addButton.addEventListener("click", () => {
    const prodName = mainInput.value.trim();
    addProduct(prodName);
});

mainInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        const prodName = mainInput.value.trim();
        addProduct(prodName);
    }
});

saveButton.addEventListener("click", () => {
    localStorage.setItem("savedCartState", JSON.stringify(itemsInList));

    const origText = saveButton.textContent;
    saveButton.textContent = "Збережено!";
    setTimeout(() => {saveButton.textContent = origText;}, 1000)
})

prodList.addEventListener("click", (event) => {

    const chosenLi = event.target.closest("li");
    if (!chosenLi) return;
    const id = parseInt(chosenLi.dataset.id, 10);
    const currentProd = itemsInList.find(item => item.id === id);

    switch(true) {
        case event.target.classList.contains("discard"):
            removeProduct(id);
            chosenLi.remove();
            updateStatistics();
            break;

        case event.target.classList.contains("buy-btn"):
            
            currentProd.isBought = !currentProd.isBought;
            chosenLi.innerHTML = generateProdHTML(currentProd);
            updateStatistics();
            break;

        case event.target.classList.contains("prod-name"):
            if (currentProd.isBought) break;
            const nameSpan = event.target;

            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.value = currentProd.name;
            editInput.className = "turn-into-input";

            nameSpan.innerHTML = "";
            nameSpan.appendChild(editInput);
            editInput.focus();

            const saveNewName = () => {
                const newName = editInput.value.trim();

                if (newName !== "") {
                    currentProd.name = newName;
                }

                chosenLi.innerHTML = generateProdHTML(currentProd);
                updateStatistics();
            }

            editInput.addEventListener ("blur", saveNewName);
            editInput.addEventListener ("keydown", (event) => {
                if (event.key === "Enter") saveNewName();
            });
            break;

        case event.target.classList.contains("sub"):
            if (currentProd.quantity > 1) {
                currentProd.quantity--;
                chosenLi.innerHTML = generateProdHTML(currentProd);
                updateStatistics();
            }
            break;

        case event.target.classList.contains("add"):
            currentProd.quantity++;
            chosenLi.innerHTML = generateProdHTML(currentProd);
            updateStatistics();
            break;
    }
});

const savedCart = localStorage.getItem("savedCartState");
if (savedCart) {
    itemsInList = JSON.parse(savedCart);
    
    if (itemsInList.lenth > 0) {
        nextProdID = Math.max(...itemsInList.map(item => item.id)) + 1;
    }

    itemsInList.forEach(product => {
        showProduct(product);
    });

}else{
    addProduct("Помідори");
    addProduct("Печиво");
    addProduct("Сир");
}
updateStatistics();