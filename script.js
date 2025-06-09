document.addEventListener("DOMContentLoaded", () => {
    const adder = document.querySelector(".adder");
    const input = document.querySelector(".input");
    const selectionList = document.querySelector(".selection-list");
    const statsRemaining = document.querySelector(".remaining-products");
    const statsBought = document.querySelector(".bought-products");

    function createProduct(name, quantity = 1, bought = false){
        const section = document.createElement("section");
        section.className = "item-row";

        const nameDiv = document.createElement("div");
        nameDiv.className = "name";
        nameDiv.contentEditable = !bought;
        const nameP = document.createElement("p");
        nameP.textContent = name;
        nameDiv.appendChild(nameP);

        const quantityDiv = document.createElement("div");
        quantityDiv.className = "quantity";
        if (!bought) {
            const minusButton = document.createElement("button");
            minusButton.className = "minus";
            minusButton.textContent = "-";
            minusButton.setAttribute("data-tooltip", "Зменшити к-ть товару на 1");
            minusButton.addEventListener("click", () => {
                if (quantity > 1) {
                    quantity--;
                    numberButton.textContent = quantity;
                    updateStatistics();
                    saveToLocalStorage();
                    disableMinusButton();
                }

            });

            const numberButton = document.createElement("button");
            numberButton.className = "number";
            numberButton.textContent = quantity;

            const plusButton = document.createElement("button");
            plusButton.className = "plus";
            plusButton.textContent = "+";
            plusButton.setAttribute("data-tooltip", "Збільшити к-ть товару на 1");
            plusButton.addEventListener("click", () => {
                quantity++;
                numberButton.textContent = quantity;
                disableMinusButton();
                updateStatistics();
                saveToLocalStorage();
            });

            quantityDiv.appendChild(minusButton);
            quantityDiv.appendChild(numberButton);
            quantityDiv.appendChild(plusButton);

            function disableMinusButton() {
                minusButton.disabled = quantity == 1;
            }

            disableMinusButton();
        }
        else {
            const numberButton = document.createElement("button");
            numberButton.className = "number";
            numberButton.textContent = quantity; 
            quantityDiv.appendChild(numberButton);
        }

        const statusDiv = document.createElement("div");
        statusDiv.className = "status";

        const boughtButton = document.createElement("button");
        boughtButton.className = "bought";
        boughtButton.textContent = bought ? "Не куплено" : "Куплено";
        if (bought) {
            boughtButton.setAttribute("data-tooltip", "Зробити товар не купленим")
        }
        else {
            boughtButton.setAttribute("data-tooltip", "Зробити товар купленим")
        }
        boughtButton.addEventListener("click", () => {
            bought = !bought;
            boughtButton.textContent = bought ? "Не куплено" : "Куплено";
            nameDiv.contentEditable = !bought;
            if (bought) {
                nameDiv.style.textDecoration = "line-through";
                quantityDiv.innerHTML = "";
                
                const numberButton = document.createElement("button");
                numberButton.className = "number";
                numberButton.textContent = quantity;

                quantityDiv.appendChild(numberButton);

                cancelButton.remove();
                updateStatistics();
                saveToLocalStorage();
            }
            else {
                nameDiv.style.textDecoration = "none";
                quantityDiv.innerHTML = "";

                const minusButton = document.createElement("button");
                minusButton.className = "minus";
                minusButton.textContent = "-";
                minusButton.setAttribute("data-tooltip", "Зменшити к-ть товару на 1");
                minusButton.addEventListener("click", () => {
                    if (quantity > 1) {
                        quantity--;
                        numberButton.textContent = quantity;
                        disableMinusButton();
                        updateStatistics();
                        saveToLocalStorage();
                    }

                });

                const numberButton = document.createElement("button");
                numberButton.className = "number";
                numberButton.textContent = quantity;

                const plusButton = document.createElement("button");
                plusButton.className = "plus";
                plusButton.textContent = "+";
                plusButton.setAttribute("data-tooltip", "Збільшити к-ть товару на 1");
                plusButton.addEventListener("click", () => {
                    quantity++;
                    numberButton.textContent = quantity;
                    disableMinusButton();
                    updateStatistics();
                    saveToLocalStorage();
                });

                quantityDiv.appendChild(minusButton);
                quantityDiv.appendChild(numberButton);
                quantityDiv.appendChild(plusButton);

                function disableMinusButton() {
                    minusButton.disabled = quantity == 1;
                }

                cancelButton = document.createElement("button");
                cancelButton.className = "cancel";
                cancelButton.textContent = "×";
                cancelButton.setAttribute("data-tooltip", "Видалити товар");
                cancelButton.addEventListener("click", () => {
                section.remove();
                updateStatistics();
                saveToLocalStorage();
                });
                statusDiv.appendChild(cancelButton);
                updateStatistics();
                saveToLocalStorage();
            }
        });

        statusDiv.appendChild(boughtButton);

        let cancelButton;
        if (!bought) {
            cancelButton = document.createElement("button");
            cancelButton.className = "cancel";
            cancelButton.textContent = "×";
            cancelButton.setAttribute("data-tooltip", "Видалити товар");
            cancelButton.addEventListener("click", () => {
                section.remove();
                updateStatistics();
                saveToLocalStorage();
            });
            statusDiv.appendChild(cancelButton);
        }

        section.appendChild(nameDiv);
        section.appendChild(quantityDiv);
        section.appendChild(statusDiv);
        selectionList.appendChild(section);

        nameDiv.addEventListener("blur", () => {
            name = nameDiv.textContent.trim();
            updateStatistics();
            saveToLocalStorage();
        });
        updateStatistics();
        saveToLocalStorage();
    }

    function updateStatistics(){
        statsRemaining.innerHTML = "";
        statsBought.innerHTML = "";
        document.querySelectorAll(".item-row").forEach(section => {
            const name = section.querySelector(".name").textContent.trim();
            const quantity = parseInt(section.querySelector(".number").textContent);
            const bought = section.querySelector(".bought").textContent == "Не куплено"

            const span = document.createElement("span");
            span.className = bought ? "delisted-product-item" : "product-item";
            span.textContent = name;

            const amount = document.createElement("span");
            amount.className = bought ? "amount-delisted" : "amount";
            amount.textContent = quantity;

            span.appendChild(amount);
            if (bought) {
                statsBought.appendChild(span);
            }
            else {
                statsRemaining.appendChild(span);
            }

        });
    }

    adder.addEventListener("submit", event => {
        event.preventDefault();
        const name = input.value.trim();
        if (name) {
            createProduct(name);
            input.value = "";
            input.focus();
        }
    });

    const savedProducts = JSON.parse(localStorage.getItem("productList"));
    if (savedProducts && savedProducts.length) {
        savedProducts.forEach(product => createProduct(product.name, product.quantity, product.bought));
    }
    else {
        const defaultProducts = [
        {name: "Помідори", quantity: 2, bought: true},
        {name: "Печиво", quantity: 2, bought: false},
        {name: "Сир", quantity: 1, bought: false}
        ];
        defaultProducts.forEach(product => createProduct(product.name, product.quantity, product.bought));
    }

    function saveToLocalStorage(){
        const products = [];
        document.querySelectorAll(".item-row").forEach(section => {
            const name = section.querySelector(".name").textContent.trim();
            const quantity = parseInt(section.querySelector(".number").textContent);
            const bought = section.querySelector(".bought").textContent == "Не куплено";
            products.push({name, quantity, bought});
        });
        localStorage.setItem("productList", JSON.stringify(products));
    }
});



