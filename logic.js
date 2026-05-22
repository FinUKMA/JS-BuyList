document.addEventListener("DOMContentLoaded", () => {
    // default products
    const defaultCart = [
        { id: 1, name: "Помідори", quantity: 2, isBought: true },
        { id: 2, name: "Печиво", quantity: 2, isBought: false },
        { id: 3, name: "Сир", quantity: 1, isBought: false }
    ];

    // bonus part (з виправленою умовою)
    let cart = JSON.parse(localStorage.getItem('shoppingCart'));
    if (!cart || cart.length === 0) {
        cart = defaultCart;
    }
   
    const productList = document.querySelector(".product-list");
    const searchBar = document.querySelector(".search-bar");
    const addButton = document.querySelector(".add-button");
    const leftToBuyGroup = document.querySelectorAll(".badge-group")[0]; 
    const boughtGroup = document.querySelectorAll(".badge-group")[1];   

    function renderCart() {
        productList.innerHTML = "";
        leftToBuyGroup.innerHTML = "";
        boughtGroup.innerHTML = "";

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "list-row";
            row.dataset.id = item.id;

            const textStyle = item.isBought ? 'text-decoration: line-through;' : '';
            const hideControls = item.isBought ? 'visibility: hidden;' : '';
            const minusDisabledClass = item.quantity <= 1 ? 'disabled' : ''; 
            
            const statusBtnClass = item.isBought ? 'status-button-not-bought' : 'status-button-bought';
            const statusBtnText = item.isBought ? 'Не куплено' : 'Куплено';
            const statusTooltip = item.isBought ? 'Зробити не купленим' : 'Позначити як куплено';

            row.innerHTML = `
                <span class="product-name" style="${textStyle}">${item.name}</span>
        
                <div class="quantity-controls">
                    <button class="delete-button ${minusDisabledClass}" style="${hideControls}" data-tooltip="Зменшити кількість">-</button>
                    <span class="amount-to-buy">${item.quantity}</span> 
                    <button class="increase-button" style="${hideControls}" data-tooltip="Збільшити кількість">+</button>
                </div>
        
                <div class="action-buttons">
                    <button class="${statusBtnClass} toggle-status-btn" data-tooltip="${statusTooltip}">${statusBtnText}</button>
                    ${!item.isBought ? '<button class="cross delete-item-btn" data-tooltip="Видалити товар">✖</button>' : ''}
                </div>
            `;
            productList.appendChild(row);

            const badge = document.createElement("span");
            badge.className = "product-item";

            const badgeTextStyle = item.isBought ? 'text-decoration: line-through;' : '';
            const badgeAmountStyle = item.isBought ? 'text-decoration: line-through; text-decoration-color: white;' : ''; 

            badge.innerHTML = `
                <span class="name-text" style="${badgeTextStyle}">${item.name}</span>
                <span class="amount" style="${badgeAmountStyle}">${item.quantity}</span>
            `;

            if (item.isBought) {
                boughtGroup.appendChild(badge);
            } else {
                leftToBuyGroup.appendChild(badge);
            }
        });

        localStorage.setItem('shoppingCart', JSON.stringify(cart));
    }

    function addItem() {
        const name = searchBar.value.trim();
        if (name === "") return;

        const newItem = {
            id: Date.now(),
            name: name,
            quantity: 1,
            isBought: false
        };

        cart.push(newItem); 
        searchBar.value = "";
        searchBar.focus();
        renderCart();
    }

    addButton.addEventListener("click", addItem);
    searchBar.addEventListener("keypress", (e) => {
        if (e.key === "Enter") addItem();
    });

    productList.addEventListener("click", (e) => {
        const row = e.target.closest(".list-row");
        if (!row) return;
        
        const itemId = parseInt(row.dataset.id);
        const item = cart.find(i => i.id === itemId);

        if (e.target.classList.contains("delete-item-btn")) {
            cart = cart.filter(i => i.id !== itemId);
            renderCart();
        }

        if (e.target.classList.contains("toggle-status-btn")) {
            item.isBought = !item.isBought;
            renderCart();
        }

        if (e.target.classList.contains("increase-button")) {
            item.quantity += 1;
            renderCart();
        }

        if (e.target.classList.contains("delete-button")) {
            if (item.quantity > 1) { 
                item.quantity -= 1;
                renderCart();
            }
        }
    });

    productList.addEventListener("click", (e) => {
        if (e.target.classList.contains("product-name") && e.target.tagName === "SPAN") {
            const row = e.target.closest(".list-row");
            const itemId = parseInt(row.dataset.id);
            const item = cart.find(i => i.id === itemId);

            if (item.isBought) return;

            const input = document.createElement("input");
            input.type = "text";
            input.className = "product-name edit-mode";
            input.value = item.name;

            e.target.replaceWith(input);
            input.focus();

            const saveName = () => {
                const newName = input.value.trim();
                if (newName !== "") {
                    item.name = newName;
                }
                renderCart();
            };

            input.addEventListener("blur", saveName);
            input.addEventListener("keypress", (event) => {
                if (event.key === "Enter") saveName();
            });
        }
    });

    renderCart();
});