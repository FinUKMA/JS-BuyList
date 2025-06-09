class BuyList {
    constructor() {
        this.products = [];
        this.nextId = 1;
        this.loadStoragePreference();
        this.setupStoragePreference();
        this.init();
    }

    loadStoragePreference() {
        const savedPreference = localStorage.getItem('buyListStoragePreference');
        if (savedPreference) {
            const radio = document.querySelector(`input[name="storage"][value="${savedPreference}"]`);
            if (radio) {
                radio.checked = true;
            }
        }
    }

    setupStoragePreference() {
        const radioButtons = document.querySelectorAll('input[name="storage"]');
        radioButtons.forEach(radio => {
            radio.addEventListener('change', () => {
                localStorage.setItem('buyListStoragePreference', radio.value);
                
                if (radio.value === 'save') {
                    this.saveToLocalStorage();
                } else {
                    localStorage.removeItem('buyListProducts');
                    localStorage.removeItem('buyListNextId');
                    this.loadDefaultProducts();
                    this.render();
                }
            });
        });
    }

    init() {
        if (this.shouldSaveToStorage()) {
            const savedProducts = this.loadFromLocalStorage();
            if (savedProducts && savedProducts.length > 0) {
                this.products = savedProducts;
                this.nextId = this.loadNextIdFromStorage();
            } else {
                this.loadDefaultProducts();
            }
        } else {
            this.loadDefaultProducts();
        }

        this.bindEvents();
        this.render();
    }

    loadDefaultProducts() {
        this.products = [];
        this.nextId = 1;
        this.addProduct('Помідори', 2, true, false);
        this.addProduct('Печиво', 2, false, false);
        this.addProduct('Сир', 1, false, false);
    }

    shouldSaveToStorage() {
        const saveRadio = document.querySelector('input[name="storage"][value="save"]');
        return saveRadio && saveRadio.checked;
    }

    saveToLocalStorage() {
        if (this.shouldSaveToStorage()) {
            localStorage.setItem('buyListProducts', JSON.stringify(this.products));
            localStorage.setItem('buyListNextId', this.nextId.toString());
        }
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('buyListProducts');
        return saved ? JSON.parse(saved) : null;
    }

    loadNextIdFromStorage() {
        const savedNextId = localStorage.getItem('buyListNextId');
        return savedNextId ? parseInt(savedNextId, 10) : this.getMaxIdFromProducts() + 1;
    }

    getMaxIdFromProducts() {
        if (this.products.length === 0) return 0;
        return Math.max(...this.products.map(p => p.id));
    }

    bindEvents() {
        const addInput = document.querySelector('.add-form input');
        const addButton = document.querySelector('.add-form button');

        addButton.addEventListener('click', () => this.handleAddProduct());
        addInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleAddProduct();
            }
        });
    }

    addProduct(name, quantity = 1, bought = false, autoSave = true) {
        const product = {
            id: this.nextId++,
            name: name.trim(),
            quantity: quantity,
            bought: bought
        };
        this.products.push(product);
        if (autoSave) {
            this.saveToLocalStorage();
        }
        return product;
    }

    handleAddProduct() {
        const input = document.querySelector('.add-form input');
        const name = input.value.trim();

        if (name) {
            this.addProduct(name);
            input.value = '';
            input.focus();
            this.render();
        }
    }

    deleteProduct(id) {
        this.products = this.products.filter(product => product.id !== id);
        this.saveToLocalStorage();
        this.render();
    }

    toggleProductStatus(id) {
        const product = this.products.find(p => p.id === id);
        if (product) {
            product.bought = !product.bought;
            this.saveToLocalStorage();
            this.render();
        }
    }

    updateProductName(id, newName) {
        const product = this.products.find(p => p.id === id);
        if (product && newName.trim()) {
            product.name = newName.trim();
            this.saveToLocalStorage();
            this.render();
        }
    }

    updateProductQuantity(id, delta) {
        const product = this.products.find(p => p.id === id);
        if (product) {
            const newQuantity = product.quantity + delta;
            if (newQuantity >= 1) {
                product.quantity = newQuantity;
                this.saveToLocalStorage();
                this.render();
            }
        }
    }

    createProductRow(product) {
        const row = document.createElement('div');
        row.className = `product-row ${product.bought ? 'bought' : ''}`;
        row.dataset.id = product.id;

        const leftSection = document.createElement('div');
        leftSection.className = 'left-section';

        if (product.bought) {
            // Куплений товар - тільки назва
            const nameSpan = document.createElement('div');
            nameSpan.className = 'product-name bought';
            nameSpan.textContent = product.name;
            leftSection.appendChild(nameSpan);
        } else {
            // Не куплений товар - назва з можливістю редагування
            const nameSpan = document.createElement('div');
            nameSpan.className = 'product-name';
            nameSpan.textContent = product.name;
            nameSpan.addEventListener('click', () => this.startEditingName(product.id, nameSpan));
            leftSection.appendChild(nameSpan);
        }

        const centerSection = document.createElement('div');
        centerSection.className = 'center-section';

        const quantitySection = document.createElement('div');
        quantitySection.className = 'quantity-section';

        const minusBtn = document.createElement('button');
        minusBtn.className = `quantity-btn minus-btn ${product.quantity === 1 ? 'light' : ''}`;
        minusBtn.textContent = '−';
        minusBtn.setAttribute('data-tooltip', 'Зменшити кількість');
        minusBtn.addEventListener('click', () => this.updateProductQuantity(product.id, -1));

        const quantityDisplay = document.createElement('span');
        quantityDisplay.className = 'quantity-display';
        quantityDisplay.textContent = product.quantity;

        const plusBtn = document.createElement('button');
        plusBtn.className = 'quantity-btn plus-btn';
        plusBtn.textContent = '+';
        plusBtn.setAttribute('data-tooltip', 'Збільшити кількість');
        plusBtn.addEventListener('click', () => this.updateProductQuantity(product.id, 1));

        quantitySection.appendChild(minusBtn);
        quantitySection.appendChild(quantityDisplay);
        quantitySection.appendChild(plusBtn);
        centerSection.appendChild(quantitySection);

        const rightSection = document.createElement('div');
        rightSection.className = 'right-section';

        const statusBtn = document.createElement('button');
        statusBtn.className = `status-btn ${product.bought ? 'status-not-bought' : 'status-bought'}`;
        statusBtn.textContent = product.bought ? 'Не куплено' : 'Куплено';
        statusBtn.setAttribute('data-tooltip', 'Змінити статус покупки');
        statusBtn.addEventListener('click', () => this.toggleProductStatus(product.id));
        rightSection.appendChild(statusBtn);

        if (!product.bought) {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            deleteBtn.setAttribute('data-tooltip', 'Видалити товар');
            deleteBtn.addEventListener('click', () => this.deleteProduct(product.id));
            rightSection.appendChild(deleteBtn);
        }

        row.appendChild(leftSection);
        row.appendChild(centerSection);
        row.appendChild(rightSection);

        return row;
    }

    startEditingName(id, nameElement) {
        const product = this.products.find(p => p.id === id);
        if (!product || product.bought) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'new-product-input';
        input.value = product.name;
        input.style.width = '100%';

        const finishEditing = () => {
            const newName = input.value.trim();
            if (newName && newName !== product.name) {
                this.updateProductName(id, newName);
            } else {
                nameElement.textContent = product.name;
                nameElement.style.display = 'block';
                input.remove();
            }
        };

        input.addEventListener('blur', finishEditing);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });

        nameElement.style.display = 'none';
        nameElement.parentNode.appendChild(input);
        input.focus();
        input.select();
    }

    renderSidebar() {
        const remainingSection = document.querySelector('.remaining-section .remaining-items');
        remainingSection.innerHTML = '';

        const notBoughtProducts = this.products.filter(p => !p.bought);
        notBoughtProducts.forEach(product => {
            const tag = document.createElement('div');
            tag.className = 'remaining-tag';

            const name = document.createElement('span');
            name.className = 'remaining-name';
            name.textContent = product.name;

            const count = document.createElement('span');
            count.className = 'remaining-count';
            count.textContent = product.quantity;

            tag.appendChild(name);
            tag.appendChild(count);
            remainingSection.appendChild(tag);
        });


        const boughtSection = document.querySelector('.bought-section');
        const existingItems = boughtSection.querySelectorAll('.category-item');
        existingItems.forEach(item => item.remove());

        const boughtProducts = this.products.filter(p => p.bought);
        boughtProducts.forEach(product => {
            const item = document.createElement('div');
            item.className = 'category-item';

            const name = document.createElement('span');
            name.className = 'category-name bought';
            name.textContent = product.name;

            const count = document.createElement('span');
            count.className = 'category-count';
            count.textContent = product.quantity;

            item.appendChild(name);
            item.appendChild(count);
            boughtSection.appendChild(item);
        });
    }

    render() {
        const productList = document.querySelector('.product-list');
        productList.innerHTML = '';

        this.products.forEach(product => {
            const row = this.createProductRow(product);
            productList.appendChild(row);
        });

        this.renderSidebar();
    }
}


document.addEventListener('DOMContentLoaded', () => {
    window.buyList = new BuyList();
});