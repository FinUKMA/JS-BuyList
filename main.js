const form = document.querySelector('.add-row');
const inputFind = document.querySelector('.input-find');
const productList = document.querySelector('.product-list');
const templateProductRow = document.querySelector('#template-product-row');
const sidebarLeftToBuy = document.querySelector('.sidebar-left-to-buy');
const sidebarBought = document.querySelector('.sidebar-bought');
const templateProductTag = document.querySelector('#template-sidebar-product');

// Список 3 продуктів, які додаються при запуску автоматично (блоки продуктів з html видалено)
const initialProducts = ['Tomatoes', 'Cookies', 'Cheese'];

        //      --- Функції: ---

function addProduct(name){
// Додати новий продукт у кінець списку після натискання кнопки "Add"/Enter
    const formattedName = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();

    // Перевірка, чи продукт із таким ім'ям вже доданий
    const addedNames = productList.querySelectorAll('.product-name');
    for(const addedName of addedNames){
        if(addedName.textContent === formattedName) return;
    }

    const newProductRow = templateProductRow.content.cloneNode(true);
    newProductRow.querySelector('.product-name').textContent = formattedName;
    productList.appendChild(newProductRow);
}

function changeStatus(productRow, btnStatus){
// Змінити статус продукту, кнопка статусу - "Buy" (некуплений), "Cancel" (куплений)
    const productName = productRow.querySelector('.product-name');
    const btnMinus = productRow.querySelector('.btn-minus');
    const btnPlus = productRow.querySelector('.btn-plus');
    const btnDel = productRow.querySelector('.btn-del');
    const isBought = productName.classList.contains('crossed');

    if(!isBought){
        productName.classList.add('crossed');
        btnMinus.style.display = 'none';
        btnPlus.style.display = 'none';
        btnDel.style.display = 'none';
        btnStatus.textContent = 'Cancel';
    } else{
        productName.classList.remove('crossed');
        btnMinus.style.display = '';
        btnPlus.style.display = '';
        btnDel.style.display = '';
        btnStatus.textContent = 'Buy';
    }
}

function changeProductName(productRow){
// Змінити назву некупленого продукту через натискання на нього
    const productName=productRow.querySelector('.product-name');
    const isBought = productName.classList.contains('crossed');
    if(isBought) return;
    
    const oldValue = productName.textContent;
    const newInput = document.createElement('input');
    newInput.type = 'text';
    newInput.className = 'input-edit';
    newInput.value = oldValue;

    productName.replaceWith(newInput);
    newInput.focus();

    newInput.addEventListener('blur', function(event){
    // Зберегти змінену назву, прибрати input
        let newValue = newInput.value.trim();
        if(newValue === ''){
            newValue = oldValue;
        }

        const newName =  document.createElement('div');
        newName.className = 'product-name';
        newName.textContent=newValue.charAt(0).toUpperCase()+newValue.slice(1).toLowerCase();

        newInput.replaceWith(newName);
        updateSidebar();
        saveToStorage();
    });
    
    newInput.addEventListener('keydown', function(event){
        if(event.key === 'Enter'){
            newInput.blur();
        }
    })
}

function decreaseQuantity(productRow){
// Зменшити кількість товару, зробити кнопку "-" неактивною, якщо кількість = 1
    const quantity = productRow.querySelector('.quantity-num');
    const btnMinus = productRow.querySelector('.btn-minus');
    quantity.textContent = Number(quantity.textContent) - 1;  
    if(quantity.textContent === '1'){
        btnMinus.disabled = true;
    }
}

function increaseQuantity(productRow){
// Збільшити кількість товару
    const quantity = productRow.querySelector('.quantity-num');
    const btnMinus = productRow.querySelector('.btn-minus');
    quantity.textContent = Number(quantity.textContent) + 1;  
    btnMinus.disabled = false;
}

