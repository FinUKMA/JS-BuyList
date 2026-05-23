document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector('.add-item-form');
    const input = form.querySelector('input');
    const itemsContainer = document.querySelector('.items-container');
    const leftPanel = document.querySelectorAll('.tag-list')[0]; 
    const boughtPanel = document.querySelectorAll('.tag-list')[1];

    let items = JSON.parse(localStorage.getItem('buyList')) || [
        { id: 1, name: 'Помідори', amount: 2, isBought: false },
        { id: 2, name: 'Печиво', amount: 2, isBought: true },
        { id: 3, name: 'Сир', amount: 1, isBought: false }
    ];

    function saveState() {
        localStorage.setItem('buyList', JSON.stringify(items));
        render();
    }
    function render() {
        itemsContainer.textContent = ''; 
        leftPanel.textContent = '';
        boughtPanel.textContent = '';

        items.forEach(item => {
            const div = document.createElement('div');
            div.className = `item ${item.isBought ? 'crossed-out' : ''}`;
            div.dataset.id = item.id; 
            div.innerHTML = `
                <span class="item-name" style="${item.isBought ? 'text-decoration: line-through;' : 'cursor: pointer;'}"></span>
                <input type="text" class="item-name input-active" style="display:none;">
                <div class="item-controls" style="${item.isBought ? 'visibility: hidden;' : ''}">
                    <button type="button" class="btn-circle btn-minus" data-tooltip="Зменшити кількість" ${item.amount === 1 ? 'disabled' : ''}>-</button>
                    <span class="amount">${item.amount}</span>
                    <button type="button" class="btn-circle btn-plus" data-tooltip="Збільшити кількість">+</button>
                </div>
                <div class="item-status">
                    <button type="button" class="btn-status ${item.isBought ? 'crossed' : ''}" data-tooltip="Змінити статус">
                        ${item.isBought ? 'Не куплено' : 'Куплено'}
                    </button>
                    <button type="button" class="btn-delete" data-tooltip="Видалити товар" style="${item.isBought ? 'display: none;' : ''}">×</button>
                </div>
            `;

            div.querySelector('span.item-name').textContent = item.name;
            div.querySelector('input.input-active').value = item.name;
            itemsContainer.append(div);

            const tag = document.createElement('span');
            tag.className = `tag ${item.isBought ? 'is-bought' : ''}`;
            tag.textContent = item.name + ' ';
            
            const badge = document.createElement('span');
            badge.className = 'tag-badge';
            badge.textContent = item.amount;
            tag.append(badge);

            if (item.isBought) {
                boughtPanel.append(tag);
            } else {
                leftPanel.append(tag);
            }
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault(); 
        const val = input.value.trim();
        if (val) {
            items.push({ id: Date.now(), name: val, amount: 1, isBought: false });
            input.value = '';
            input.focus();
            saveState();
        }
    });

    itemsContainer.addEventListener('click', (e) => {
        const itemElement = e.target.closest('.item');
        if (!itemElement) return;
        const itemId = Number(itemElement.dataset.id); 
        const item = items.find(i => i.id === itemId);

        if (e.target.closest('.btn-status')) {
            item.isBought = !item.isBought;
            saveState();
        } else if (e.target.closest('.btn-delete')) {
            items = items.filter(i => i.id !== itemId);
            saveState();
        } else if (e.target.closest('.btn-plus')) {
            item.amount++;
            saveState();
        } else if (e.target.closest('.btn-minus')) {
            if (item.amount > 1) {
                item.amount--;
                saveState();
            }
        } else if (e.target.closest('span.item-name') && !item.isBought) {
            const span = itemElement.querySelector('span.item-name');
            const nameInput = itemElement.querySelector('input.input-active');
            span.style.display = 'none';
            nameInput.style.display = 'block';
            nameInput.focus();
        }
    });

    itemsContainer.addEventListener('focusout', (e) => {
        if (e.target.classList.contains('input-active')) {
            const itemElement = e.target.closest('.item');
            const itemId = Number(itemElement.dataset.id);
            const item = items.find(i => i.id === itemId);
            const newName = e.target.value.trim();
            if (newName) {
                item.name = newName;
            }
            saveState();
        }
    });

    itemsContainer.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.classList.contains('input-active')) {
            e.target.blur(); 
        }
    });
    render();
});