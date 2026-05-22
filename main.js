const STORAGE_KEY = 'buy-list-items';

const defaultItems = [
    { id: 1, name: 'Помідори', count: 2, bought: true },
    { id: 2, name: 'Печиво', count: 2, bought: false },
    { id: 3, name: 'Сир', count: 1, bought: false }
];

const addForm = document.querySelector('.add-form');
const addInput = document.querySelector('.text-input');
const shoppingList = document.querySelector('.shopping-list');
const pendingList = document.querySelector('.tag-list--pending');
const boughtList = document.querySelector('.tag-list--bought');

let items = loadItems();
let nextId = getNextId();

function loadItems() {
    const savedItems = localStorage.getItem(STORAGE_KEY);

    if (!savedItems) {
        return defaultItems.map((item) => ({ ...item }));
    }

    try {
        return JSON.parse(savedItems);
    } catch {
        return defaultItems.map((item) => ({ ...item }));
    }
}

function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getNextId() {
    return items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
}

function createIcon(className) {
    const icon = document.createElement('span');
    icon.className = className;
    icon.setAttribute('aria-hidden', 'true');
    return icon;
}

function setMinusState(button, count) {
    const disabled = count === 1;

    button.classList.toggle('circle-button--disabled', disabled);
    button.setAttribute('aria-label', disabled ? 'Зменшення недоступне' : 'Зменшити кількість');
    button.dataset.tooltip = disabled ? 'Зменшення недоступне' : 'Зменшити кількість';
}

function createCountValue(count) {
    const countValue = document.createElement('span');
    countValue.className = 'count-box__value';
    countValue.textContent = count;
    return countValue;
}

function createPendingRow(item) {
    const row = document.createElement('li');
    row.className = 'shopping-row';
    row.dataset.id = item.id;

    const name = document.createElement('div');
    name.className = 'product-name';
    name.textContent = item.name;

    const controls = document.createElement('div');
    controls.className = 'count-controls';

    const minusButton = document.createElement('button');
    minusButton.className = 'circle-button circle-button--red';
    minusButton.type = 'button';
    minusButton.dataset.action = 'minus';
    setMinusState(minusButton, item.count);
    minusButton.append(createIcon('circle-button__icon circle-button__icon--minus'));

    const countValue = createCountValue(item.count);

    const plusButton = document.createElement('button');
    plusButton.className = 'circle-button circle-button--success';
    plusButton.type = 'button';
    plusButton.dataset.action = 'plus';
    plusButton.setAttribute('aria-label', 'Збільшити кількість');
    plusButton.dataset.tooltip = 'Збільшити кількість';
    plusButton.append(createIcon('circle-button__icon circle-button__icon--plus'));

    controls.append(minusButton, countValue, plusButton);

    const actions = document.createElement('div');
    actions.className = 'row-actions';

    const toggleButton = document.createElement('button');
    toggleButton.className = 'status-button';
    toggleButton.type = 'button';
    toggleButton.dataset.action = 'toggle';
    toggleButton.dataset.tooltip = 'Позначити як куплене';
    toggleButton.textContent = 'Куплено';

    const removeButton = document.createElement('button');
    removeButton.className = 'remove-button';
    removeButton.type = 'button';
    removeButton.dataset.action = 'remove';
    removeButton.setAttribute('aria-label', 'Видалити товар');
    removeButton.dataset.tooltip = 'Видалити товар';
    removeButton.append(createIcon('remove-button__icon'));

    actions.append(toggleButton, removeButton);
    row.append(name, controls, actions);

    return row;
}

function createBoughtRow(item) {
    const row = document.createElement('li');
    row.className = 'shopping-row';
    row.dataset.id = item.id;

    const name = document.createElement('div');
    name.className = 'product-name product-name--crossed';
    name.textContent = item.name;

    const countBox = document.createElement('div');
    countBox.className = 'count-box count-box--solo';
    countBox.append(createCountValue(item.count));

    const actions = document.createElement('div');
    actions.className = 'row-actions';

    const toggleButton = document.createElement('button');
    toggleButton.className = 'status-button status-button--muted';
    toggleButton.type = 'button';
    toggleButton.dataset.action = 'toggle';
    toggleButton.dataset.tooltip = 'Позначити як не куплене';
    toggleButton.textContent = 'Не куплено';

    actions.append(toggleButton);
    row.append(name, countBox, actions);

    return row;
}