function updateSidebar(){
// Оновлення бічної панелі (секцій "Left to buy" і "Bought")
    const allProductRows = productList.querySelectorAll('.product-row');

    sidebarLeftToBuy.querySelector('.product-tags').innerHTML = '';
    sidebarBought.querySelector('.product-tags').innerHTML = '';

    allProductRows.forEach(function(productRow){
        const productName = productRow.querySelector('.product-name');
        if(productName === null) return; // Перейти до наступного продукта, якшо назви немає (користувач її редагує)

        const productQuantity = productRow.querySelector('.quantity-num');
        const isBought = productName.classList.contains('crossed');

        const productTag = templateProductTag.content.cloneNode(true);
        productTag.querySelector('.product-name').textContent = productName.textContent;
        productTag.querySelector('.num-tag').textContent = productQuantity.textContent;

        if(isBought){
            productTag.querySelector('.product-name').classList.add('crossed');
            productTag.querySelector('.num-tag').classList.add('crossed');
            sidebarBought.querySelector('.product-tags').appendChild(productTag);
        } else{
            sidebarLeftToBuy.querySelector('.product-tags').appendChild(productTag);
        }
    })
}

//              --- Бонус, зберігання поточного стану кошика: ---

function saveToStorage(){
// Зберегти (перезааписати) усі продукти з корзини у сховище браузера 
    const allProductRows = productList.querySelectorAll('.product-row');
    const products = [];

    allProductRows.forEach(function(productRow){
        const productName = productRow.querySelector('.product-name');
        const productQuantity = productRow.querySelector('.quantity-num');
        const isBought = productName.classList.contains('crossed');

        products.push({
            name: productName.textContent,
            quantity: Number(productQuantity.textContent),
            isBought: isBought
        });
    });

    sessionStorage.setItem('products', JSON.stringify(products));
}

function loadFromStorage(){
// Завантажити попередньо збережені продукти або додати 3 продукти із початкового списку (якщо в сховищі пусто)
    const savedProducts = sessionStorage.getItem('products');

    if(savedProducts === null){
        initialProducts.forEach(function(name){
        // Додати 3 продукти до списку
            addProduct(name);
        });
        return;
    }

    const products = JSON.parse(savedProducts);
    products.forEach(function(product){
        addProduct(product.name);

        // Відновити кількість та статус
        const lastRow = productList.querySelector('.product-row:last-child');

        const quantityNum = lastRow.querySelector('.quantity-num');
        quantityNum.textContent = product.quantity;
        const btnMinus = lastRow.querySelector('.btn-minus');
        if(product.quantity > 1){
            btnMinus.disabled = false;
        }

        if(product.isBought){
            const btnStatus = lastRow.querySelector('.btn-status');
            changeStatus(lastRow, btnStatus);
        }
    });
}

loadFromStorage();
updateSidebar();

        //      --- Слухачі подій: ---

form.addEventListener('submit', function(event){
// Слухач для додавання нових продуктів
    event.preventDefault();

    const productName = inputFind.value.trim();
    if(productName === '') return;
    addProduct(productName);

    inputFind.value = '';
    inputFind.focus();

    updateSidebar();
    saveToStorage();
});

productList.addEventListener('click', function(event){
// Подія прив'язана до батьківського елемента
    const productRow = event.target.closest('.product-row');

    if(event.target.classList.contains('btn-del')){
    // Видалення
        productRow.remove();

    } else if(event.target.classList.contains('btn-status')){
    // Зміна статусу
        const btnStatus = event.target;
        changeStatus(productRow, btnStatus);

    } else if(event.target.classList.contains('product-name')){
    // Редагування назви товару
        changeProductName(productRow); // Викликаємо updateSidebar() та saveToStorage() усередині після 'blur'
        return;

    } else if(event.target.classList.contains('btn-minus')){
    // Зменшення кількості
        decreaseQuantity(productRow);

    } else if(event.target.classList.contains('btn-plus')){
    // Збільшення кількості
        increaseQuantity(productRow);
        
    }

    updateSidebar();
    saveToStorage();
});