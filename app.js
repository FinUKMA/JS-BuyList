const initialProducts = [
    { name: "Помідори", amount: 2, isBought: false },
    { name: "Печиво", amount: 3, isBought: true },
    { name: "Сир", amount: 1, isBought: false } 
];

const inputField = document.getElementById('product'); // Поле вводу
const addButton = document.querySelector('.spacing button'); // Кнопка "Додати"
const productList = document.querySelector('.left-side');

function renderProductRow(name, amount, isBought) {
    const titleClass = isBought ? "product-title crossed-out" : "product-title";

    const deleteButtonHTML = isBought ? '' : `
        <button class="delete" data-tooltip="Видалити товар повністю">x</button>
    `;

    const actionText = isBought ? "Не куплено" : "Куплено";
    const actionTooltip = isBought ? "Повернути до списку закупів" : "Позначити як куплене";

    return `
        <div class="product-item">
            <span class="${titleClass}">${name}</span>
            
            <div class="quantity-control">
                ${!isBought ? `<button class="minus" data-tooltip="Зменшити кількість">-</button>` : ''}
                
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
}

function initApp() {
    initialProducts.forEach(product => {
        const html = renderProductRow(product.name, product.amount, product.isBought);
        productList.insertAdjacentHTML('beforeend', html);
    });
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

    if (target.classList.contains('delete')) {
        productRow.remove();
        return;
    }

    if (target.classList.contains('bought')) {
        // Якщо текст на кнопці "Не куплено" — значить зараз товар у стані "куплений", і навпаки
        const currentStatus = target.textContent == "Не куплено";

        const newStatus = !currentStatus;

        const currentAmount = parseInt(productRow.querySelector('.amount').textContent);
        const updateHTML = renderProductRow(productName, currentAmount, newStatus);

        productRow.outerHTML = updateHTML;
        return;
    }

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
        });

        input.addEventListener('keypress', function(e){
            if (e.key == 'Enter') {
                input.blur();
            }
        });
    }

});