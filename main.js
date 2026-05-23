let items = [
  { id: 1, name: 'Помідори', qty: 2, bought: false },
  { id: 2, name: 'Печиво', qty: 1, bought: false },
  { id: 3, name: 'Сир', qty: 1, bought: false },
];

let nextId = 4;

const input = document.getElementById('item-input');
const addBtn = document.getElementById('add-btn');
const itemList = document.getElementById('item-list');
const remainingList = document.getElementById('remaining-list');
const boughtList = document.getElementById('bought-list');

function addItem() {
  const name = input.value.trim();
  if (!name) return;
  items.push({ id: nextId++, name, qty: 1, bought: false });
  input.value = '';
  input.focus();
  render();
}

addBtn.addEventListener('click', addItem);
input.addEventListener('keydown', e => {
  if (e.key === 'Enter') addItem();
});

function render() {
  itemList.innerHTML = '';
  remainingList.innerHTML = '';
  boughtList.innerHTML = '';

  items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'item';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'item-name' + (item.bought ? ' bought' : '');
    nameSpan.textContent = item.name;

    if (!item.bought) {
      nameSpan.style.cursor = 'pointer';
      nameSpan.addEventListener('click', () => {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.value = item.name;
        inp.className = 'edit-input';
        li.replaceChild(inp, nameSpan);
        inp.focus();

        inp.addEventListener('blur', () => {
          item.name = inp.value.trim() || item.name;
          render();
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') inp.blur();
        });
      });
    }

    li.appendChild(nameSpan);

    if (!item.bought) {
      const qtyBlock = document.createElement('div');
      qtyBlock.className = 'qty-block';

      const btnMinus = document.createElement('button');
      btnMinus.className = 'btn-circle btn-minus';
      btnMinus.textContent = '−';
      btnMinus.setAttribute('data-tooltip', 'Зменшити');
      btnMinus.disabled = item.qty <= 1;
      btnMinus.addEventListener('click', () => {
        if (item.qty > 1) { item.qty--; render(); }
      });

      const qtySpan = document.createElement('span');
      qtySpan.className = 'qty';
      qtySpan.textContent = item.qty;

      const btnPlus = document.createElement('button');
      btnPlus.className = 'btn-circle btn-plus';
      btnPlus.textContent = '+';
      btnPlus.setAttribute('data-tooltip', 'Збільшити');
      btnPlus.addEventListener('click', () => {
        item.qty++;
        render();
      });

      qtyBlock.append(btnMinus, qtySpan, btnPlus);
      li.appendChild(qtyBlock);
    }

    const btnBuy = document.createElement('button');
    btnBuy.className = 'btn-buy' + (item.bought ? ' is-bought' : '');
    btnBuy.textContent = item.bought ? 'Куплено' : 'Не куплено';
    btnBuy.setAttribute('data-tooltip', item.bought ? 'Зробити не купленим' : 'Відмітити як куплений');
    btnBuy.addEventListener('click', () => {
      item.bought = !item.bought;
      render();
    });
    li.appendChild(btnBuy);

    if (!item.bought) {
      const btnDel = document.createElement('button');
      btnDel.className = 'btn-delete';
      btnDel.textContent = '✕';
      btnDel.setAttribute('data-tooltip', 'Видалити');
      btnDel.addEventListener('click', () => {
        items = items.filter(i => i.id !== item.id);
        render();
      });
      li.appendChild(btnDel);
    }

    itemList.appendChild(li);

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = `${item.name} <span class="tag-count">${item.qty}</span>`;

    if (item.bought) {
      boughtList.appendChild(tag);
    } else {
      remainingList.appendChild(tag);
    }
  });
}

render();