function addProduct(productFromStorage = null) {
  const productName = productFromStorage
    ? productFromStorage.name
    : document.getElementById("product-item").value

  if (productName.length === 0) return

  // prevent uploading duplicated data from the local storage
  const existing = document.getElementById(`summary-${productName}`)
  if (existing) return

  const newProduct = document.createElement("div")
  newProduct.className = "product-item"

  const initialCount = productFromStorage ? productFromStorage.count : 1
  const initialStatus = productFromStorage ? productFromStorage.status : "Не куплено"

  newProduct.innerHTML = `
    <div class="edit-product-form">
      <span class="product-name" onclick="editProductName(event)">
        ${productName}
      </span>
    </div>
  `

  const productAmount = document.createElement("div")
  productAmount.className = "product-amount"
  const enableDecrease = initialCount > 1
  productAmount.appendChild(createDecreaseAmount(enableDecrease))

  const count = document.createElement("span")
  count.className = "count"
  count.innerHTML = initialCount
  productAmount.appendChild(count)

  productAmount.appendChild(createIncreaseAmount())
  newProduct.appendChild(productAmount)

  const productStatus = document.createElement("div")
  productStatus.className = "product-status"
  productStatus.innerHTML = `
                          <button
                            type="button"
                            class="status"
                            onclick="toggleStatus(event)"
                          >
                            ${initialStatus}
                          </button>
  `

  if (initialStatus === "Не куплено") {
    productStatus.appendChild(createDeleteButton())
  }

  newProduct.appendChild(productStatus)

  //clear the input field after adding
  document.getElementById("product-item").value = ""

  document.getElementById("shopping-cart").appendChild(newProduct)
  addInSummary(productName, initialCount, initialStatus)
 
  if (productFromStorage && initialStatus === "Куплено") {
    const statusButton = newProduct.querySelector(".status")
    statusButton.click()
  }

  saveCartToStorage()
}

function deleteProduct(event) {
  const button = event.currentTarget
  const productItem = button.closest(".product-item")
  const productName = productItem.querySelector(".product-name").innerText
  const summaryItem = document.getElementById(`summary-${productName}`)
  summaryItem.remove()
  productItem.remove()

  saveCartToStorage()
}

function toggleStatus(event) {
  const button = event.currentTarget
  const productItem = button.closest(".product-item") // find parent container

  const productAmount = productItem.querySelector(".product-amount")
  const productStatus = productItem.querySelector(".product-status")
  const productName = productItem.querySelector(".product-name")

  const summaryId = `summary-${productName.innerText}`
  const summaryItem = document.getElementById(summaryId)

  const isBought = button.innerHTML === "Куплено"
  if (isBought) {
    button.innerHTML = "Не куплено"
    const increaseAmount = createIncreaseAmount()
    productAmount.append(increaseAmount)
    const decreaseAmount = createDecreaseAmount()
    productAmount.prepend(decreaseAmount)
    const deleteProduct = createDeleteButton()
    productStatus.append(deleteProduct)
    productName.style.textDecorationLine = "initial"

    document.getElementById("remaining").appendChild(summaryItem)
    summaryItem.querySelector(".product-name").style.textDecorationLine = "initial"
  }
  else {
    button.innerHTML = "Куплено"
    const increaseBtn = productAmount.querySelector(".increase-amount")
    const decreaseBtn = productAmount.querySelector(".decrease-amount")
    const deleteBtn = productStatus.querySelector(".delete-item")

    if (increaseBtn) increaseBtn.remove()
    if (decreaseBtn) decreaseBtn.remove()
    if (deleteBtn) deleteBtn.remove()

    productName.style.textDecorationLine = "line-through"
    document.getElementById("bought").appendChild(summaryItem)
    summaryItem.querySelector(".product-name").style.textDecorationLine = "line-through"
  }
  saveCartToStorage()
}

function createIncreaseAmount() {
  const button = document.createElement("button")
  button.className = "increase-amount"
  button.setAttribute("type", "button")
  button.setAttribute("data-tooltip", "Збільшити кількість")
  button.onclick=increaseAmount
  button.innerHTML = `
    <span class="material-symbols-outlined"> add </span>
    `
  return button
}

function createDecreaseAmount(enabled = false) {
  const button = document.createElement("button")
  button.classList.add("decrease-amount")
  if (!enabled) {
    button.classList.add("disabled")
  }
  button.setAttribute("type", "button")
  button.setAttribute("data-tooltip", "Зменшити кількість")
  button.onclick = decreaseAmount
  button.innerHTML = `<span class="material-symbols-outlined"> remove </span>`
  return button
}

