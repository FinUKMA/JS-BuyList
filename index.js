document.addEventListener('DOMContentLoaded', () => {
    let products = [
        {name: 'Помідори', amount: 2, isBought: true},
        {name: 'Печиво', amount: 2, isBought: false},
        {name: 'Сир', amount: 1, isBought: false}
    ];

    const input = document.querySelector('.input-container input');
    const addButton = document.querySelector('.btn-add');
    const productList = document.querySelector('.product-list');
    const notBoughtList = document.querySelectorAll('.checklist-row')[0];
    const boughtList = document.querySelectorAll('.checklist-row')[1];

    const render = function () {
        renderLeft();
        renderRight();
    }

    const renderRight = function () {
        notBoughtList.innerHTML = '';
        boughtList.innerHTML = '';

        products.forEach(product => {
            const stat = document.createElement('span');
            stat.className = 'product-item';
            stat.innerHTML = `${product.name} <span class="amount">${product.amount}</span>`

            if (product.isBought) {
                boughtList.appendChild(stat);
            } else {
                notBoughtList.appendChild(stat);
            }
        })
    }

    const addProduct = function () {
        const name = input.value;
        if (!name) {
            return;
        }

        products.push({
            name: name,
            amount: 1,
            isBought: false
        })
        input.value = '';
        render();
        input.focus();
    }

    const handleChangeName = function (name, info, product) {
        name.addEventListener('click', function () {
            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.value = product.name;

            info.appendChild(editInput);
            editInput.focus()

            editInput.addEventListener('blur', () => {
                const newName = editInput.value.trim();
                if (newName) products.name = newName;
                render();
            });

            editInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') editInput.blur();
            });
        })
    }

    const drawAmountControls = function (product, quantityContainer) {
        const minus = document.createElement('button');
        minus.className = 'btn-round btn-minus';

        if (product.amount === 1) {
            minus.classList.add('disabled');
            minus.disabled = true;
        }

        minus.innerHTML = '&minus;'

        minus.onclick = function () {
            if (product.amount > 1) {
                product.amount--;
                render();
            }
        }

        const amount = document.createElement('span');
        amount.className = 'amount-2';
        amount.textContent = product.amount;

        const plus = document.createElement('button');
        plus.className = 'btn-round btn-plus';
        plus.innerHTML = '&plus;'
        plus.onclick = function () {
            product.amount++;
            render();
        }

        quantityContainer.appendChild(minus);
        quantityContainer.appendChild(amount);
        quantityContainer.appendChild(plus);
    }

    const renderLeft = function () {
        productList.innerHTML = '';

        products.forEach(product => {
            const listItem = document.createElement('li')
            listItem.className = 'product-row';

            const info = document.createElement('div');
            info.className = 'product-name'

            const name = document.createElement('span');
            name.className = 'product-name';

            if (product.isBought) {
                name.classList.add('product-name-excluded')
            }

            name.textContent = product.name;

            if (!product.isBought) {
                handleChangeName(name, info, product);
            }

            info.appendChild(name);

            const quantityContainer = document.createElement('div');
            quantityContainer.className = 'quantity-controls';

            if (!product.isBought) {
                drawAmountControls(product, quantityContainer);
            }

            const action = document.createElement('div');
            action.className = 'action-controls'

            const actionBtn = document.createElement('button');
            actionBtn.className = 'btn btn-status';
            actionBtn.textContent = product.isBought ? 'куплено' : 'не куплено'
            actionBtn.addEventListener('click', function () {
                product.isBought = !product.isBought;
                render();
            })
            action.appendChild(actionBtn);

            if (!product.isBought) {
                const buttonRemove = document.createElement('button');
                buttonRemove.className = 'btn button-remove';
                buttonRemove.innerHTML = '&times;'
                buttonRemove.onclick = function () {
                    products = products.filter(pr => {
                        if (pr.name !== product.name) {
                            return true;
                        }
                    })

                    render();
                }
            }

            listItem.appendChild(info);
            listItem.appendChild(quantityContainer);
            listItem.appendChild(action);
            productList.appendChild(listItem);
        })
    }

    addButton.addEventListener('click', addProduct);
    input.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') addProduct();
    });

    render();

})