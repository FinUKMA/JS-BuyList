document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'buyListState';
    const mainList = document.querySelector('.main-list');
    const inputField = document.querySelector('.add-item-panel input');
    const addButton = document.querySelector('.btn-add');
    
    const statsSections = document.querySelectorAll('.stats-list');
    const statsLeft = statsSections[0];
    const statsBought = statsSections[1];

    let items = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!items || items.length === 0) {
        items = [
            { id: 1, name: 'Помідори', quantity: 2, isBought: true },
            { id: 2, name: 'Печиво', quantity: 2, isBought: false },
            { id: 3, name: 'Сир', quantity: 1, isBought: false }
        ];
        saveState();
    } else {
        render(); 
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[tag]));
    }

    function saveState() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        render();
    }

    function render() {
        mainList.innerHTML = '';
        statsLeft.innerHTML = '';
        statsBought.innerHTML = '';

        items.forEach(item => {
            const safeName = escapeHTML(item.name);

            const li = document.createElement('li');
            li.className = `list-item ${item.isBought ? 'is-bought' : ''}`;
            li.dataset.id = item.id;

            let nameHTML = `<span class="item-name">${safeName}</span>`;
            let quantityHTML = '';
            let actionsHTML = '';

            if (item.isBought) {
                quantityHTML = `<span class="count">${item.quantity}</span>`;
                actionsHTML = `<button class="btn-status" data-action="toggle" data-tooltip="Повернути до списку">Не куплено</button>`;
            } else {
                const minusClass = item.quantity <= 1 ? 'disabled' : '';
                quantityHTML = `
                    <button class="btn-minus ${minusClass}" data-action="decrease" data-tooltip="Зменшити кількість">-</button>
                    <span class="count">${item.quantity}</span>
                    <button class="btn-plus" data-action="increase" data-tooltip="Збільшити кількість">+</button>
                `;
                actionsHTML = `
                    <button class="btn-status" data-action="toggle" data-tooltip="Відмітити як куплене">Куплено</button>
                    <button class="btn-delete" data-action="delete" data-tooltip="Видалити товар">×</button>
                `;
            }

            li.innerHTML = `
                ${nameHTML}
                <div class="item-quantity">${quantityHTML}</div>
                <div class="item-actions">${actionsHTML}</div>
            `;
            mainList.appendChild(li);

            const statLi = document.createElement('li');
            statLi.className = `product-item ${item.isBought ? 'is-bought' : ''}`;
            statLi.innerHTML = `<span class="product-name">${safeName}</span> <span class="amount">${item.quantity}</span>`;

            if (item.isBought) {
                statsBought.appendChild(statLi);
            } else {
                statsLeft.appendChild(statLi);
            }
        });
    }

    function addItem() {
        const name = inputField.value.trim();
        if (name) {
            items.push({
                id: Date.now(),
                name: name,
                quantity: 1,
                isBought: false
            });
            inputField.value = '';
            inputField.focus();
            saveState();
        }
    }

    addButton.addEventListener('click', addItem);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });

    mainList.addEventListener('click', (e) => {
        const li = e.target.closest('.list-item');
        if (!li) return;
        const id = parseInt(li.dataset.id);
        const item = items.find(i => i.id === id);
        if (!item) return;

        const action = e.target.dataset.action;

        if (action === 'increase') {
            item.quantity++;
            saveState();
        } else if (action === 'decrease') {
            if (item.quantity > 1) {
                item.quantity--;
                saveState();
            }
        } 

        else if (action === 'delete') {
            items = items.filter(i => i.id !== id);
            saveState();
        } 

        else if (action === 'toggle') {
            item.isBought = !item.isBought;
            saveState();
        } 

        else if (e.target.tagName.toLowerCase() === 'span' && e.target.classList.contains('item-name')) {
            if (item.isBought) return; 

            const span = e.target;
            const wrapper = document.createElement('div');
            wrapper.className = 'item-name';
            
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'edit-input';
            input.value = item.name;

            wrapper.appendChild(input);
            span.replaceWith(wrapper);

            input.focus();
            const val = input.value;
            input.value = '';
            input.value = val;

            const finishEdit = () => {
                const newName = input.value.trim();
                if (newName) {
                    item.name = newName;
                }
                saveState(); 
            };

            input.addEventListener('blur', finishEdit);
            input.addEventListener('keypress', (ev) => {
                if (ev.key === 'Enter') input.blur();
            });
        }
    });
});