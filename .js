const input = document.querySelector('.text_input');
const addButton = document.querySelector('.button-add');
const productList = document.querySelector('.block');
const initialProducts = ['Apple', 'Orange', 'Cheese'];

initialProducts.forEach(name => {
    productList.appendChild(createProductItem(name));
});

function createProductItem(name) {
    const productItem = document.createElement('span');
    productItem.className = 'product-item';
    productItem.innerHTML = `
        <span class="product-name">${name}</span>
        <div class="amount-block">
            <button value="subtract" class="minus" data-tooltip="Subtract from number of the items you have planned">−</button>
            <span class="amount">1</span>
            <button value="add" class="plus" data-tooltip="Add to number of the items you have planned">+</button>
        </div>
        <button value="Done" class="button-bought" data-tooltip="The item is already bought">Bought</button>
        <button value="Delete" class="button-del" data-tooltip="Delete item from the list">×</button>
    `;
    attachProductHandlers(productItem);
    return productItem;
}

function attachProductHandlers(productItem) {
    const nameSpan = productItem.querySelector('.product-name');
    const deleteButton = productItem.querySelector('.button-del');
    const boughtButton = productItem.querySelector('.button-bought');
    const minusButton = productItem.querySelector('.minus');
    const plusButton = productItem.querySelector('.plus');
    const amountSpan = productItem.querySelector('.amount');

    function updateAmountSymbolState() {
        const currentAmount = Number(amountSpan.textContent);
        minusButton.disabled = currentAmount <= 1;
        plusButton.disabled = currentAmount >= 99;
    }

    updateAmountSymbolState();

    nameSpan.addEventListener('click', () => {
        if (!productItem.classList.contains('bought')) {
            editProductName(nameSpan);
        }
    });

    deleteButton.addEventListener('click', () => {
        productItem.remove();
        refreshStatistics();
    });

    plusButton.addEventListener('click', () => {
        const currentAmount = Number(amountSpan.textContent);
        amountSpan.textContent = currentAmount + 1;
        updateAmountSymbolState();
        refreshStatistics();
    });

    minusButton.addEventListener('click', () => {
        const currentAmount = Number(amountSpan.textContent);
        if (currentAmount > 1) {
            amountSpan.textContent = currentAmount - 1;
            updateAmountSymbolState();
            refreshStatistics();
        }
    });

    boughtButton.addEventListener('click', () => {
        productItem.classList.toggle('bought');
        boughtButton.textContent = productItem.classList.contains('bought') ? 'Undo' : 'Bought';
        refreshStatistics();
    });
}

function refreshStatistics() {
    const leftContainer = document.getElementById('stats-left');
    const boughtContainer = document.getElementById('stats-bought');
    leftContainer.innerHTML = '';
    boughtContainer.innerHTML = '';

    document.querySelectorAll('.product-item').forEach(item => {
        const name = item.querySelector('.product-name').textContent.trim();
        const amount = item.querySelector('.amount').textContent.trim();
        const statItem = document.createElement('div');
        statItem.className = 'stats-item';
        statItem.innerHTML = `
            <span class="stats-product-name">${name}</span>
            <span class="stats-amount">${amount}</span>
        `;

        if (item.classList.contains('bought')) {
            boughtContainer.appendChild(statItem);
        } else {
            leftContainer.appendChild(statItem);
        }
    });
}


function editProductName(nameSpan) {
    const currentName = nameSpan.textContent;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'product-name-edit';
    input.value = currentName;

    nameSpan.replaceWith(input);
    input.focus();
    input.select();

    function saveEdit() {
        const newName = input.value.trim() || currentName;
        const newNameSpan = document.createElement('span');
        newNameSpan.className = 'product-name';
        newNameSpan.textContent = newName;

        input.replaceWith(newNameSpan);
        newNameSpan.addEventListener('click', () => {
            if (!newNameSpan.closest('.product-item').classList.contains('bought')) {
                editProductName(newNameSpan);
            }
        });
        refreshStatistics();
    }

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            input.blur();
        }
    });
}

function addProduct() {
    const value = input.value.trim();
    if (!value) {
        input.value = '';
        input.focus();
        return;
    }

    productList.appendChild(createProductItem(value));
    refreshStatistics();
    input.value = '';
    input.focus();
}

addButton.addEventListener('click', addProduct);
input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        addProduct();
    }
});

refreshStatistics();
