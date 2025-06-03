document.addEventListener('DOMContentLoaded', function () {
    setupProductNameEditing();
    setupAddProductForm();
    
    function setupAddProductForm() {
        const input = document.querySelector('.add-form input[type="text"]');
        const addButton = document.querySelector('.add-form button');
        const productList = document.querySelector('.product-list');

        function addProduct() {
            const productName = input.value.trim();
            if (productName === '') return;
            
            const productRow = document.createElement('div');
            productRow.classList.add('product-row');

            productRow.innerHTML = `
        <div class="left-section">
            <div class="product-name">${productName}</div>
        </div>
        <div class="center-section">
            <div class="quantity-section">
                <button class="quantity-btn minus-btn" data-tooltip="Зменшити кількість">−</button>
                <span class="quantity-display">1</span>
                <button class="quantity-btn plus-btn" data-tooltip="Збільшити кількість">+</button>
            </div>
        </div>
        <div class="right-section">
            <button class="status-btn status-bought" data-tooltip="Змінити статус покупки">Куплено</button>
            <button class="delete-btn" data-tooltip="Видалити товар">×</button>
        </div>`;

            productList.appendChild(productRow);

            
            input.value = '';
            input.focus();
        }


        addButton.addEventListener('click', addProduct);
        
        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                addProduct();
            }
        });

    }

    function setupProductNameEditing() {
        const productList = document.querySelector('.product-list');

        productList.addEventListener('click', function (event) {
            if (event.target.classList.contains('product-name') &&
                !event.target.classList.contains('bought')) {

                const productNameElement = event.target;
                const currentName = productNameElement.textContent;

                const inputField = document.createElement('input');
                inputField.type = 'text';
                inputField.className = 'new-product-input';
                inputField.value = currentName;

                productNameElement.innerHTML = '';
                productNameElement.appendChild(inputField);

                inputField.focus();
                inputField.setSelectionRange(inputField.value.length, inputField.value.length);

                inputField.addEventListener('blur', function () {
                    const newName = inputField.value.trim();

                    function updateStatistics() {

                    }

                    if (newName) {
                        productNameElement.textContent = newName;
                        updateStatistics();
                    } else {
                        productNameElement.textContent = currentName;
                    }
                });

                inputField.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter') {
                        inputField.blur();
                    }
                });

                event.stopPropagation();
            }
        });
    }


});