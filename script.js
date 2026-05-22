const addItemButton = document.getElementById('addItemButton');
const itemInput = document.getElementById('item-input');
const backetContainer = document.querySelector('.backet-container');
const countElements = document.querySelectorAll('.count');
// Збільшення кількості товару
backetContainer.addEventListener('click', function (event) {
    if (event.target.closest('.button-increase')) {
        const countElement = event.target.closest('.item-of-bucket').querySelector('.count');
        countElement.textContent = parseInt(countElement.textContent) + 1;
        const decreaseButton = event.target.closest('.item-of-bucket').querySelector('.button-decrease');
        decreaseButton.disabled = false;
        // зміна кількості товару в контейнері статистики
        const productName = event.target.closest('.item-of-bucket').querySelector('.product-name').textContent; // отримуємо назву товару 
        const remainProductList = document.querySelector('.remain-product-list'); 
        const productItems = remainProductList.querySelectorAll('.product-item'); 
        productItems.forEach(function(item) { 
            if (item.textContent.includes(productName)) { // знаходимо елемент, який відповідає назві товару
                const amountSpan = item.querySelector('.amount');
                amountSpan.textContent = parseInt(amountSpan.textContent) + 1;
            }
        });
    }
});
// Зменшення кількості товару
backetContainer.addEventListener('click', function (event){
    if(event.target.closest('.button-decrease')){
	const countElement = event.target.closest('.item-of-bucket').querySelector('.count');

	if( countElement.textContent !== '1'){
	countElement.textContent = parseInt(countElement.textContent)-1;
    }
    if(countElement.textContent === '1'){
        event.target.disabled = true;
    }
    // зміна кількості товару в контейнері статистики
    const productName = event.target.closest('.item-of-bucket').querySelector('.product-name').textContent;
    const remainProductList = document.querySelector('.remain-product-list');
    const productItems = remainProductList.querySelectorAll('.product-item');
    productItems.forEach(function(item) {
        if (item.textContent.includes(productName)) {
            const amountSpan = item.querySelector('.amount');
            amountSpan.textContent = parseInt(amountSpan.textContent) - 1;
        }
        });
    }});

