const defaultProducts = [
    { name: "Помідори", amount: 2, isBought: false },
    { name: "Печиво", amount: 3, isBought: true },
    { name: "Сир", amount: 1, isBought: false } 
];

const initialProducts = JSON.parse(localStorage.getItem('buy-list-data')) || defaultProducts;

const inputField = document.getElementById('product'); // Поле вводу
const addButton = document.querySelector('.spacing button'); // Кнопка "Додати"
const productList = document.querySelector('.left-side');



// Шаблон товару
function renderProductRow(name, amount, isBought) {
    const titleClass = isBought ? "product-title crossed-out" : "product-title";

    const deleteButtonHTML = isBought ? '' : `
        <button class="delete" data-tooltip="Видалити товар повністю">x</button>
    `;

    const actionText = isBought ? "Не куплено" : "Куплено";
    const actionTooltip = isBought ? "Повернути до списку закупів" : "Позначити як куплене";

    const isMinusDisabled = amount <= 1 ? 'disabled' : '';

    return `
        <div class="product-item">
            <span class="${titleClass}">${name}</span>
            
            <div class="quantity-control">
                ${!isBought ? `<button class="minus" data-tooltip="Зменшити кількість" ${isMinusDisabled}>-</button>` : ''}
                
                <span class="amount">${amount}</span>
                
                ${!isBought ? `<button class="plus" data-tooltip="Збільшити кількість">+</button>` : ''}
            </div>
            
            <div class="action-buttons">
                <button class="bought" data-tooltip="${actionTooltip}">${actionText}</button>
                ${deleteButtonHTML}
            </div>
        </div>
    `;
}



// Додавання товару 
function createNewProduct() {
    const text = inputField.value.trim();

    if (text === "") {
        alert("Будь ласка, введіть назву товару!");
        return;
    }

    const productHTML = renderProductRow(text, 1, false);
    productList.insertAdjacentHTML('beforeend', productHTML);

    // Очищаємо поле вводу
    inputField.value = "";
    // Повертаємо курсор назад у поле вводу
    inputField.focus();
    updateStatistics();
}


// Статистика та для збереження в LocalStore
function updateStatistics() {
    const remainingContainer = document.getElementById('remaining-badges');
    const boughtContainer = document.getElementById('bought-badges');

    remainingContainer.innerHTML = '';
    boughtContainer.innerHTML = '';

    const allProductRows = productList.querySelectorAll('.product-item');

    const currentProductState = [];

    allProductRows.forEach(row => {

        const titleElement = row.querySelector('.product-title');
        const editInput = row.querySelector('.product-title-input');
        let name = titleElement ? titleElement.textContent : '';
        if (editInput) name = editInput.value.trim();

        if (!name) return;

        const amount = row.querySelector('.amount').textContent;

        const boughtButton = row.querySelector('.bought');
        const isBought = (titleElement && titleElement.classList.contains('crossed-out')) || 
                         (boughtButton && boughtButton.textContent === 'Не куплено');

        if (isBought) {
            const badgeHTML = `
                <div class="product-badge bought-badge">
                    <span>${name}</span>
                    <span class="badge-number">${amount}</span>
                </div>
            `;
            boughtContainer.insertAdjacentHTML('beforeend', badgeHTML);
        } else {
            const badgeHTML = `
                <div class="product-badge">
                    <span>${name}</span>
                    <span class="badge-number">${amount}</span>
                </div>
            `;
            remainingContainer.insertAdjacentHTML('beforeend', badgeHTML);
        }

        currentProductState.push({
            name: name,
            amount: parseInt(amount),
            isBought: isBought
        });
    });

    localStorage.setItem('buy-list-data', JSON.stringify(currentProductState));
}


// Старт програми
function initApp() {
    initialProducts.forEach(product => {
        const html = renderProductRow(product.name, product.amount, product.isBought);
        productList.insertAdjacentHTML('beforeend', html);
    });
    updateStatistics();
}

initApp();

// =====================
// СЛУХАЧІ ПОДІЙ
// =====================

addButton.addEventListener('click', createNewProduct);

// Слухаємо натискання клавіш всередині поля вводу
inputField.addEventListener('keypress', function(event) {
    // Якщо натиснута клавіша — це Enter (код клавіші або назва 'Enter')
    if (event.key === 'Enter') {
        createNewProduct();
    }
});

productList.addEventListener('click', function(event) {
    const target = event.target;
    const productRow = target.closest('.product-item');

    if (!productRow) return;

    const titleElement = productRow.querySelector('.product-title');
    let productName = titleElement ? titleElement.textContent : '';

    const amountElement = productRow.querySelector('.amount');
    let currentAmount = amountElement ? parseInt(amountElement.textContent) : 1;

    // --- Видалення ---
    if (target.classList.contains('delete')) {
        productRow.remove();
        updateStatistics();
        return;
    }

    // --- Куплено/ Не куплено ---
    if (target.classList.contains('bought')) {
        // Якщо текст на кнопці "Не куплено" — значить зараз товар у стані "куплений", і навпаки
        const currentStatus = target.textContent == "Не куплено";

        const newStatus = !currentStatus;

        const currentAmount = parseInt(productRow.querySelector('.amount').textContent);
        const updateHTML = renderProductRow(productName, currentAmount, newStatus);

        productRow.outerHTML = updateHTML;
        updateStatistics();
        return;
    }

    // --- Редагування назви ---
    if (target.classList.contains('product-title') && !target.classList.contains('crossed-out')) {

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'product-title-input';
        input.value = productName;

        target.replaceWith(input);
        input.focus();

        input.addEventListener('blur', function() {

            // Якщо поле порожнє, повертаємо стару назву
            const newName = input.value.trim() || productName;

            const span = document.createElement('span');
            span.className = 'product-title';
            span.textContent = newName;

            input.replaceWith(span);
            updateStatistics();
        });

        input.addEventListener('keypress', function(e){
            if (e.key == 'Enter') {
                input.blur();
            }
        });
        return;
    }

    // --- Кнопка плюс ---
    if (target.classList.contains('plus')) {
        currentAmount += 1; // Збільшуємо число на 1
        
        // Якщо назву зараз паралельно редагують
        const editInput = productRow.querySelector('.product-title-input');
        if (editInput) productName = editInput.value.trim();

        // Перемальовуємо рядок з новою кількістю
        productRow.outerHTML = renderProductRow(productName, currentAmount, false);
        updateStatistics();
        return;
    }

    // --- Кнопка мінус ---
    if (target.classList.contains('minus')) {
        // Зменшуємо лише якщо кількість більша за 1
        if (currentAmount > 1) {
            currentAmount -= 1; // Зменшуємо число на 1
            
            const editInput = productRow.querySelector('.product-title-input');
            if (editInput) productName = editInput.value.trim();

            // Перемальовуємо рядок
            productRow.outerHTML = renderProductRow(productName, currentAmount, false);
            updateStatistics();
        }
        return;
    }

});