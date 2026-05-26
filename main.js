document.addEventListener('DOMContentLoaded', () => {
    const STATE_KEY = 'buyListState';
    
    let items = [];

    const defaultItems = [
        { id: 1, name: 'Помідори', quantity: 2, isBought: true },
        { id: 2, name: 'Печиво', quantity: 2, isBought: false },
        { id: 3, name: 'Сир', quantity: 1, isBought: false }
    ];

    const savedState = localStorage.getItem(STATE_KEY);
    if (savedState) {
        try {
            items = JSON.parse(savedState);
        } catch (e) {
            items = [...defaultItems];
        }
    } else {
        items = [...defaultItems];
    }

    const generateId = () => {
        return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    };

    const saveState = () => {
        localStorage.setItem(STATE_KEY, JSON.stringify(items));
    };

    const addInput = document.querySelector('.add-input');
    const addButton = document.querySelector('.add-button');
    const itemsList = document.querySelector('.items-list');
    const statsUnbought = document.querySelectorAll('.stats-items-list')[0];
    const statsBought = document.querySelectorAll('.stats-items-list')[1];

    const render = () => {
        itemsList.innerHTML = '';
        statsUnbought.innerHTML = '';
        statsBought.innerHTML = '';

        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'item-row';
            
            if (item.isBought) {
                li.innerHTML = `
                    <span class="item-title crossed-out">${escapeHtml(item.name)}</span>
                    <div class="quantity-controls">
                        <span class="quantity-value">${item.quantity}</span>
                    </div>
                    <div class="action-buttons">
                        <button class="status-btn unbuy-btn" data-tooltip="Не куплено">Не куплено</button>
                    </div>
                `;
            } else {
                li.innerHTML = `
                    <span class="item-title" title="Натисніть щоб редагувати">${escapeHtml(item.name)}</span>
                    <div class="quantity-controls">
                        <button class="qty-btn minus ${item.quantity <= 1 ? 'faded' : ''}" ${item.quantity <= 1 ? 'disabled' : ''} data-tooltip="Зменшити">−</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="qty-btn plus" data-tooltip="Збільшити">+</button>
                    </div>
                    <div class="action-buttons">
                        <button class="status-btn buy-btn" data-tooltip="Куплено">Куплено</button>
                        <button class="delete-btn" data-tooltip="Видалити">×</button>
                    </div>
                `;
            }

            const unbuyBtn = li.querySelector('.unbuy-btn');
            if (unbuyBtn) unbuyBtn.addEventListener('click', () => toggleStatus(item.id));
            
            const buyBtn = li.querySelector('.buy-btn');
            if (buyBtn) buyBtn.addEventListener('click', () => toggleStatus(item.id));
            
            const deleteBtn = li.querySelector('.delete-btn');
            if (deleteBtn) deleteBtn.addEventListener('click', () => deleteItem(item.id));
            
            const plusBtn = li.querySelector('.plus');
            if (plusBtn) plusBtn.addEventListener('click', () => changeQuantity(item.id, 1));
            
            const minusBtn = li.querySelector('.minus');
            if (minusBtn) minusBtn.addEventListener('click', () => changeQuantity(item.id, -1));

            const titleSpan = li.querySelector('.item-title:not(.crossed-out)');
            if (titleSpan) {
                titleSpan.addEventListener('click', () => {
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'item-title-edit';
                    input.value = item.name;
                    
                    const saveEdit = () => {
                        const newName = input.value.trim();
                        if (newName) {
                            editName(item.id, newName);
                        } else {
                            render();
                        }
                    };
                    
                    input.addEventListener('blur', saveEdit);
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            input.blur();
                        }
                    });
                    
                    li.replaceChild(input, titleSpan);
                    input.focus();
                    input.select();
                });
            }

            itemsList.appendChild(li);

            const statBadge = document.createElement('span');
            statBadge.className = 'stat-badge' + (item.isBought ? ' crossed-out' : '');
            statBadge.innerHTML = `${escapeHtml(item.name)} <span class="stat-qty">${item.quantity}</span>`;
            
            if (item.isBought) {
                statsBought.appendChild(statBadge);
            } else {
                statsUnbought.appendChild(statBadge);
            }
        });
        
        saveState();
    };

    const escapeHtml = (unsafe) => {
        return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    const addItem = () => {
        const name = addInput.value.trim();
        if (name) {
            items.push({
                id: generateId(),
                name: name,
                quantity: 1,
                isBought: false
            });
            addInput.value = '';
            addInput.focus();
            render();
        }
    };

    const deleteItem = (id) => {
        items = items.filter(item => item.id !== id);
        render();
    };

    const toggleStatus = (id) => {
        const item = items.find(item => item.id === id);
        if (item) {
            item.isBought = !item.isBought;
            render();
        }
    };

    const changeQuantity = (id, delta) => {
        const item = items.find(item => item.id === id);
        if (item) {
            const newQty = item.quantity + delta;
            if (newQty >= 1) {
                item.quantity = newQty;
                render();
            }
        }
    };

    const editName = (id, newName) => {
        const item = items.find(item => item.id === id);
        if (item) {
            item.name = newName;
            render();
        }
    };

    addButton.addEventListener('click', addItem);
    addInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addItem();
        }
    });

    render();
});
