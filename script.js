const form = document.querySelector(".form")
const input = document.querySelector("#input")

const productList = document.querySelector("#products-list")
const remainContainer = document.querySelector("#left-products-container")
const boughtContainer = document.querySelector("#bought-products-container")

const productTemplate = document.querySelector("#product-template")   
const summaryTemplate = document.querySelector("#summary-template")

let products = [
    { id: 1, name: 'Помідори', amount: 2, bought: true },
    { id: 2, name: 'Печиво', amount: 2, bought: false },
    { id: 3, name: 'Сир', amount: 1, bought: false }
];

function render() {
    productList.innerHTML = ''
    remainContainer.innerHTML= ''
    boughtContainer.innerHTML = ''
    
    for(const product of products) {
        const productCopy = productTemplate.content.cloneNode(true) // true бо глибоке копіювання 

        const lineElement = productCopy.querySelector(".product_line")
        lineElement.setAttribute('data-product-id', product.id)

        const name = productCopy.querySelector(".name")
        const amount = productCopy.querySelector(".amount")

        const minusButton = productCopy.querySelector(".js-minus")

        name.textContent = product.name
        amount.textContent = product.amount

        if(product.amount === 1) {
            minusButton.disabled = true
            minusButton.classList.add("disabled")
        }

        if(product.bought === true) {
            const line = productCopy.querySelector(".product_line")
            line.classList.add("bought-line")
            
            const status = productCopy.querySelector(".status")
            status.textContent = "Куплено"

            const plusButton = productCopy.querySelector(".js-plus")
            plusButton.remove()
            minusButton.remove()

            const cancelAddContainer = productCopy.querySelector(".cancel-add-container")
            cancelAddContainer.remove();

            const cancelButton = document.createElement("button")
            cancelButton.className = "return_to_unbought tooltip js-cancel"
            cancelButton.setAttribute("data-tooltips", "Повернути товар")
            cancelButton.type = "button"
            cancelButton.textContent = "cancel"

            const rightCol = productCopy.querySelector(".right_colunm")
            rightCol.appendChild(cancelButton)


        }
        productList.appendChild(productCopy)

        const summaryCopy = summaryTemplate.content.cloneNode(true)
        const itemName = summaryCopy.querySelector(".item_name")
        const leftAmount =  summaryCopy.querySelector(".left_amount")

        itemName.textContent = product.name
        leftAmount.textContent = product.amount

        if(product.bought === true) {
            const box = summaryCopy.querySelector(".product_item")
            box.classList.add("bought")
            boughtContainer.appendChild(summaryCopy) 
        }
        else remainContainer.appendChild(summaryCopy)

        
    }
}

form.addEventListener("submit", function(event) {
    event.preventDefault()
    const name = input.value.trim() //trim() видаляє зайві пробіли при вводі

    if(name==="") return

    const newProduct = {
        id: Date.now(),
        name: name,
        amount: 1,
        bought: false
    }
    products.push(newProduct)
    render()
    input.value = ""
    input.focus() //повертаємо курсор назад в поле ввведення

}
)
render()

productList.addEventListener("click", function(event){
    const target = event.target
    const section = target.closest(".product_line")

    if(!section) return // якщо промахнулися за межами кнопок

    const id = Number(section.getAttribute('data-product-id'))

    let foundProd = null
    for(const product of products) {
        if(product.id === id){
            foundProd = product
            break
        }
    }
    if (target.classList.contains("js-plus")) {
        foundProd.amount += 1
        render()
    }
    
    if (target.classList.contains("js-minus")) {
        if(foundProd.amount > 1) {
            foundProd.amount -= 1
            render()
    }}

    if(target.classList.contains("js-delete")) {
       products = products.filter(p => p.id !== id)
       render()
       return
    }

    if (target.classList.contains("js-buy")) {
        foundProd.bought = true
        render()
    }
    if (target.classList.contains("js-cancel")) {
        foundProd.bought = false
        render()
    }
    if (target.classList.contains("name") && !foundProd.bought) {
        const input = document.createElement("input")
        input.type = "text"
        input.className = "name-input"
        input.value = foundProd.name
        
        target.replaceWith(input) // замінюємо span на input
        input.focus()

        input.addEventListener("blur", function(event) {
            const newName = input.value.trim()
            if(newName !== "") {
                foundProd.name = newName
            }
            render()
        })

        input.addEventListener("keydown", function(event){
            if(event.key === "Enter") {
                input.blur()
            }
        })
        
    }
})