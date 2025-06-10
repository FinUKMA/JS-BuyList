document.addEventListener('DOMContentLoaded', () => {

    const inputProduct = document.querySelector('.add-product');
    const addButton = document.querySelector('.add-button');
    const productList = document.querySelector('.left');
    const remainingProducts = document.querySelector('.remaining-products');
    const boughtProducts = document.querySelector('.bought-products');

    let products = [
            { name: "Помідори", count: 2, bought: true },
            { name: "Печиво", count: 2, bought: false },
            { name: "Сир", count: 1, bought: false },
        ];

    function addProduct() {
        const name = inputProduct.value.trim();
        if (name !== "") {
            products.push({ name, count: 1, bought: false });
            inputProduct.value = "";
            inputProduct.focus();
            initialProducts();
        }
    }

    addButton.addEventListener('click', () => {
        addProduct();
    });

    inputProduct.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addProduct();
        }
    });

    function initialProducts() {
        const productItems = productList.querySelectorAll('.product-item');
        productItems.forEach(item => item.remove());

        products.forEach((product, i) => {
            const productItem = document.createElement('div');
            productItem.className = 'product-item';

            const nameContainer = document.createElement('div');
            nameContainer.className = 'name-of-product';

            const nameProduct = document.createElement('span');
            nameProduct.className = 'product-name';
            nameProduct.textContent = product.name;
            
            nameContainer.appendChild(nameProduct);

            const controlsContainer = document.createElement('div');
            controlsContainer.className = 'product-controls';

            let minusButton, plusButton, deleteButton;

            if (!product.bought) {
                minusButton = document.createElement('button');
                minusButton.className = 'minus-button';
                minusButton.textContent = '−';
                minusButton.disabled = (product.count === 1);
                minusButton.setAttribute('data-tooltip', 'Зменшити кількість товару');
            }

            const amount = document.createElement('span');
            amount.className = 'amount';
            amount.textContent = product.count;

            if(!product.bought) {
                plusButton = document.createElement('button');
                plusButton.className = 'plus-button';
                plusButton.textContent = '+';
                plusButton.setAttribute('data-tooltip', 'Збільшити кількість товару');
            }

            if (minusButton) controlsContainer.appendChild(minusButton);
            controlsContainer.appendChild(amount);
            if (plusButton) controlsContainer.appendChild(plusButton);

            const actionsContainer = document.createElement('div');
            actionsContainer.className = 'product-actions';

            const statusButton = document.createElement('button');
            statusButton.className = 'status';
            statusButton.textContent = product.bought ? 'Не куплено' : 'Куплено';
            statusButton.setAttribute('data-tooltip', 'Зробити товар купленим або не купленим');

            if (!product.bought) {
                deleteButton = document.createElement('button');
                deleteButton.className = 'delete-button';
                deleteButton.textContent = '×';
                deleteButton.setAttribute('data-tooltip', 'Видалити товар');
            }

            actionsContainer.appendChild(statusButton);
            if (deleteButton) actionsContainer.appendChild(deleteButton);

            productItem.append(nameContainer, controlsContainer, actionsContainer);
            productList.appendChild(productItem);

            setUpProduct(productItem, i);
        });

        updateStatistics();
    }

    function setUpProduct(productItem, i) {
        const minus = productItem.querySelector('.minus-button');
        const plus = productItem.querySelector('.plus-button');
        const amount = productItem.querySelector('.amount');
        const status = productItem.querySelector('.status');
        const remove = productItem.querySelector('.delete-button');
        const name = productItem.querySelector('.product-name');

        if(minus){
            minus.addEventListener('click', () => {
                if (products[i].count > 1) {
                    products[i].count--;
                    amount.textContent = products[i].count;
                    if (products[i].count === 1) {
                        minus.disabled = true;
                        minus.setAttribute('data-tooltip', 'Кількість товару не може бути менше 1');
                    }
                    updateStatistics();
                }
            });
        }

        if(plus){
            plus.addEventListener('click', () => {
                products[i].count++;
                amount.textContent = products[i].count;
                minus.disabled = false;
                updateStatistics();
            });
        }

        if (remove){
            remove.addEventListener('click', () => {
                products.splice(i, 1); /* видаляємо товар з масиву */
                initialProducts();
            });
        }

        status.addEventListener('click', () => {
            products[i].bought = !products[i].bought;
            initialProducts();
        });

        if (!products[i].bought) {
            name.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'product-name';
                input.value = products[i].name;

                name.replaceWith(input);
                input.focus();

                input.addEventListener('blur', () => {
                    const newName = input.value.trim() || products[i].name;
                    products[i].name = newName;

                    input.replaceWith(name);
                    name.textContent = newName;
                    updateStatistics();
                });
            });
        }
    }

    function updateStatistics() {
        remainingProducts.innerHTML = '';
        boughtProducts.innerHTML = '';

        products.forEach(product => {
            const productStatistics = document.createElement('div');
            productStatistics.className = 'product-item';
            productStatistics.textContent = product.name;

            const amountStatistics = document.createElement('span');
            amountStatistics.className = 'amount';
            amountStatistics.textContent = product.count;

            productStatistics.appendChild(amountStatistics);

            if (!product.bought) {
                remainingProducts.appendChild(productStatistics);
            } else {
                boughtProducts.appendChild(productStatistics);
            }
        });
    }

    initialProducts();
});
