let products = [];

const productList = document.getElementById("product-list");
const addProductForm = document.forms[0];
addProductForm.addEventListener("submit", ev => {
    let search = addProductForm.product;
    ev.preventDefault();
    if (search.value == null || search.value == "")
        return;
    addProduct(search.value);
    search.value = "";
    updateProductList();
});

const left = document.getElementById("left");
const bought = document.getElementById("bought");

function updateProductList() {
    productList.querySelectorAll(".entry").forEach(entry => {
        entry.remove();
    });
    left.querySelectorAll(".product-item").forEach(entry => {
        entry.remove();
    });
    bought.querySelectorAll(".product-item").forEach(entry => {
        entry.remove();
    });
    products.forEach((prod) => {
        {
            const entry = document.createElement("li");
            entry.className = "entry";
            {
                const name = document.createElement("span");
                name.className = "name";
                name.setAttribute("contentEditable", "plaintext-only");
                name.addEventListener("focusout", ev => {
                    productList.focus();
                    prod.name = name.textContent;
                    updateProductList();
                });
                if (prod.bought) {
                    const s = document.createElement("s");
                    s.appendChild(document.createTextNode(prod.name));
                    name.appendChild(s);
                } else name.appendChild(document.createTextNode(prod.name));
                entry.appendChild(name);
            }
            {
                const count = document.createElement("span");
                count.className = "count";
                if (!prod.bought) {
                    const btn = document.createElement("button");
                    btn.name = "subtract";
                    btn.setAttribute("data-tooltip", "Відняти");
                    btn.appendChild(document.createTextNode("-"));
                    if (prod.count == 1) btn.disabled = true;
                    else btn.addEventListener("click", subtractedFromProduct.bind(this, prod));
                    count.appendChild(btn);
                }
                const value = document.createElement("span");
                value.className = "value";
                value.appendChild(document.createTextNode(prod.count));
                count.appendChild(value);
                if (!prod.bought) {
                    const btn = document.createElement("button");
                    btn.name = "add";
                    btn.setAttribute("data-tooltip", "Додати");
                    btn.appendChild(document.createTextNode("+"));
                    btn.addEventListener("click", addedToProduct.bind(this, prod));
                    count.appendChild(btn);
                }
                entry.appendChild(count);
            }
            {
                const status = document.createElement("span");
                status.className = "status";
                const statusBtn = document.createElement("button");
                statusBtn.name = "status";
                if (prod.bought) {
                    statusBtn.appendChild(document.createTextNode("Зробити не купленим"));
                    statusBtn.setAttribute("data-tooltip", "Зробити не купленим");
                    statusBtn.addEventListener("click", unbuy.bind(this, prod));
                } else {
                    statusBtn.appendChild(document.createTextNode("Купити"));
                    statusBtn.setAttribute("data-tooltip", "Купити");
                    statusBtn.addEventListener("click", buy.bind(this, prod));
                }
                status.appendChild(statusBtn);
                if (!prod.bought) {
                    const removeBtn = document.createElement("button");
                    removeBtn.name = "remove";
                    removeBtn.setAttribute("data-tooltip", "Видалити");
                    removeBtn.appendChild(document.createTextNode("x"));
                    removeBtn.addEventListener("click", remove.bind(this, prod));
                    status.appendChild(removeBtn);
                }
                entry.appendChild(status);
            }
            productList.appendChild(entry);
        }
        {
            const entry = document.createElement("span");
            entry.className = "product-item";
            if (prod.bought) {
                const s = document.createElement("s");
                s.appendChild(document.createTextNode(prod.name));
                entry.appendChild(s);
            } else entry.appendChild(document.createTextNode(prod.name));
            const count = document.createElement("span");
            count.className = "count";
            if (prod.bought) {
                const s = document.createElement("s");
                s.appendChild(document.createTextNode(prod.count));
                count.appendChild(s);
            } else count.appendChild(document.createTextNode(prod.count));
            entry.appendChild(count);
            if (prod.bought)
                bought.appendChild(entry);
            else
                left.appendChild(entry);
        }
    });
}

function buy(prod) {
    prod.bought = true;
    save();
    updateProductList();
}

function unbuy(prod) {
    prod.bought = false;
    save();
    updateProductList();
}

function remove(prod) {
    const idx = products.indexOf(prod);
    if (idx != -1)
        products.splice(idx, 1);
    save();
    updateProductList();
}

function addedToProduct(prod) {
    ++prod.count;
    save();
    updateProductList();
}

function subtractedFromProduct(prod) {
    --prod.count;
    save();
    updateProductList();
}

function addProduct(name) {
    for (let i = 0; i < products.length; ++i) {
        const prod = products[i];
        if (prod.name == name) {
            if (!prod.bought)
                ++prod.count;
            return;
        }
    }
    products.push({ name: name, count: 1, bought: false });
    save();
    updateProductList();
}

function productNameClicked(ev) {
    span.outerHTML = span.innerHTML;
}

function load() {
    const str = localStorage.getItem("products");
    if (str == null)
        products = [
            { name: "Помідори", count: 2, bought: false, },
            { name: "Печиво", count: 1, bought: false, },
            { name: "Сир", count: 7, bought: true, },
        ];
    else
        products = JSON.parse(str);
}

function save() {
    localStorage.setItem("products", JSON.stringify(products));
}

load();
updateProductList();
save();