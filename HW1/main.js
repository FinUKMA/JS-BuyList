let items = JSON.parse(localStorage.getItem('buyList')) || [
    { id: 1, name: 'Помідори', quantity: 2, isBought: false },
    { id: 2, name: 'Печиво', quantity: 2, isBought: false },
    { id: 3, name: 'Сир', quantity: 1, isBought: false }
];

const productList = document.getElementById('product-list');
const leftStats = document.getElementById('left-stats');
const boughtStats = document.getElementById('bought-stats');
const addInput = document.getElementById('item-input');
const addBtn = document.getElementById('add-btn');

function render() {
    localStorage.setItem('buyList', JSON.stringify(items));

    productList.innerHTML = '';
    leftStats.innerHTML = '';
    boughtStats.innerHTML = '';

    items.forEach(item => {
        const row = document.createElement('div');
        row.className = `product-row ${item.isBought ? 'is-bought' : ''}`;
        
        row.innerHTML = `
            <div class="product-name" onclick="editName(${item.id})">${item.name}</div>
            <div class="product-controls">
                <button class="btn-circle btn-minus" onclick="changeQuantity(${item.id}, -1)" ${item.quantity <= 1 ? 'disabled' : ''} data-tooltip="Зменшити">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="btn-circle btn-plus" onclick="changeQuantity(${item.id}, 1)" data-tooltip="Збільшити">+</button>
            </div>
            <div class="product-actions">
                <button class="btn-status ${!item.isBought ? 'not-bought' : ''}" onclick="toggleStatus(${item.id})" data-tooltip="Змінити статус">
                    ${item.isBought ? 'Не куплено' : 'Куплено'}
                </button>
                <button class="btn-delete" onclick="deleteItem(${item.id})" data-tooltip="Видалити">×</button>
            </div>
        `;
        productList.appendChild(row);

        const badge = document.createElement('span');
        badge.className = `item-badge ${item.isBought ? 'crossed' : ''}`;
        badge.innerHTML = `${item.name} <span class="badge-amount">${item.quantity}</span>`;
        
        if (item.isBought) {
            boughtStats.appendChild(badge);
        } else {
            leftStats.appendChild(badge);
        }
    });
}

function addItem() {
    const name = addInput.value.trim();
    if (name !== '') {
        const newItem = {
            id: Date.now(),
            name: name,
            quantity: 1,
            isBought: false
        };
        items.push(newItem);
        addInput.value = '';
        addInput.focus();
        render();
    }
}

addBtn.addEventListener('click', addItem);
addInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});

function deleteItem(id) {
    items = items.filter(item => item.id !== id);
    render();
}

function toggleStatus(id) {
    const item = items.find(i => i.id === id);
    if (item) {
        item.isBought = !item.isBought;
        render();
    }
}

function changeQuantity(id, delta) {
    const item = items.find(i => i.id === id);
    if (item && !item.isBought) {
        item.quantity += delta;
        render();
    }
}

window.editName = function(id) {
    const item = items.find(i => i.id === id);
    if (item && !item.isBought) {
        const nameDivs = document.querySelectorAll('.product-name');
        
        const targetDiv = Array.from(nameDivs).find(div => div.innerText === item.name);
        
        if (targetDiv) {
            targetDiv.innerHTML = `<input type="text" class="edit-input" value="${item.name}">`;
            const input = targetDiv.querySelector('input');
            input.focus();
            
            input.addEventListener('blur', () => {
                const newName = input.value.trim();
                if (newName !== '') {
                    item.name = newName;
                }
                render();
            });

            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') input.blur();
            });
        }
    }
}

render();