function createRow(item) {
    return item.bought ? createBoughtRow(item) : createPendingRow(item);
}

function drawList() {
    shoppingList.innerHTML = '';

    items.forEach((item) => {
        shoppingList.append(createRow(item));
    });
}

function drawStats() {
    pendingList.innerHTML = '';
    boughtList.innerHTML = '';

    items.forEach((item) => {
        const tag = document.createElement('span');
        tag.className = item.bought ? 'tag tag--crossed' : 'tag';
        tag.append(document.createTextNode(item.name));

        const count = document.createElement('span');
        count.className = 'tag__count';
        count.textContent = item.count;

        tag.append(count);

        if (item.bought) {
            boughtList.append(tag);
        } else {
            pendingList.append(tag);
        }
    });
}

function addItem() {
    const name = addInput.value.trim();

    if (!name) {
        addInput.focus();
        return;
    }

    const item = {
        id: nextId,
        name,
        count: 1,
        bought: false
    };

    nextId += 1;
    items.push(item);
    shoppingList.append(createRow(item));
    drawStats();
    saveItems();

    addInput.value = '';
    addInput.focus();
}

function startEditingName(row, item) {
    const nameBlock = row.querySelector('.product-name');
    const input = document.createElement('input');

    input.className = 'product-edit';
    input.type = 'text';
    input.value = item.name;
    input.setAttribute('aria-label', 'Назва товару');

    nameBlock.textContent = '';
    nameBlock.append(input);
    input.focus();
    input.select();
}

function finishEditingName(input) {
    const row = input.closest('.shopping-row');
    const item = items.find((currentItem) => currentItem.id === Number(row.dataset.id));

    if (!item) {
        return;
    }

    const newName = input.value.trim();

    if (newName) {
        item.name = newName;
        row.querySelector('.product-name').textContent = newName;
        drawStats();
        saveItems();
        return;
    }

    row.querySelector('.product-name').textContent = item.name;
}

function updateCount(row, item) {
    row.querySelector('.count-box__value').textContent = item.count;
    setMinusState(row.querySelector('[data-action="minus"]'), item.count);
    drawStats();
    saveItems();
}

function toggleItem(row, item) {
    item.bought = !item.bought;
    row.replaceWith(createRow(item));
    drawStats();
    saveItems();
}

function removeItem(row, item) {
    items = items.filter((currentItem) => currentItem.id !== item.id);
    row.remove();
    drawStats();
    saveItems();
}

addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addItem();
});

shoppingList.addEventListener('click', (event) => {
    const row = event.target.closest('.shopping-row');

    if (!row) {
        return;
    }

    const item = items.find((currentItem) => currentItem.id === Number(row.dataset.id));

    if (!item) {
        return;
    }

    const button = event.target.closest('[data-action]');

    if (button) {
        const action = button.dataset.action;

        if (action === 'plus' && !item.bought) {
            item.count += 1;
            updateCount(row, item);
        }

        if (action === 'minus' && !item.bought && item.count > 1) {
            item.count -= 1;
            updateCount(row, item);
        }

        if (action === 'toggle') {
            toggleItem(row, item);
        }

        if (action === 'remove' && !item.bought) {
            removeItem(row, item);
        }

        return;
    }

    if (event.target.closest('.product-name') && !item.bought && !row.querySelector('.product-edit')) {
        startEditingName(row, item);
    }
});

shoppingList.addEventListener('keydown', (event) => {
    if (event.target.classList.contains('product-edit') && event.key === 'Enter') {
        event.preventDefault();
        event.target.blur();
    }
});

shoppingList.addEventListener('focusout', (event) => {
    if (event.target.classList.contains('product-edit')) {
        finishEditingName(event.target);
    }
});

drawList();
drawStats();
