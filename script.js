let items = JSON.parse(localStorage.getItem('cartState')) || [
    { id: 1, name: "Помідори", count: 2, bought: true },
    { id: 2, name: "Печиво", count: 2, bought: false },
    { id: 3, name: "Сир", count: 1, bought: false }
];

const addInput = document.querySelector('.add-input');
const addBtn = document.querySelector('.add-btn');
const itemsContainer = document.getElementById('items-container');
const leftStats = document.getElementById('left-stats');
const boughtStats = document.getElementById('bought-stats');

function saveState() {
    localStorage.setItem('cartState', JSON.stringify(items));
}

function render() {
    itemsContainer.innerHTML = '';
    leftStats.innerHTML = '';
    boughtStats.innerHTML = '';

    items.forEach(item => {
        const statBadge = document.createElement('span');
        statBadge.className = 'gray-badge';
        if (item.bought) {
            statBadge.innerHTML = `<span class="crossed">${item.name}</span> <span class="orange-circle">${item.count}</span>`;
            boughtStats.appendChild(statBadge);
        } else {
            statBadge.innerHTML = `${item.name} <span class="orange-circle">${item.count}</span>`;
            leftStats.appendChild(statBadge);
        }

        const row = document.createElement('div');
        row.className = 'item-row';

        const colName = document.createElement('div');
        colName.className = 'col-name';
        const nameSpan = document.createElement('span');
        if (item.bought) nameSpan.classList.add('crossed');
        nameSpan.textContent = item.name;
        
        if (!item.bought) {
            nameSpan.style.cursor = 'pointer';
            nameSpan.addEventListener('click', () => {
                const editInput = document.createElement('input');
                editInput.type = 'text';
                editInput.className = 'edit-input';
                editInput.value = item.name;
                
                colName.innerHTML = '';
                colName.appendChild(editInput);
                editInput.focus();

                editInput.addEventListener('blur', () => {
                    item.name = editInput.value.trim() || "Без назви";
                    saveState();
                    render();
                });

                editInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') editInput.blur();
                });
            });
        }
        colName.appendChild(nameSpan);

        const colControls = document.createElement('div');
        colControls.className = 'col-controls';
        
        if (!item.bought) {
            const minusBtn = document.createElement('button');
            minusBtn.className = `round-btn btn-red with-tooltip ${item.count === 1 ? 'faded' : ''}`;
            minusBtn.setAttribute('data-tooltip', 'Зменшити кількість');
            minusBtn.textContent = '-';
            minusBtn.disabled = item.count === 1;
            minusBtn.addEventListener('click', () => {
                if (item.count > 1) {
                    item.count--;
                    saveState();
                    render();
                }
            });
            colControls.appendChild(minusBtn);
        }

        const countBox = document.createElement('span');
        countBox.className = 'count-box';
        countBox.textContent = item.count;
        colControls.appendChild(countBox);

        if (!item.bought) {
            const plusBtn = document.createElement('button');
            plusBtn.className = 'round-btn btn-green with-tooltip';
            plusBtn.setAttribute('data-tooltip', 'Збільшити кількість');
            plusBtn.textContent = '+';
            plusBtn.addEventListener('click', () => {
                item.count++;
                saveState();
                render();
            });
            colControls.appendChild(plusBtn);
        }

        const colActions = document.createElement('div');
        colActions.className = 'col-actions';

        const statusBtn = document.createElement('button');
        statusBtn.className = 'status-btn with-tooltip';
        statusBtn.setAttribute('data-tooltip', item.bought ? 'Скасувати покупку' : 'Відмітити як куплено');
        statusBtn.textContent = item.bought ? 'Не куплено' : 'Куплено';
        statusBtn.addEventListener('click', () => {
            item.bought = !item.bought;
            saveState();
            render();
        });
        colActions.appendChild(statusBtn);

        if (!item.bought) {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'square-btn btn-red with-tooltip';
            deleteBtn.setAttribute('data-tooltip', 'Видалити зі списку');
            deleteBtn.textContent = '✖';
            deleteBtn.addEventListener('click', () => {
                items = items.filter(i => i.id !== item.id);
                saveState();
                render();
            });
            colActions.appendChild(deleteBtn);
        }

        row.appendChild(colName);
        row.appendChild(colControls);
        row.appendChild(colActions);
        itemsContainer.appendChild(row);
    });
}

function addNewItem() {
    const text = addInput.value.trim();
    if (text === '') return;

    const newItem = {
        id: Date.now(),
        name: text,
        count: 1,
        bought: false
    };

    items.push(newItem);
    addInput.value = '';
    addInput.focus();
    
    saveState();
    render();
}

addBtn.addEventListener('click', addNewItem);
addInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addNewItem();
    }
});

render();