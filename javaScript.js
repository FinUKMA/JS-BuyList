const nameInput=document.getElementById("product-input");
const productItem=document.getElementById("product-item");
const formElem=document.getElementById("add-form");
const productLeft=document.getElementById("product-left");
const productBought=document.getElementById("product-bought");
let savedData = localStorage.getItem("box");

let products = savedData ? JSON.parse(savedData):[
    {id: 1, name:"Помідори", isBought:true,  amount:2, isEdit: false},
    {id: 2, name: "Печиво", isBought:false,  amount:2, isEdit: false},
    {id: 3, name: "Сир", isBought:false,  amount:1, isEdit: false}
];

formElem.addEventListener("submit",function(event){
    event.preventDefault();
    const nameProduct=nameInput.value.trim();
    if(nameProduct===""){
        return;
    }
    const addProduct={id: Date.now(), name: nameProduct, isBought:false, amount: 1, isEdit:false};
    products.push(addProduct);
    nameInput.value="";
    nameInput.focus();
    drawListProducts();
});
function drawListProducts(){
    productItem.innerHTML="";
    productLeft.innerHTML="";
    productBought.innerHTML="";
    products.forEach(product => {
        let productElem=document.createElement("div");
        productElem.className="product-item";
        productElem.dataset.id=product.id;
        productElem.innerHTML = `
            ${product.isEdit && !product.isBought? `<input type="text" class="input-edit" value="${product.name}"/>`:`<span class="${product.isBought? 'product-name-not-bought': 'product-name'}">${product.name}</span>`
    }

            <div class="amountContr">
                <button data-tooltip="Зменшити" class="${product.isBought ? 'hidden' : ''}" ${product.amount===1 ? 'disabled' : ''}>-</button>
                <span class="amountsqr">${product.amount}</span>
                <button data-tooltip="Збільшити" class="${product.isBought ? 'hidden' : ''}">+</button>
            </div>
    
            <div class="product-status">
                <button data-tooltip="${product.isBought ? 'Цей товар вже куплено' : 'Цей товар не купили'}">${product.isBought ? 'Куплено' : 'Не куплено'}</button>
                <button data-tooltip="Видалити" class="${product.isBought ? 'hidden' : ''}">x</button>
            </div>
        `;
        productItem.appendChild(productElem);
        let stateItem=document.createElement("div");
        stateItem.className="product";
        stateItem.innerHTML=`
        <span class="${product.isBought ? 'product-name-not-bought-block2' : 'product-name-block2'}">${product.name}</span>
        <span class="amount">${product.amount}</span>
        `;
        if(product.isBought){
            productBought.appendChild(stateItem);
        }
        else{
            productLeft.appendChild(stateItem);
        }

    });
    localStorage.setItem("box", JSON.stringify(products));

}
productItem.addEventListener("click", function(event) {
    if(event.target.tagName!=="BUTTON"&&!event.target.classList.contains("product-name")){return}
    const row=event.target.closest(".product-item");
    const prodId=Number(row.dataset.id);
    const productCur=products.find(product=>product.id===prodId);
    if(event.target.classList.contains("product-name")){
        productCur.isEdit=true;
        drawListProducts();
        const freshRow = productItem.querySelector(`[data-id="${prodId}"]`);
        freshRow.querySelector(".input-edit").focus();
        return;
    }
    if(event.target.textContent==="+"){
       productCur.amount++;
    }
    if (event.target.textContent==="-") {
        if(productCur.amount>1){
          productCur.amount--;
        }
    }
    if (event.target.textContent==="x"){
        products=products.filter(product=>product.id!=prodId);
    }
    if(event.target.textContent==="Не куплено"||event.target.textContent==="Куплено"){
        productCur.isBought=!productCur.isBought;
    }
    drawListProducts();
});
productItem.addEventListener("focusout", function(event){
    if(event.target.classList.contains("input-edit")){
        const row=event.target.closest(".product-item");
        const prodId=Number(row.dataset.id);
        const productCur=products.find(product=>product.id===prodId);
        const newVal=event.target.value.trim();
        if(newVal!=""){
            productCur.name=newVal;
        }
        productCur.isEdit=false;
        drawListProducts();
    }
})
drawListProducts(); 