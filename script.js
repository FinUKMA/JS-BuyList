// Отримуємо основні елементи
const input = document.getElementById("product-input");
const addBtn = document.getElementById("add-button");
const productList = document.getElementById("product-list");
const notBoughtList = document.getElementById("not-bought-list");
const boughtList = document.getElementById("bought-list");

let products = [
  { name: "Помідори", amount: 2, bought: true },
  { name: "Печиво", amount: 2, bought: false },
  { name: "Сир", amount: 1, bought: false },
];

// ліва колонка -- список товарів
function renderProductList() {
  productList.innerHTML = "";

  products.forEach((product, index) => {
    const div = document.createElement("div");
    div.className = "flex-container";

    // назва--товару(і редагування)
    if (product.editing) {
      const inputEdit = document.createElement("input");
      inputEdit.type = "text";
      inputEdit.value = product.name;
      inputEdit.addEventListener("blur", () => {
        product.name = inputEdit.value.trim() || product.name;
        product.editing = false;
        renderAll();
      });
      div.appendChild(inputEdit);
    } else {
      const spanName = document.createElement("span");
      spanName.className = "product-name" + (product.bought ? " crossed" : "");
      spanName.textContent = product.name;
      spanName.addEventListener("click", () => {
        if (product.bought) return;
        product.editing = true;
        renderAll();
      });
      div.appendChild(spanName);
    }

    // відняти--к-сть--додати
    const controls = document.createElement("span");
    controls.className = "first-inside-row";

    // --відняти--
    const btnMinus = document.createElement("button");
    btnMinus.textContent = "-";
    btnMinus.className =
      product.amount === 1 ? "one-left circle-button" : "circle-button";
    btnMinus.name = "substract-product";
    btnMinus.dataset.tooltip = "Зменшити к-сть";
    btnMinus.addEventListener("click", () => {
      if (product.amount > 1) {
        product.amount--;
        renderAll();
      }
    });
    if (!product.bought) controls.appendChild(btnMinus);

    // --к-сть--
    const spanAmount = document.createElement("span");
    spanAmount.textContent = product.amount;
    spanAmount.className = "product-amount";
    controls.appendChild(spanAmount);

    // --додати--
    const btnPlus = document.createElement("button");
    btnPlus.textContent = "+";
    btnPlus.className = "circle-button";
    btnPlus.name = "add-one-product";
    btnPlus.dataset.tooltip = "Збільшити к-сть";
    btnPlus.addEventListener("click", () => {
      product.amount++;
      renderAll();
    });
    if (!product.bought) controls.appendChild(btnPlus);

    div.appendChild(controls);

    // куплено--не куплено (видалення)
    const actions = document.createElement("span");
    actions.className = "second-inside-row";

    // куплено--не куплено
    const btnCheck = document.createElement("button");
    btnCheck.className = "check-button";
    btnCheck.name = "check";
    btnCheck.textContent = product.bought ? "Не куплено" : "Куплено";
    btnCheck.dataset.tooltip = product.bought
      ? "Скасувати покупку"
      : "Підтвердити покупку";
    btnCheck.addEventListener("click", () => {
      product.bought = !product.bought;
      renderAll();
    });
    actions.appendChild(btnCheck);

    // --видалення--
    const btnDelete = document.createElement("button");
    btnDelete.className = "delete-button";
    btnDelete.name = "delete-product";
    btnDelete.textContent = "x";
    btnDelete.dataset.tooltip = "Видалити товар";
    btnDelete.addEventListener("click", () => {
      products.splice(index, 1);
      renderAll();
    });
    if (!product.bought) actions.appendChild(btnDelete);

    div.appendChild(actions);

    productList.appendChild(div);
  });
}

// права--колонка
function renderStats() {
  notBoughtList.innerHTML = "";
  boughtList.innerHTML = "";

  //куплені/не куплені--товари
  products.forEach((product) => {
    const span = document.createElement("span");
    span.className = "product-item" + (product.bought ? " crossed" : "");
    span.textContent = product.name + " ";

    const amountSpan = document.createElement("span");
    amountSpan.className = "amount" + (product.bought ? " white" : "");
    amountSpan.textContent = product.amount;

    span.appendChild(amountSpan);

    if (product.bought) {
      boughtList.appendChild(span);
    } else {
      notBoughtList.appendChild(span);
    }
  });
}
//-- збереження--товарів--в--sessionStorage
const saved = JSON.parse(sessionStorage.getItem("products"));
const savedInput = sessionStorage.getItem("inputValue");
if (savedInput !== null) {
  input.value = savedInput;
  input.name = "active";
}
if (saved && saved.length > 0) {
  products = saved;
}
// --очистити--все--
function renderAll() {
  renderProductList();
  renderStats();
  sessionStorage.setItem("products", JSON.stringify(products));
}

input.addEventListener("focus", () => {
  input.style.color = "black";
});

input.addEventListener("input", () => {
  localStorage.setItem("inputValue", input.value);
});

// --додати--товар--через--кнопку
addBtn.addEventListener("click", () => {
  input.name = "active";
  const name = input.value.trim();
  if (!name) return alert("Введіть назву товару");

  const existing = products.find(
    (p) => p.name.toLowerCase() === name.toLowerCase()
  );
  if (existing) {
    existing.amount++;
  } else {
    products.push({ name: name, amount: 1, bought: false });
  }
  input.value = "";
  localStorage.removeItem("inputValue");
  renderAll();
  input.focus();
});

// --додати--товар--через--Enter
input.addEventListener("keydown", (e) => {
  if (event.key === "Enter") {
    input.name = "active";
    const name = input.value.trim();
    if (!name) return alert("Введіть назву товару");

    const existing = products.find(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      existing.amount++;
    } else {
      products.push({ name: name, amount: 1, bought: false });
    }
    input.value = "";
    localStorage.removeItem("inputValue");
    renderAll();
    input.focus();
  }
});

// --рендеринг--
renderAll();
