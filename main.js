const form = document.querySelector('.find_item');
const input = document.querySelector('.name_input');
const itemList = document.querySelector('.item_list');
const remainList = document.querySelector('.remain_list');
const boughtList = document.querySelector('.bought_list')
let idCounter = 0;
let items = [];



form.addEventListener("submit", event => {
	event.preventDefault();
	const name_input = input.value.trim();
	if (!name_input) return;

	addItem(name_input);
	input.value = "";
	input.focus();
});

itemList.addEventListener('click', event => {
	const button = event.target.closest('button');
	if (button){
		const li = button.closest('.item_list_part');
		const id = parseInt(li.dataset.id);
		if (button.classList.contains('minus_button')){
			updateCounter(id, -1)
		} else if (button.classList.contains("plus_button")){
			updateCounter(id, 1)	
		}else if (button.classList.contains('cross_button')) {
			removeItem(id);	
		}else if (button.classList.contains('buy_button')) {
			toogleBought(id); 
		}
	}
	if (event.target.classList.contains('item_name')){
		const li = event.target.closest('.item_list_part');
		if (li.classList.contains("bought")) return;
		li.classList.add("is_editing");
		
		const edit_input = li.querySelector('.edit_name_input');
		edit_input.focus();
		return;
	}
})
itemList.addEventListener("focusout", event =>{
	if (event.target.classList.contains("edit_name_input")){
		const newName = event.target.value.trim();
		const li = event.target.closest(".item_list_part");
		const id = parseInt(li.dataset.id);
		if (newName){
			const item = items.find(i => i.id == id)
			if (item){
				item.name = newName
			}
		}
		render();
	}

})
itemList.addEventListener('keydown', event => {
	if (event.target.classList.contains("edit_name_input")){
		if (event.key == "Enter"){
			event.target.blur();
		}
		if (event.key == "Escape"){
			event.target.value = "";
			event.target.blur();
		}
	}
})

function addItem(name){
	items.push({
		id: idCounter++,
		name: name,
		count: 1,
		isBought: false
    });
    render();

}

function removeItem(id){
	items = items.filter(i => i.id !== id);
	render();
}

function toogleBought(id){
	const item = items.find(i => i.id == id);
	if (!item) return;
	item.isBought = !item.isBought;
	render();

}

function updateCounter(id, delta){
	const item = items.find(i => i.id == id);
	if (!item) return;

	item.count = Math.max(1, item.count + delta);
	render();

}

function render(){
	itemList.innerHTML = '';
	remainList.innerHTML = '';
	boughtList.innerHTML = '';

	const itemFragment = document.createDocumentFragment();
	const remainFragment = document.createDocumentFragment();
	const boughtFragment = document.createDocumentFragment();
	items.forEach(item => {
		const li = document.createElement('li');
		li.className = `item_list_part ${item.isBought ? 'bought' : ''}`;
		li.dataset.id = item.id
		li.innerHTML = `
		<span class="item_name">${item.name}</span>
		<input class="edit_name_input" type="text" value="${item.name}">
		<div class="count_control">
		<button type="button" data-tooltip="Зменшити на 1" class="minus_button" ${item.count === 1 ? 'disabled' : ''}>-</button>
		<span class="text_in_box">${item.count}</span>
		<button type="button" data-tooltip="Збільшити на 1" class="plus_button">+</button>
		</div>
		<div class="buy_control">
		<button class="buy_button" data-tooltip="${item.isBought ? "Відмінити покупку" : "Позначити як куплений"}">${item.isBought ? "Відмінити" : "Куплено"}</button>
		<button class="cross_button" data-tooltip="Видалити товар">✖</button>
		</div>
		`;
		itemFragment.appendChild(li);
		const statLi = document.createElement('li')
		statLi.dataset.id = item.id;
		statLi.innerHTML = `
			<div class="stat_item_div">
			  <span class="remain_div">${item.name}</span>
			  <span class="remain_count">${item.count}</span>
			</div>
		`
		if (item.isBought){
			statLi.classList.add("bought_item");
			boughtFragment.appendChild(statLi);
		}else{
			statLi.classList.add("remain_item");
			remainFragment.appendChild(statLi);
		}

	});
	localStorage.setItem('itemList', JSON.stringify(items));
	localStorage.setItem('currentId', idCounter);
	itemList.appendChild(itemFragment);
	remainList.appendChild(remainFragment);
	boughtList.appendChild(boughtFragment);
}



const savedItem = localStorage.getItem('itemList');
const savedId = localStorage.getItem('currentId');
if (savedItem){
	items = JSON.parse(savedItem);
	if (savedId){
		idCounter = parseInt(savedId);
	}
	else{
		idCounter = 0;
		/*якщо список пустий*/
	}
	render();
}


else{	
	/*
	 * Стартові значення
	 */
	addItem('Помідори');
	addItem("Печиво");
	addItem("Сир");
}