// видалення товару
backetContainer.addEventListener('click', function (event) {
    if (event.target.closest('.btn-cancel')) {
        const item = event.target.closest('.item-of-bucket');
        if (item) {
            item.remove();
        }
        // видалення товару з контейнера статистики
        const productName = item.querySelector('.product-name').textContent;
        const productList = document.querySelector('.product-list');
        const productItems = productList.querySelectorAll('.product-item');
        productItems.forEach(function(item) {
            if (item.textContent.includes(productName)) {
                item.remove();
            }
        });
    }
}); 
// додавання товару
addItemButton.addEventListener('click', addItem);
itemInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        addItem();
    }
});
function addItem() {
    const itemName = itemInput.value.trim();
    if (itemName) {
        const item = document.createElement('div');
        item.className = 'item-of-bucket unbought';
        item.innerHTML = `
            <span class="product-name">${itemName}</span>
            <div class="counter-div"> <button class="button-decrease" disabled data-tooltip="Зменшити кількість">-</button>
                <span class="count">1</span>
                <button class="button-increase" data-tooltip="Збільшити кількість">+</button>
            </div>
            <div class="switch-div"> <button class="btn-unbought btn-bought-or-unbought" data-tooltip="Позначити як куплено">Куплено</button>
                <button class="btn-cancel" data-tooltip="Видалити товар">×</button>
            </div>`;
        document.querySelector('.backet-container').appendChild(item);
        itemInput.value = '';
        itemInput.focus(); // цим ми одразу ставимо курсор в інпут
       // зміна елементів у контейнері статистики
        const remainProductList = document.querySelector('.remain-product-list');
        const newProduct = document.createElement('span');
        newProduct.className = 'product-item';
        newProduct.innerHTML = `${itemName} <span class="amount">1</span>`;
        remainProductList.appendChild(newProduct);
    }
}
// зміна куплено чи не куплено
backetContainer.addEventListener('click', function(event){
    const item = event.target.closest('.item-of-bucket');
    if (!item) return;
    
    const labelProduct = item.querySelector('.product-name');
    let targetStatsItem = null;
    const remainList = document.querySelector('.remain-product-list');
    const boughtList = document.querySelector('.bought-product-list');

    if (labelProduct) {
        const itemName = labelProduct.textContent.trim();
        const statsItems = document.querySelectorAll('.statictics-container .product-item');
        
        targetStatsItem = Array.from(statsItems).find(el => {
            const textWithoutAmount = el.textContent.replace(el.querySelector('.amount')?.textContent || '', '').trim();
            return textWithoutAmount === itemName;
        });

        if (!targetStatsItem) {
            targetStatsItem = document.createElement('span');
            targetStatsItem.className = 'product-item';
            targetStatsItem.innerHTML = `${itemName} <span class="amount">1</span>`;
        }
    }
    // куплено -> не куплено
    if (event.target.closest('.btn-bought')) {
        const buttonBought = item.querySelector('.btn-bought');
        if (buttonBought) {
            buttonBought.classList.replace('btn-bought', 'btn-unbought');
            buttonBought.setAttribute('data-tooltip', 'Позначити як не куплено');
            buttonBought.textContent = 'Не куплено';
        }
        const labelBought = item.querySelector('.product-name');
        if (labelBought) labelBought.classList.add('label-bought');
        const buttonCancel = item.querySelector('.btn-cancel');
        if (buttonCancel) buttonCancel.remove();
        const buttonIncrease = item.querySelector('.button-increase');
        if (buttonIncrease) buttonIncrease.remove();
        const buttonDecrease = item.querySelector('.button-decrease');
        if (buttonDecrease) buttonDecrease.remove();
        if (item.classList.contains('unbought')){
            item.classList.replace('unbought', 'bought');
        } 

        if (targetStatsItem && boughtList) {
            boughtList.appendChild(targetStatsItem);
            targetStatsItem.classList.add('label-bought');
            const amountSpan = targetStatsItem.querySelector('.amount');
            if (amountSpan) amountSpan.classList.add('label-bought');
            
            // оновлення цифри в статистиці якщо вона змінилася
            const currentCount = item.querySelector('.count');
            if (currentCount && amountSpan) amountSpan.textContent = currentCount.textContent;
        }

       
        return;
    }

    // не куплено -> куплено
    if (event.target.closest('.btn-unbought')) {
        const buttonUnBought = item.querySelector('.btn-unbought');
        if (buttonUnBought) {
            buttonUnBought.classList.replace('btn-unbought', 'btn-bought');
            buttonUnBought.setAttribute('data-tooltip', 'Позначити як куплено');
            buttonUnBought.textContent = 'Куплено';
        }

        const labelBought = item.querySelector('.product-name');
        if (labelBought) labelBought.classList.remove('label-bought');

        let counterDiv = item.querySelector('.counter-div');
        const countSpan = item.querySelector('.count');
        
        if (!counterDiv && countSpan) {
            counterDiv = document.createElement('div');
            counterDiv.className = 'counter-div';
            if (buttonUnBought && buttonUnBought.parentElement) {
                item.insertBefore(counterDiv, buttonUnBought);
            } else {
                item.appendChild(counterDiv);
            }
            counterDiv.appendChild(countSpan);
        }

        if (!item.querySelector('.button-decrease')) {
            const buttonDecrease = document.createElement('button');    
            buttonDecrease.className = 'button-decrease';
            buttonDecrease.setAttribute('data-tooltip', 'Зменшити кількість');
            buttonDecrease.textContent = '-';
            if (countSpan.textContent === '1') {
                buttonDecrease.disabled = true;
            }
            counterDiv.insertBefore(buttonDecrease, countSpan);
        }

        if (!item.querySelector('.button-increase')) {
            const buttonIncrease = document.createElement('button');
            buttonIncrease.className = 'button-increase';
            buttonIncrease.setAttribute('data-tooltip', 'Збільшити кількість');
            buttonIncrease.textContent = '+';
            counterDiv.appendChild(buttonIncrease);
        }

        let switchDiv = item.querySelector('.switch-div');
        if (!switchDiv) {
            switchDiv = document.createElement('div');
            switchDiv.className = 'switch-div';
            item.appendChild(switchDiv);
            if (buttonUnBought) switchDiv.appendChild(buttonUnBought);
        }

        if (!item.querySelector('.btn-cancel')) {
            const buttonCancel = document.createElement('button');
            buttonCancel.className = 'btn-cancel';
            buttonCancel.setAttribute('data-tooltip', 'Видалити товар');
            buttonCancel.textContent = '×';
            switchDiv.appendChild(buttonCancel);
        }
        if (item.classList.contains('bought')) item.classList.replace('bought', 'unbought');

        if (targetStatsItem && remainList) {
            remainList.appendChild(targetStatsItem);
            targetStatsItem.classList.remove('label-bought');
            const amountSpan = targetStatsItem.querySelector('.amount');
            if (amountSpan) amountSpan.classList.remove('label-bought');

            if (countSpan && amountSpan) amountSpan.textContent = countSpan.textContent;
        }
        return;
    }
});
// редагування назви товару
backetContainer.addEventListener('click', function(event){
    const item = event.target.closest('.item-of-bucket');
    if (!item) return; 
    const productName = item.querySelector('.product-name');
    if (event.target === productName) {
        const currentName = productName.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentName;
        input.className = 'product-by-input';
        productName.replaceWith(input);
        input.focus(); // цим ми одразу ставимо курсор в інпут
        // коли інпут втрачає фокус замінюємо його на спан з новою назвою
        input.addEventListener('blur', function() {
            const newName = input.value.trim() || currentName;
            const newLabel = document.createElement('span');
            newLabel.className = 'product-name';
            newLabel.textContent = newName;
            input.replaceWith(newLabel);
        });
        input.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                input.blur();
            }
        });
    }
});