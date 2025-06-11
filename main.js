document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  const input = form.querySelector('input[type="text"]');
  const itemsContainer = document.querySelector('.left');
  const itemsList = document.createElement('div');
  itemsList.id = 'items-list';
  itemsContainer.appendChild(itemsList);

  const rightPanel = document.querySelector('.right');
  let leftStats = rightPanel.querySelector('.left-stats');
  let boughtStats = rightPanel.querySelector('.bought-stats');

  if (!leftStats) {
    const h3Left = document.createElement('h3');
    h3Left.textContent = 'Залишилося';
    rightPanel.appendChild(h3Left);
    leftStats = document.createElement('div');
    leftStats.className = 'left-stats';
    rightPanel.appendChild(leftStats);
  }

  if (!boughtStats) {
    const h3Bought = document.createElement('h3');
    h3Bought.textContent = 'Куплено';
    rightPanel.appendChild(h3Bought);
    boughtStats = document.createElement('div');
    boughtStats.className = 'bought-stats';
    rightPanel.appendChild(boughtStats);
  }

  function loadItemsFromDOM() {
    const items = [];
    const itemElements = document.querySelectorAll('.left .item');
    itemElements.forEach(itemEl => {
      const nameEl = itemEl.querySelector('.item-name, input.item-input');
      const quantityEl = itemEl.querySelector('.quantity');
      const statusBtn = itemEl.querySelector('.status-btn');

      const name = nameEl ? (nameEl.value || nameEl.textContent).trim() : '';
      const quantity = quantityEl ? parseInt(quantityEl.textContent) || 1 : 1;
      const bought = statusBtn ? statusBtn.textContent.toLowerCase().includes('куплено') : false;

      if (name) {
        items.push({ name, quantity, bought });
      }
    });
    return items;
  }

  let items = JSON.parse(localStorage.getItem('buylist'));
  if (!items || !items.length) {
    items = loadItemsFromDOM();
    if (!items.length) {
      items = [
        { name: 'Помідори', quantity: 2, bought: true },
        { name: 'Печиво', quantity: 2, bought: false },
        { name: 'Сир', quantity: 1, bought: false },
      ];
    }
  }

  function save() {
    localStorage.setItem('buylist', JSON.stringify(items));
  }

  function createNameElement(item, index) {
    const nameDiv = document.createElement('div');
    nameDiv.className = 'item-name' + (item.bought ? ' bought' : '');
    nameDiv.textContent = item.name;
    if (!item.bought) {
      nameDiv.style.cursor = 'pointer';
      nameDiv.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = item.name;
        input.className = 'item-input';
        nameDiv.replaceWith(input);
        input.focus();

        function saveName() {
          const newName = input.value.trim();
          if (newName) {
            item.name = newName;
          }
          save();
          render();
          updateStats();
        }

        input.addEventListener('blur', saveName);
        input.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            input.blur();
          }
        });
      });
    }
    return nameDiv;
  }

  function render() {
    itemsList.innerHTML = '';
    items.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'item';

      const nameElem = createNameElement(item, index);
      itemDiv.appendChild(nameElem);

      const controls = document.createElement('div');
      controls.className = 'controls';

      if (!item.bought) {
        const minusBtn = document.createElement('button');
        minusBtn.className = 'minus';
        minusBtn.setAttribute('data-tooltip', 'Зменшити кількість');
        minusBtn.textContent = '−';
        minusBtn.disabled = item.quantity <= 1;
        minusBtn.addEventListener('click', () => {
          if (item.quantity > 1) {
            item.quantity--;
            save();
            qtySpan.textContent = item.quantity;
           // render();
            updateStats();
          }
        });
        controls.appendChild(minusBtn);
      }

      const qtySpan = document.createElement('span');
      qtySpan.className = 'quantity';
      qtySpan.textContent = item.quantity;
      controls.appendChild(qtySpan);

      if (!item.bought) {
        const plusBtn = document.createElement('button');
        plusBtn.className = 'plus';
        plusBtn.setAttribute('data-tooltip', 'Збільшити кількість');
        plusBtn.textContent = '+';
        plusBtn.addEventListener('click', () => {
          item.quantity++;
          save();
        qtySpan.textContent = item.quantity;
         // render();
          updateStats();
        });
        controls.appendChild(plusBtn);
      }
      itemDiv.appendChild(controls);

      const btnsDiv = document.createElement('div');
      btnsDiv.className = 'delete-buttons';

      const statusBtn = document.createElement('button');
      statusBtn.className = 'status-btn';
      statusBtn.setAttribute('data-tooltip', 'Змінити статус');
      statusBtn.textContent = item.bought ? 'Не куплено' : 'Куплено';
      statusBtn.addEventListener('click', () => {
        item.bought = !item.bought;
        save();
        render();
        updateStats();
      });
      btnsDiv.appendChild(statusBtn);

      if (!item.bought) {
        const delBtn = document.createElement('button');
        delBtn.className = 'delete';
        delBtn.setAttribute('data-tooltip', 'Видалити');
        delBtn.textContent = '✖';
        delBtn.addEventListener('click', () => {
          items.splice(index, 1);
          save();
          render();
          updateStats();
        });
        btnsDiv.appendChild(delBtn);
      }

      itemDiv.appendChild(btnsDiv);
      itemsList.appendChild(itemDiv);
    });
    updateStats();
  }

  function updateStats() {
    leftStats.innerHTML = '';
    boughtStats.innerHTML = '';
    items.forEach(item => {
      const tag = document.createElement('div');
      tag.className = 'tag';
      tag.innerHTML = `<span${item.bought ? ' class="bought"' : ''}>${item.name}</span> <span class="badge">${item.quantity}</span>`;
      if (item.bought) boughtStats.appendChild(tag);
      else leftStats.appendChild(tag);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = input.value.trim();
    if (name) {
      items.push({ name, quantity: 1, bought: false });
      save();
      render();
      updateStats();
      input.value = '';
      input.focus();
    }
  });

  render();
  updateStats();
});