function createDeleteButton() {
  const button = document.createElement("button")
  button.className = "delete-item"
  button.setAttribute("type", "button")
  button.setAttribute("data-tooltip", "Видалити товар")
  button.onclick = deleteProduct
  button.innerHTML = `<span class="material-symbols-outlined"> close </span>`
  return button
}

function editProductName(event) {
  const productName = event.currentTarget
  if (productName.style.textDecorationLine === "line-through") return
  const oldName = productName.innerText
  const productNameEditable = document.createElement("input")
  productNameEditable.setAttribute("type", "text")
  productNameEditable.setAttribute("placeholder", "Назва продукту")
  productNameEditable.value = oldName

  // attach old name as a data attribute to access it later in save
  productNameEditable.dataset.oldName = oldName
  productName.replaceWith(productNameEditable)

  productNameEditable.onkeydown = (event) => {
    if (event.key === "Enter") {
      saveProductName(event)
    }
  }

  productNameEditable.addEventListener("blur", saveProductName)
  productNameEditable.focus()
}

function saveProductName(event) {
  const productNameEditable = event.currentTarget
  if (productNameEditable._saved) return
  // prevent function being called twice when triggering both blur and keydown events
  productNameEditable._saved = true

  const newName = productNameEditable.value
  const oldName = productNameEditable.dataset.oldName

  const productName = document.createElement("span")
  productName.className = "product-name"
  productName.onclick = editProductName
  productName.innerText = newName

  productNameEditable.replaceWith(productName)

  const oldId = `summary-${oldName}`
  const summaryItem = document.getElementById(oldId)
  summaryItem.querySelector(".product-name").innerText = newName
  summaryItem.id = `summary-${newName}`

  saveCartToStorage()
}

function increaseAmount(event) {
  const button = event.currentTarget 
  const productAmount = button.closest(".product-amount") // find the parent container
  const count = productAmount.querySelector(".count") 
  const decreaseButton = productAmount.querySelector(".decrease-amount") 

  count.innerText = Number(count.innerText) + 1 

  if (Number(count.innerText) > 1) {
    decreaseButton.classList.remove("disabled") 
  }

  const productName = button.closest(".product-item").querySelector(".product-name").innerText
  const summaryItem = document.getElementById(`summary-${productName}`)
  const summaryCount = summaryItem.querySelector(".count")
  summaryCount.innerText = count.innerText

  saveCartToStorage()
}

function decreaseAmount(event) {
  const button = event.currentTarget 
  const productAmount = button.closest(".product-amount") // find the parent container
  const count = productAmount.querySelector(".count") 

  if (Number(count.innerText) > 1) {
    count.innerText = Number(count.innerText) - 1 
    if (Number(count.innerText) === 1) {
      button.classList.add("disabled") 
    }
  }

  const productName = button.closest(".product-item").querySelector(".product-name").innerText
  const summaryItem = document.getElementById(`summary-${productName}`)
  const summaryCount = summaryItem.querySelector(".count")
  summaryCount.innerText = count.innerText

  saveCartToStorage()
}

function addInSummary(productName, count = 1, status = "Не куплено") {
  const newProduct = document.createElement("li")
  newProduct.id = `summary-${productName}`

  const productTag = document.createElement("div")
  productTag.className = "product-tag"

  const nameSpan = document.createElement("span")
  nameSpan.className = "product-name"
  nameSpan.innerText = productName

  const countSpan = document.createElement("span")
  countSpan.className = "count"
  countSpan.innerText = count

  productTag.appendChild(nameSpan)
  productTag.appendChild(countSpan)
  newProduct.appendChild(productTag)

  const productList = status === "Куплено"
    ? document.getElementById("bought")
    : document.getElementById("remaining")

  if (status === "Куплено") {
    nameSpan.style.textDecorationLine = "line-through"
  }

  productList.appendChild(newProduct)
}

function saveCartToStorage() {
  const cart = []

  document.querySelectorAll(".product-item").forEach(item => {
    const name = item.querySelector(".product-name").innerText
    const count = item.querySelector(".count").innerText
    const status = item.querySelector(".status").innerText
    cart.push({ name, count: Number(count), status })
  })
  window.localStorage.setItem("cart", JSON.stringify(cart))
}

function initializeCart() {
  const cartData = localStorage.getItem("cart")
  if (!cartData) {
    const initialProducts = [
      { name: "Помідори", count: 1, status: "Не куплено" },
      { name: "Сир", count: 2, status: "Не куплено" },
      { name: "Печиво", count: 2, status: "Не куплено" }
    ]
    initialProducts.forEach(product => addProduct(product))
    return
  }
  const cart = JSON.parse(cartData)
  cart.forEach(product => addProduct(product))
}

window.onload = initializeCart