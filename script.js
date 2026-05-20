// 2. Налаштування: 3 товари за замовчуванням
const defaultItems = [
    { id: 1, name: 'Помідори', qty: 2, isBought: false },
    { id: 2, name: 'Печиво', qty: 1, isBought: false },
    { id: 3, name: 'Сир', qty: 1, isBought: true }
];

let items = JSON.parse(localStorage.getItem('shoppingList')) || defaultItems;

const listContainer = document.getElementById('shopping-list');
const nameInput = document.getElementById('new-item-name');
const addBtn = document.getElementById('add-btn');
const resetAllBtn = document.getElementById('reset-all-btn');
const unboughtStatsContainer = document.getElementById('unbought-stats');
const boughtStatsContainer = document.getElementById('bought-stats');

function saveAndRender() {
    localStorage.setItem('shoppingList', JSON.stringify(items));
    render();
}

function render() {
    listContainer.innerHTML = '';
    
    items.forEach(item => {
        const li = document.createElement('li');
        
        const nameSpan = document.createElement('span');
        nameSpan.className = `item-name ${item.isBought ? 'bought' : ''}`;
        nameSpan.textContent = item.name;
        
        // 5. Редагування назви
        if (!item.isBought) {
            nameSpan.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'edit-input';
                input.value = item.name;
                
                li.insertBefore(input, nameSpan);
                nameSpan.classList.add('hidden');
                input.focus();
                
                input.addEventListener('blur', () => {
                    const newName = input.value.trim();
                    if (newName) {
                        item.name = newName;
                    }
                    saveAndRender();
                });
                
                input.addEventListener('keyup', (e) => {
                    if (e.key === 'Enter') input.blur();
                });
            });
        }

        const controls = document.createElement('div');
        controls.className = 'controls';

        const qtyDiv = document.createElement('div');
        qtyDiv.className = item.isBought ? 'hidden' : '';
        
        const minusBtn = document.createElement('button');
        minusBtn.textContent = '-';
        minusBtn.className = 'qty-btn';
        minusBtn.disabled = item.qty <= 1;
        minusBtn.onclick = () => {
            if (item.qty > 1) {
                item.qty--;
                saveAndRender();
            }
        };

        const qtySpan = document.createElement('span');
        qtySpan.className = 'qty';
        qtySpan.textContent = ` ${item.qty} `;

        const plusBtn = document.createElement('button');
        plusBtn.textContent = '+';
        plusBtn.className = 'qty-btn';
        plusBtn.onclick = () => {
            item.qty++;
            saveAndRender();
        };

        qtyDiv.appendChild(minusBtn);
        qtyDiv.appendChild(qtySpan);
        qtyDiv.appendChild(plusBtn);

        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'action-btn';
        toggleBtn.textContent = item.isBought ? 'Зробити не купленим' : 'Куплено';
        toggleBtn.onclick = () => {
            item.isBought = !item.isBought;
            saveAndRender();
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Видалити';
        deleteBtn.className = `action-btn ${item.isBought ? 'hidden' : ''}`;
        deleteBtn.onclick = () => {
            items = items.filter(i => i.id !== item.id);
            saveAndRender();
        };

        controls.appendChild(qtyDiv);
        controls.appendChild(toggleBtn);
        controls.appendChild(deleteBtn);

        li.appendChild(nameSpan);
        li.appendChild(controls);
        listContainer.appendChild(li);
    });

    updateStats();
}

function updateStats() {
    unboughtStatsContainer.innerHTML = '';
    boughtStatsContainer.innerHTML = '';

    items.forEach(item => {
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        statItem.textContent = `${item.name} - ${item.qty} шт.`;

        if (item.isBought) {
            boughtStatsContainer.appendChild(statItem);
        } else {
            unboughtStatsContainer.appendChild(statItem);
        }
    });
}

function addNewItem() {
    const name = nameInput.value.trim();
    if (name) {
        items.push({
            id: Date.now(),
            name: name,
            qty: 1, 
            isBought: false
        });
        nameInput.value = '';
        nameInput.focus(); 
        saveAndRender();
    }
}

function resetAllItems() {
    items.forEach(item => {
        item.isBought = false;
    });
    saveAndRender();
}

addBtn.addEventListener('click', addNewItem);

nameInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') addNewItem();
});

resetAllBtn.addEventListener('click', resetAllItems);

render();