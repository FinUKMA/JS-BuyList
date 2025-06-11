let products = [
    { 
        id: 1, 
        name: "Помідори", 
        quantity: 2, 
        isPurchased: true 
    },
    { 
        id: 2, 
        name: "Печиво", 
        quantity: 2, 
        isPurchased: false 
    },
    { 
        id: 3, 
        name: "Сир", 
        quantity: 1, 
        isPurchased: false 
    }
];

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderPage();
    setUpEventListeners();
});

function saveData(){
    localStorage.setItem('products', JSON.stringify(products));
}

function loadData(){
    const data = localStorage.getItem('products');
    if(data)products = JSON.parse(data);
}

function setUpEventListeners() {
    const addButton = document.querySelector('.add-button');
    const inputField = document.querySelector('.text-field');
    
    addButton.addEventListener('click', addProduct);
    
    inputField.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            addProduct();
        }
    });
    
    const productContainer = document.querySelector('.user-interaction-container');
    productContainer.addEventListener('click', handleProductClick);
    
    productContainer.addEventListener('click', handleNameClick);
}
function addProduct() {
    const input = document.querySelector('.text-field');
    const productName = input.value.trim();
    
    if(productName) {
        const newProduct = {
            id: getID(),
            name: productName,
            quantity: 1,
            isPurchased: false
        };
        
        products.push(newProduct);
        input.value = '';
        input.focus();
        renderPage();
    }
}

function getID(){
    for(let i = 1; i <= products.length+1; i++){
        const exist = products.some(p => p.id === i)
        if(!exist) return i;
    }
}

function handleProductClick(event) {
    const target = event.target;
    
    const productLine = target.closest('.product-line');
    if(!productLine) return;//не обробляємо якщо не product line
    
    const productId = parseInt(productLine.dataset.productId);
    
    if (target.classList.contains('delete-btn')) 
        deleteProduct(productId);
    else if (target.classList.contains('bought-btn')||target.classList.contains('not-bought-btn')) 
        switchPurchased(productId);
    else if (target.classList.contains('plus')) 
        changeQuantity(productId, 1);
    else if (target.classList.contains('minus')) 
        changeQuantity(productId, -1);
}

function handleNameClick(event) {
    const target = event.target;
    
    if (target.classList.contains('product-name') && !target.classList.contains('text-field-product')) {
        const productLine = target.closest('.product-line');

        if (productLine.classList.contains('purchased')) return;
        
        const productId = parseInt(productLine.dataset.productId);
        enableEditName(target, productId);
    }
}

function deleteProduct(id) {
    products = products.filter(product => product.id !== id);
    renderPage();
}

function switchPurchased(id) {
    products = products.map(product => {
        if (product.id === id)
            return { ...product, isPurchased: !product.isPurchased };
        return product;
    });
    renderPage();
}

function changeQuantity(id, diff) {
    products = products.map(product => {
        if (product.id === id) {
            const newQuantity = product.quantity + diff;
            return { ...product, quantity: Math.max(1, newQuantity) };
        }
        return product;
    });
    renderPage();
}

function enableEditName(element, productId) {
    const currentName = element.textContent;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'text-field-product product-name';
    input.value = currentName;
    
    element.replaceWith(input);
    input.focus();
    input.select();//виділити весь текст

    input.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            input.value = currentName;
            input.blur();
        }else if(event.key === 'Enter') 
            input.blur();
    });

    input.addEventListener('blur', () => {
        const newName = input.value.trim();
        if(newName) 
            updateProductName(productId, newName);
        renderPage();
    });
}

function updateProductName(id, newName) {
    products = products.map(product => {
        if (product.id === id)
            return { ...product, name: newName };
        return product;
    });
}

function renderPage() {
    saveData();
    renderProductsList();
    renderStatistics();
}

function renderProductsList() {
    const container = document.querySelector('.user-interaction-container');
    const addingLine = container.querySelector('.adding-line');
    container.innerHTML = '';

    container.appendChild(addingLine);
    
    const sortedProducts = [...products].sort((pr1, pr2) => {
        if(pr1.isPurchased === pr2.isPurchased) 
            return 0;
        return pr1.isPurchased ? 1 : -1;
    });
    
    sortedProducts.forEach(product => {
        const productElement = createProductElement(product);
        container.appendChild(productElement);
    });
}

function createProductElement(product) {
    const div = document.createElement('div');
    div.className = 'product-line' + (product.isPurchased ? ' purchased' : '');
    div.dataset.productId = product.id;
    
    div.innerHTML = `
        <div class="product-info">
            <div class="product-name">${product.name}</div>
        </div>
        <div class="quantity-controls">
            <button class="quantity-btn minus${product.quantity === 1 ? ' last' : ''}" 
                    data-tooltip="Зменшити кількість" 
                    ${product.quantity === 1 ? 'disabled' : ''}>−</button>
            <div class="quantity-display">${product.quantity}</div>
            <button class="quantity-btn plus" data-tooltip="Збільшити кількість">+</button>
        </div>
        <div class="action-buttons">
            ${product.isPurchased ? 
                `<button class="action-btn not-bought-btn" data-tooltip="Повернути в список покупок">Не куплено</button>` :
                `<button class="action-btn bought-btn" data-tooltip="Позначити як куплене">Куплено</button>
                 <button class="action-btn delete-btn" data-tooltip="Видалити товар">×</button>`
            }
        </div>
    `;
    
    return div;
}

function renderStatistics() {
    const remaining = products.filter(p => !p.isPurchased);
    const purchased = products.filter(p => p.isPurchased);
    
    const sections = document.querySelectorAll('.products-info-section');
    const SECTIONS = {
        REMAINING: 1,
        PURCHASED: 3
    }
    if (sections[SECTIONS.REMAINING]) {
        sections[SECTIONS.REMAINING].innerHTML = remaining.map(product => `
            <div class="product-item remaining">
                <div class="product-item-name">${product.name}</div>
                <div class="quantity-marker">${product.quantity}</div>
            </div>
        `).join('');
    }
    
    if (sections[SECTIONS.PURCHASED]) {
        sections[SECTIONS.PURCHASED].innerHTML = purchased.map(product => `
            <div class="product-item purchased">
                <div class="product-item-name">${product.name}</div>
                <div class="quantity-marker">${product.quantity}</div>
            </div>
        `).join('');
    }
}