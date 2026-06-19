document.addEventListener('DOMContentLoaded', () => {
    let products = [
        { id: 1, name: 'Помідори', amount: 2, isBought: true },
        { id: 2, name: 'Печиво', amount: 2, isBought: false },
        { id: 3, name: 'Сир', amount: 1, isBought: false }
    ];

    let nextId = 4;

    const productsListElement = document.querySelector('.products-list');
    const inputField = document.querySelector('.input-field');
    const btnAdd = document.querySelector('.btn-add');
    const summaryTagsContainers = document.querySelectorAll('.summary-tags');

    function renderList() 
    {
        productsListElement.innerHTML = '';
        
        products.forEach(product => {
            productsListElement.appendChild(createProductRow(product));
        });
        
        updateSummary();
    }

    function createProductRow(product) 
    {
        const row = document.createElement('div');
        row.className = `product-row ${product.isBought ? 'bought' : ''}`;


        const nameSpan = document.createElement('span');
        nameSpan.className = 'product-name';
        nameSpan.textContent = product.name;

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'input-edit';
        nameInput.setAttribute('aria-label', 'Редагувати назву товару');

        if (!product.isBought) 
        {
            nameSpan.style.cursor = 'pointer';
            
            nameSpan.addEventListener('click', () => {
                row.replaceChild(nameInput, nameSpan);
                nameInput.value = product.name;
                nameInput.focus();
            });

            const saveEdit = () => {
                const newName = nameInput.value.trim();
                if (newName) 
                {
                    product.name = newName;
                }
                nameSpan.textContent = product.name;
                
                if (nameInput.parentNode === row) 
                {
                    row.replaceChild(nameSpan, nameInput);
                }
                updateSummary();
            };

            nameInput.addEventListener('blur', saveEdit);
            nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') saveEdit();
            });
        }

        row.appendChild(nameSpan);

        const controls = document.createElement('div');
        controls.className = 'controls';

        if (product.isBought) 
        {
            const amountBadge = document.createElement('span');
            amountBadge.className = 'amount-badge';
            amountBadge.style.gridColumn = '2';
            amountBadge.textContent = product.amount;

            const btnStatus = document.createElement('button');
            btnStatus.type = 'button';
            btnStatus.className = 'btn-status';
            btnStatus.style.gridColumn = '4';
            btnStatus.setAttribute('data-tooltip', 'Повернути в список залишившихся');
            btnStatus.textContent = 'Не куплено';
            
            btnStatus.addEventListener('click', () => {
                product.isBought = false;
                renderList();
            });

            controls.appendChild(amountBadge);
            controls.appendChild(btnStatus);
        } 
        else 
        {
            const btnMinus = document.createElement('button');
            btnMinus.type = 'button';
            btnMinus.className = `btn-minus ${product.amount === 1 ? 'disabled' : ''}`;
            if (product.amount === 1) 
            {
                    btnMinus.disabled = true;
            }
            btnMinus.setAttribute('aria-label', 'Зменшити кількість');
            btnMinus.setAttribute('data-tooltip', 'Мінімум 1');
            btnMinus.textContent = '-';
            btnMinus.addEventListener('click', () => {
                if (product.amount > 1) 
                {
                    product.amount--;
                    renderList();
                }
            });

            const amountBadge = document.createElement('span');
            amountBadge.className = 'amount-badge';
            amountBadge.textContent = product.amount;

            const btnPlus = document.createElement('button');
            btnPlus.type = 'button';
            btnPlus.className = 'btn-plus';
            btnPlus.setAttribute('aria-label', 'Збільшити кількість');
            btnPlus.setAttribute('data-tooltip', 'Збільшити');
            btnPlus.textContent = '+';
            btnPlus.addEventListener('click', () => {
                product.amount++;
                renderList();
            });

            const btnStatus = document.createElement('button');
            btnStatus.type = 'button';
            btnStatus.className = 'btn-status active';
            btnStatus.setAttribute('data-tooltip', 'Позначити як куплене');
            btnStatus.textContent = 'Куплено';
            btnStatus.addEventListener('click', () => {
                product.isBought = true;
                renderList();
            });

            const btnDelete = document.createElement('button');
            btnDelete.type = 'button';
            btnDelete.className = 'btn-delete';
            btnDelete.setAttribute('aria-label', 'Видалити товар');
            btnDelete.setAttribute('data-tooltip', 'Видалити зі списку');
            btnDelete.textContent = '×';
            btnDelete.addEventListener('click', () => {
                products = products.filter(p => p.id !== product.id);
                renderList();
            });

            controls.appendChild(btnMinus);
            controls.appendChild(amountBadge);
            controls.appendChild(btnPlus);
            controls.appendChild(btnStatus);
            controls.appendChild(btnDelete);
        }

        row.appendChild(controls);
        return row;
    }

    function updateSummary() {
        const leftContainer = summaryTagsContainers[0];
        const rightContainer = summaryTagsContainers[1];

        leftContainer.innerHTML = '';
        rightContainer.innerHTML = '';

        products.forEach(product => {
            const tag = document.createElement('span');
            tag.className = `product-tag ${product.isBought ? 'bought' : ''}`;

            tag.appendChild(document.createTextNode(product.name + ' '));
            
            const countSpan = document.createElement('span');
            countSpan.className = 'tag-count';
            countSpan.textContent = product.amount;
            
            tag.appendChild(countSpan);

            if (product.isBought) 
            {
                rightContainer.appendChild(tag);
            } 
            else 
            {
                leftContainer.appendChild(tag);
            }
        });
    }

    function handleAddProduct()
    {
        const name = inputField.value.trim();
        if (name) 
        {
            products.push({
                id: nextId++,
                name: name,
                amount: 1,
                isBought: false
            });
            inputField.value = '';
            inputField.focus();
            renderList();
        }
    }

    btnAdd.addEventListener('click', handleAddProduct);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') 
        {
                handleAddProduct();
        }
    });

    renderList();
});