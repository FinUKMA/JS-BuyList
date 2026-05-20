document.addEventListener('DOMContentLoaded', () => {
    const defaultItems = [
        { id: 1, name: 'Помідори', qty: 2, isBought: false },
        { id: 2, name: 'Печиво', qty: 2, isBought: true },
        { id: 3, name: 'Сир', qty: 1, isBought: false }
    ];

    let items = [];

    const listContainer = document.querySelector('.items-list');
    const leftSummary = document.querySelectorAll('.badge-container')[0];
    const rightSummary = document.querySelectorAll('.badge-container')[1];
    const inputNew = document.querySelector('.input-new-item');
    const btnAdd = document.querySelector('.btn-add');

    function loadState() {
        const saved = localStorage.getItem('buyListState');
        if (saved) {
            items = JSON.parse(saved);
        } else {
            items = [...defaultItems];
        }
    }

    function saveState() {
        localStorage.setItem('buyListState', JSON.stringify(items));
    }

    function render() {
        listContainer.innerHTML = '';
        leftSummary.innerHTML = '';
        rightSummary.innerHTML = '';

        items.forEach(item => {
            const row = document.createElement('div');
            row.className = 'item-row';

            const nameDiv = document.createElement('div');
            nameDiv.className = 'item-name';
            
            if (item.isBought) {
                nameDiv.style.textDecoration = 'line-through';
                nameDiv.textContent = item.name;
            } else {
                const nameSpan = document.createElement('span');
                nameSpan.textContent = item.name;
                nameSpan.style.cursor = 'pointer';
                nameSpan.title = "Натисніть, щоб редагувати";
                
                nameSpan.addEventListener('click', () => {
                    const inputEdit = document.createElement('input');
                    inputEdit.type = 'text';
                    inputEdit.className = 'input-edit-item';
                    inputEdit.value = item.name;
                    
                    nameDiv.innerHTML = '';
                    nameDiv.appendChild(inputEdit);
                    inputEdit.focus();

                    const saveEdit = () => {
                        const newName = inputEdit.value.trim();
                        if (newName) item.name = newName;
                        render();
                    };

                    inputEdit.addEventListener('blur', saveEdit);
                    inputEdit.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') inputEdit.blur();
                    });
                });
                nameDiv.appendChild(nameSpan);
            }

            const controlsDiv = document.createElement('div');
            controlsDiv.className = 'item-controls';
            
            if (!item.isBought) {
                const btnMinus = document.createElement('button');
                btnMinus.className = `btn-qty minus ${item.qty <= 1 ? 'disabled' : ''}`;
                btnMinus.disabled = item.qty <= 1;
                btnMinus.setAttribute('data-tooltip', 'Зменшити кількість');
                btnMinus.textContent = '-';
                btnMinus.onclick = () => updateQty(item.id, -1);

                const qtyLabel = document.createElement('span');
                qtyLabel.className = 'qty-label';
                qtyLabel.textContent = item.qty;

                const btnPlus = document.createElement('button');
                btnPlus.className = 'btn-qty plus';
                btnPlus.setAttribute('data-tooltip', 'Збільшити кількість');
                btnPlus.textContent = '+';
                btnPlus.onclick = () => updateQty(item.id, 1);

                controlsDiv.append(btnMinus, qtyLabel, btnPlus);
            }

            const statusDiv = document.createElement('div');
            statusDiv.className = 'item-status';
            
            const btnState = document.createElement('button');
            btnState.className = 'btn-state';
            btnState.setAttribute('data-tooltip', item.isBought ? 'Не куплено' : 'Куплено');
            btnState.textContent = item.isBought ? 'Не куплено' : 'Куплено';
            btnState.onclick = () => toggleBought(item.id);
            statusDiv.appendChild(btnState);

            if (!item.isBought) {
                const btnDelete = document.createElement('button');
                btnDelete.className = 'btn-delete';
                btnDelete.setAttribute('data-tooltip', 'Видалити товар');
                btnDelete.textContent = '×';
                btnDelete.onclick = () => deleteItem(item.id);
                statusDiv.appendChild(btnDelete);
            }

            row.append(nameDiv, controlsDiv, statusDiv);
            listContainer.appendChild(row);

            const badge = document.createElement('span');
            badge.className = `product-item ${item.isBought ? 'bought-badge' : ''}`;
            
            const badgeName = document.createElement('span');
            badgeName.className = 'name';
            badgeName.textContent = item.name;
            
            const badgeAmount = document.createElement('span');
            badgeAmount.className = 'amount';
            badgeAmount.textContent = item.qty;
            
            badge.append(badgeName, badgeAmount);
            
            if (item.isBought) {
                rightSummary.appendChild(badge);
            } else {
                leftSummary.appendChild(badge);
            }
        });

        saveState();
    }

    function addItem(name) {
        if (!name.trim()) return;
        const newItem = {
            id: Date.now(),
            name: name.trim(),
            qty: 1,
            isBought: false
        };
        items.push(newItem);
        render();
    }

    function deleteItem(id) {
        items = items.filter(i => i.id !== id);
        render();
    }

    function toggleBought(id) {
        const item = items.find(i => i.id === id);
        if (item) {
            item.isBought = !item.isBought;
            render();
        }
    }

    function updateQty(id, delta) {
        const item = items.find(i => i.id === id);
        if (item) {
            item.qty += delta;
            if (item.qty < 1) item.qty = 1;
            render();
        }
    }

    const handleAdd = () => {
        addItem(inputNew.value);
        inputNew.value = '';
        inputNew.focus();
    };

    btnAdd.addEventListener('click', handleAdd);
    inputNew.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAdd();
    });

    loadState();
    render();
});