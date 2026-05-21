const startItems = [
    {name: "Помідори", amount: 2, isBought: true},
    {name: "Печиво", amount: 2, isBought: false},
    {name: "Сир", amount: 1, isBought: false}
];

let items;
let savedItems = sessionStorage.getItem("buyListItems"); 

if(savedItems){
    items = JSON.parse(savedItems);
}else{
    items = startItems;
}

function saveToSessionStorage(){
    sessionStorage.setItem("buyListItems", JSON.stringify(items));
}

function render(){
    let listContainer = document.querySelector(".items-list");
    let leftoversContainer = document.querySelector(".leftovers");
    let boughtContainer = document.querySelector(".bought-items-container");

    listContainer.innerHTML = "";
    leftoversContainer.innerHTML = "";
    boughtContainer.innerHTML = "";

    for(let i = 0; i< items.length; i++){
        let item = items[i];

        let row = document.createElement("div");
        row.className = "item-row";

        if(item.isBought === true){
            let nameSpan = document.createElement("span");
            nameSpan.className = "item-bought-name";
            nameSpan.textContent = item.name;

            let buttons = document.createElement("div");
            buttons.className = "buttons";

            let amountSpan = document.createElement("span");
            amountSpan.className = "item-amount-1";
            amountSpan.textContent = item.amount;

            let notBoughtBtn = document.createElement("button");
            notBoughtBtn.className = "not-bought";
            notBoughtBtn.textContent = "Не куплено";

            notBoughtBtn.setAttribute("aria-label", "Не куплено");
            notBoughtBtn.setAttribute("data-tooltip", "Повернути у список");

            notBoughtBtn.addEventListener("click", function(){
                item.isBought = false;
                saveToSessionStorage();
                render();
            })

            buttons.appendChild(amountSpan);
            buttons.appendChild(notBoughtBtn);
            row.appendChild(nameSpan);
            row.appendChild(buttons);

            let card = document.createElement("div");
            card.className = "bought-item-card";

            let cardName = document.createElement("span");
            cardName.className = "bought-items";
            cardName.textContent = item.name;

            let cardAmount = document.createElement("span");
            cardAmount.className = "bought-items-amount";
            cardAmount.textContent = item.amount;

            card.appendChild(cardName);
            card.appendChild(cardAmount);
            boughtContainer.appendChild(card);
        }else{
            let nameSpan = document.createElement("span");
            nameSpan.className = "item-name";
            nameSpan.textContent = item.name;

            let buttons = document.createElement("div");
            buttons.className = "buttons";

            let minusBtn = document.createElement("button");
            minusBtn.className = item.amount === 1? "btn-minus-dis" : "btn-minus";
            minusBtn.textContent = "-";
            minusBtn.setAttribute("aria-label", "Зменшити кількість");
            minusBtn.setAttribute("data-tooltip", "Зменшити кількість");

            let amount = document.createElement("span");
            amount.className = "item-amount";
            amount.textContent = item.amount;

            let plusBtn = document.createElement("button");
            plusBtn.className = "btn-plus";
            plusBtn.textContent = "+";
            plusBtn.setAttribute("aria-label", "Збільшити кількість");
            plusBtn.setAttribute("data-tooltip", "Збільшити кількість");

            let boughtBtn = document.createElement("button");
            boughtBtn.className = "bought";
            boughtBtn.textContent = "Куплено";
            boughtBtn.setAttribute("aria-label", "Куплено");
            boughtBtn.setAttribute("data-tooltip", "Відмітити як куплене");

            let removeBtn = document.createElement("button");
            removeBtn.className = "remove-item";
            removeBtn.textContent = "x";
            removeBtn.setAttribute("aria-label", "Видалити товар");
            removeBtn.setAttribute("data-tooltip", "Видалити товар");

            minusBtn.addEventListener("click", function(){
                if(item.amount>1){
                    item.amount--;
                    saveToSessionStorage();
                    render();
                }
            })

            plusBtn.addEventListener("click", function(){
                item.amount++;
                saveToSessionStorage();
                render();
            })

            boughtBtn.addEventListener("click", function(){
                item.isBought = true;
                saveToSessionStorage();
                render();
            })

            removeBtn.addEventListener("click", function(){
                items.splice(i, 1);
                saveToSessionStorage();
                render();
            })

            nameSpan.setAttribute("data-tooltip", "Відредагувати назву");

            nameSpan.addEventListener("click", function(){
                let input = document.createElement("input");
                input.className = "edit-item";
                input.value = item.name;

                row.replaceChild(input, nameSpan);
                input.focus();

                input.addEventListener("blur", function(){
                    if(input.value.trim() !== ""){
                        item.name = input.value.trim();
                    }
                    saveToSessionStorage();
                    render();
                })

                input.addEventListener("keyup", function(event){
                    if(event.key === "Enter"){
                        input.blur();
                    }
                })
            })

                buttons.appendChild(minusBtn);
                buttons.appendChild(amount);
                buttons.appendChild(plusBtn);
                buttons.appendChild(boughtBtn);
                buttons.appendChild(removeBtn);
                row.appendChild(nameSpan);
                row.appendChild(buttons);

                let card = document.createElement("div");
                card.className = "leftover";

                let cardName = document.createElement("span");
                cardName.textContent = item.name;

                let cardAmount = document.createElement("span");
                cardAmount.className = "leftovers-amount";
                cardAmount.textContent = item.amount;

                card.appendChild(cardName);
                card.appendChild(cardAmount);
                leftoversContainer.appendChild(card);
        }
        listContainer.appendChild(row);
    }
}
let inputField = document.querySelector(".name-item");
let addBtn = document.querySelector(".add-item");

function addItem(){
    let newName = inputField.value.trim();
    if(newName !== ""){
        items.push({name: newName, amount: 1, isBought: false});
        inputField.value = "";
        inputField.focus();
        saveToSessionStorage();
        render();
    }
}

addBtn.addEventListener("click", addItem);
inputField.addEventListener("keyup", function(event){
    if(event.key === "Enter"){
        addItem();
    }
})
render();