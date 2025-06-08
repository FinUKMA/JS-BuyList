document.addEventListener('DOMContentLoaded', () => {
    const input = document.querySelector('.product-input');
    const addBtn = document.querySelector('.add-button');
    const productList = document.querySelector('.product-list');
    const statsLeft = document.querySelector('.stats-badges');
    const statsBought = document.querySelector('.bought-items');

    // Ключ для localStorage
    const STORAGE_KEY = 'shopping_list_products';

    // Функція збереження в localStorage
    function saveToStorage() {
        const products = [];
        productList.querySelectorAll('.product-item').forEach(item => {
            const name = item.querySelector('.product-name').textContent;
            const qtyElement = item.querySelector('.quantity-display');
            const qty = qtyElement ? parseInt(qtyElement.textContent) : 1;
            const bought = item.querySelector('.status-btn')?.classList.contains('not-bought-btn') || false;
            products.push({name, quantity: qty, bought});
        });

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        } catch (error) {
            console.warn('Не вдалося зберегти дані в localStorage:', error);
        }
    }

    // Функція завантаження з localStorage
    function loadFromStorage() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            console.warn('Не вдалося завантажити дані з localStorage:', error);
        }
        return null;
    }

    // Функція створення елементу товару
    function createProductElement(product) {
        const item = document.createElement('div');
        item.classList.add('product-item');

        // Назва товару
        const nameDiv = document.createElement('div');
        nameDiv.classList.add('product-name');
        if (product.bought) {
            nameDiv.classList.add('not-bought');
            nameDiv.style.textDecoration = 'line-through';
        }
        nameDiv.textContent = product.name;

        // Кількість та кнопки збільшення/зменшення
        const quantityControls = document.createElement('div');
        quantityControls.classList.add('quantity-controls');

        if (!product.bought) {
            const decreaseBtn = document.createElement('button');
            decreaseBtn.classList.add('quantity-btn', 'decrease-btn');
            decreaseBtn.textContent = '−';
            decreaseBtn.setAttribute('data-tooltip', product.quantity <= 1 ? 'Зменшити кількість (недоступно)' : 'Зменшити кількість');
            if (product.quantity <= 1) {
                decreaseBtn.classList.add('disabled');
                decreaseBtn.disabled = true;
            }

            const quantityDisplay = document.createElement('span');
            quantityDisplay.classList.add('quantity-display');
            quantityDisplay.textContent = product.quantity;

            const increaseBtn = document.createElement('button');
            increaseBtn.classList.add('quantity-btn', 'increase-btn');
            increaseBtn.textContent = '+';
            increaseBtn.setAttribute('data-tooltip', 'Збільшити кількість');

            quantityControls.append(decreaseBtn, quantityDisplay, increaseBtn);

            // Події для кнопок кількості
            increaseBtn.addEventListener('click', () => {
                let qty = parseInt(quantityDisplay.textContent);
                qty++;
                quantityDisplay.textContent = qty;
                decreaseBtn.disabled = false;
                decreaseBtn.classList.remove('disabled');
                decreaseBtn.setAttribute('data-tooltip', 'Зменшити кількість');
                updateStats();
                saveToStorage();
            });

            decreaseBtn.addEventListener('click', () => {
                let qty = parseInt(quantityDisplay.textContent);
                if (qty > 1) {
                    qty--;
                    quantityDisplay.textContent = qty;
                    if (qty === 1) {
                        decreaseBtn.disabled = true;
                        decreaseBtn.classList.add('disabled');
                        decreaseBtn.setAttribute('data-tooltip', 'Зменшити кількість (недоступно)');
                    }
                    updateStats();
                    saveToStorage();
                }
            });
        }

        // Статус та кнопки
        const statusSection = document.createElement('div');
        statusSection.classList.add('status-section');

        if (!product.bought) {
            const markBoughtBtn = document.createElement('button');
            markBoughtBtn.classList.add('status-btn', 'bought-btn');
            markBoughtBtn.textContent = 'Куплено';
            markBoughtBtn.setAttribute('data-tooltip', 'Відмітити як куплено');
            statusSection.appendChild(markBoughtBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('delete-btn');
            deleteBtn.textContent = '×';
            deleteBtn.setAttribute('data-tooltip', 'Видалити товар');
            statusSection.appendChild(deleteBtn);

            // Події
            markBoughtBtn.addEventListener('click', () => {
                product.bought = true;
                item.remove();
                productList.appendChild(createProductElement(product));
                updateStats();
                saveToStorage();
            });

            deleteBtn.addEventListener('click', () => {
                item.remove();
                updateStats();
                saveToStorage();
            });
        } else {
            const markNotBoughtBtn = document.createElement('button');
            markNotBoughtBtn.classList.add('status-btn', 'not-bought-btn');
            markNotBoughtBtn.textContent = 'Не куплено';
            markNotBoughtBtn.setAttribute('data-tooltip', 'Відмітити як не куплено');
            statusSection.appendChild(markNotBoughtBtn);

            markNotBoughtBtn.addEventListener('click', () => {
                product.bought = false;
                item.remove();
                productList.appendChild(createProductElement(product));
                updateStats();
                saveToStorage();
            });
        }

        item.append(nameDiv, quantityControls, statusSection);

        // Редагування назви (тільки для не куплених товарів)
        if (!product.bought) {
            nameDiv.addEventListener('click', () => {
                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.value = nameDiv.textContent;
                inputEdit.classList.add('edit-input');
                nameDiv.replaceWith(inputEdit);
                inputEdit.focus();

                inputEdit.addEventListener('blur', () => {
                    const newName = inputEdit.value.trim();
                    if (newName !== '') {
                        nameDiv.textContent = newName;
                    }
                    inputEdit.replaceWith(nameDiv);
                    updateStats();
                    saveToStorage();
                });

                inputEdit.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        inputEdit.blur();
                    }
                });
            });
        }

        return item;
    }

    // Функція додавання подій до існуючих елементів
    function addEventsToExistingElements() {
        productList.querySelectorAll('.product-item').forEach(item => {
            // Кнопки кількості
            const decreaseBtn = item.querySelector('.decrease-btn');
            const increaseBtn = item.querySelector('.increase-btn');
            const quantityDisplay = item.querySelector('.quantity-display');

            if (increaseBtn && decreaseBtn && quantityDisplay) {
                // Видалити старі слухачі подій (якщо є)
                const newIncreaseBtn = increaseBtn.cloneNode(true);
                const newDecreaseBtn = decreaseBtn.cloneNode(true);
                increaseBtn.replaceWith(newIncreaseBtn);
                decreaseBtn.replaceWith(newDecreaseBtn);

                newIncreaseBtn.addEventListener('click', () => {
                    let qty = parseInt(quantityDisplay.textContent);
                    qty++;
                    quantityDisplay.textContent = qty;
                    newDecreaseBtn.disabled = false;
                    newDecreaseBtn.classList.remove('disabled');
                    newDecreaseBtn.setAttribute('data-tooltip', 'Зменшити кількість');
                    updateStats();
                    saveToStorage();
                });

                newDecreaseBtn.addEventListener('click', () => {
                    let qty = parseInt(quantityDisplay.textContent);
                    if (qty > 1) {
                        qty--;
                        quantityDisplay.textContent = qty;
                        if (qty === 1) {
                            newDecreaseBtn.disabled = true;
                            newDecreaseBtn.classList.add('disabled');
                            newDecreaseBtn.setAttribute('data-tooltip', 'Зменшити кількість (недоступно)');
                        }
                        updateStats();
                        saveToStorage();
                    }
                });
            }

            // Кнопки статусу
            const boughtBtn = item.querySelector('.bought-btn');
            const notBoughtBtn = item.querySelector('.not-bought-btn');
            const deleteBtn = item.querySelector('.delete-btn');

            if (boughtBtn) {
                const newBoughtBtn = boughtBtn.cloneNode(true);
                boughtBtn.replaceWith(newBoughtBtn);
                newBoughtBtn.addEventListener('click', () => {
                    const name = item.querySelector('.product-name').textContent;
                    const qty = parseInt(quantityDisplay?.textContent || '1');
                    const product = {name, quantity: qty, bought: true};
                    item.remove();
                    productList.appendChild(createProductElement(product));
                    updateStats();
                    saveToStorage();
                });
            }

            if (notBoughtBtn) {
                const newNotBoughtBtn = notBoughtBtn.cloneNode(true);
                notBoughtBtn.replaceWith(newNotBoughtBtn);
                newNotBoughtBtn.addEventListener('click', () => {
                    const name = item.querySelector('.product-name').textContent;
                    const qty = parseInt(quantityDisplay?.textContent || '1');
                    const product = {name, quantity: qty, bought: false};
                    item.remove();
                    productList.appendChild(createProductElement(product));
                    updateStats();
                    saveToStorage();
                });
            }

            if (deleteBtn) {
                const newDeleteBtn = deleteBtn.cloneNode(true);
                deleteBtn.replaceWith(newDeleteBtn);
                newDeleteBtn.addEventListener('click', () => {
                    item.remove();
                    updateStats();
                    saveToStorage();
                });
            }

            // Редагування назви
            const nameDiv = item.querySelector('.product-name');
            if (nameDiv && !nameDiv.classList.contains('bought')) {
                nameDiv.addEventListener('click', () => {
                    const inputEdit = document.createElement('input');
                    inputEdit.type = 'text';
                    inputEdit.value = nameDiv.textContent;
                    inputEdit.classList.add('edit-input');
                    nameDiv.replaceWith(inputEdit);
                    inputEdit.focus();

                    inputEdit.addEventListener('blur', () => {
                        const newName = inputEdit.value.trim();
                        if (newName !== '') {
                            nameDiv.textContent = newName;
                        }
                        inputEdit.replaceWith(nameDiv);
                        updateStats();
                        saveToStorage();
                    });

                    inputEdit.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            inputEdit.blur();
                        }
                    });
                });
            }
        });
    }

    // Функція оновлення статистики
    function updateStats() {
        // Очистити статистику
        statsLeft.innerHTML = '';

        // Зібрати товари
        const products = [];
        productList.querySelectorAll('.product-item').forEach(item => {
            const name = item.querySelector('.product-name').textContent;
            const qtyElement = item.querySelector('.quantity-display');
            const qty = qtyElement ? parseInt(qtyElement.textContent) : 1;
            const bought = item.querySelector('.status-btn')?.classList.contains('not-bought-btn') || false;
            products.push({name, qty, bought});
        });

        // Розділити на куплені та ні
        const notBought = products.filter(p => !p.bought);
        const bought = products.filter(p => p.bought);

        // Вивести у statsLeft
        notBought.forEach(p => {
            const badge = document.createElement('div');
            badge.classList.add('stat-badge');
            badge.textContent = p.name;
            badge.setAttribute('data-tooltip', 'Товари до покупки');
            const span = document.createElement('span');
            span.classList.add('stat-count');
            span.textContent = p.qty;
            badge.appendChild(span);
            statsLeft.appendChild(badge);
        });

        // Вивести у statsBought
        statsBought.innerHTML = '<h3>Куплено</h3>';
        bought.forEach(p => {
            const bItem = document.createElement('div');
            bItem.classList.add('bought-item');
            bItem.setAttribute('data-tooltip', 'Куплений товар');
            const nameSpan = document.createElement('span');
            nameSpan.classList.add('bought-item-name');
            nameSpan.textContent = p.name;
            const qtySpan = document.createElement('span');
            qtySpan.classList.add('bought-item-quantity');
            qtySpan.textContent = p.qty;
            bItem.appendChild(nameSpan);
            bItem.appendChild(qtySpan);
            statsBought.appendChild(bItem);
        });
    }

    // Додавання нового товару
    function addProductFromInput() {
        const name = input.value.trim();
        if (name === '') return;
        const product = {name, quantity: 1, bought: false};
        const productElem = createProductElement(product);
        productList.appendChild(productElem);
        input.value = '';
        input.focus();
        updateStats();
        saveToStorage();
    }

    // Обробка кнопки Додати
    addBtn.addEventListener('click', addProductFromInput);

    // Обробка Enter в полі вводу
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addProductFromInput();
        }
    });

    // Ініціалізація
    const savedProducts = loadFromStorage();
    if (savedProducts) {
        // Якщо є збережені дані, перезаписуємо
        productList.innerHTML = '';
        savedProducts.forEach(product => {
            const elem = createProductElement(product);
            productList.appendChild(elem);
        });
    } else {
        // Якщо немає збережених даних, працюємо з існуючими елементами
        addEventsToExistingElements();
    }

    // Початкове оновлення статистики
    updateStats();

    // Додаткові функції
    window.clearShoppingList = function() {
        if (confirm('Очистити весь список покупок?')) {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
        }
    };
});