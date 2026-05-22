let items = [
    { id: 1, name: "Помідори", amount: 2, isBought: true },
    { id: 2, name: "Печиво", amount: 2, isBought: false },
    { id: 3, name: "Сир", amount: 1, isBought: false }
];

const saved = localStorage.getItem('buyList');
if (saved) {
    items = JSON.parse(saved);
}

const form = document.querySelector('.add-item-form');
const input = document.querySelector('.input-field');
const list = document.getElementById('product-list');
const leftPanel = document.getElementById('left-panel');
const boughtPanel = document.getElementById('bought-panel');
const saveState = () => localStorage.setItem('buyList', JSON.stringify(items));

const render = () => {
    list.innerHTML = '';
    leftPanel.innerHTML = '';
    boughtPanel.innerHTML = '';

    items.forEach(item => {
        const li = document.createElement('li');
        li.className = 'product-item';
        li.dataset.id = item.id;

        if (item.isBought) {
            li.innerHTML = `
                <span class="item-name"><del>${item.name}</del></span>
                <span class="central-item-block">
                    <button class="minus-btn hidden" type="button" data-tooltip="Зменшити кількість"> - </button>
                    <span class="amount">${item.amount}</span>
                    <button class="plus-btn hidden" type="button" data-tooltip="Збільшити кількість"> + </button>
                </span>
                <button class="status-btn-t" type="button" data-tooltip="Змінити статус"> Не куплено </button>
            `;
            boughtPanel.innerHTML += `
                <span class="summary-badge">
                    <span class="badge-name"><del>${item.name}</del></span>
                    <span class="badge-amount"><del>${item.amount}</del></span>
                </span>
            `;
        } else {
            li.innerHTML = `
                <span class="item-name">${item.name}</span>
                <span class="central-item-block">
                    <button class="minus-btn" type="button" ${item.amount === 1 ? 'disabled' : ''} data-tooltip="Зменшити кількість"> - </button>
                    <span class="amount">${item.amount}</span>
                    <button class="plus-btn" type="button" data-tooltip="Збільшити кількість"> + </button>
                </span>
                <button class="status-btn-f" type="button" data-tooltip="Змінити статус"> Куплено </button>
                <button class="cancel-btn" type="button" data-tooltip="Видалити пункт"> ✖ </button>
            `;
            leftPanel.innerHTML += `
                <span class="summary-badge">
                    <span class="badge-name">${item.name}</span>
                    <span class="badge-amount">${item.amount}</span>
                </span>
            `;
        }
        list.appendChild(li);
    });
    saveState();
};

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val) {
        items.push({
            id: Date.now(),
            name: val,
            amount: 1,
            isBought: false
        });
        input.value = '';
        input.focus();
        render();
    }
});

list.addEventListener('click', (e) => {
    const li = e.target.closest('.product-item');
    if (!li) return;
    const id = parseInt(li.dataset.id);
    const item = items.find(i => i.id === id);

    if (e.target.classList.contains('plus-btn')) {
        item.amount++;
        render();
    } else if (e.target.classList.contains('minus-btn') && item.amount > 1) {
        item.amount--;
        render();
    } else if (e.target.classList.contains('status-btn-t') || e.target.classList.contains('status-btn-f')) {
        item.isBought = !item.isBought;
        render();
    } else if (e.target.classList.contains('cancel-btn')) {
        items = items.filter(i => i.id !== id);
        render();
    } else if (e.target.classList.contains('item-name') && !item.isBought) {
        if (e.target.querySelector('input')) return;
        
        const currentName = item.name;
        e.target.innerHTML = `<input class="edit-input" type="text" value="${currentName}" required>`;
        const editInput = e.target.querySelector('.edit-input');
        editInput.focus();
        
        editInput.addEventListener('blur', () => {
            const newName = editInput.value.trim();
            if (newName) item.name = newName;
            render();
        });

        editInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') editInput.blur();
            
        });
    }
});

render();