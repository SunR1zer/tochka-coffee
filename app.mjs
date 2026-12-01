import { addItem, changeQuantity, removeItem, getTotal, describeItem, cartChangeMessage } from './cart.mjs';

const products = [
  { id:'espresso', category:'coffee', name:'Эспрессо', description:'Насыщенный и собранный. Маленькая чашка, большой характер.', price:170, visual:'espresso', label:'КОФЕ', recipe:'эспрессо' },
  { id:'cappuccino', category:'coffee', name:'Капучино', description:'Эспрессо и нежная молочная пена. Классика на каждый день.', price:230, visual:'cappuccino', label:'КОФЕ', recipe:'эспрессо · молоко · молочная пена' },
  { id:'latte', category:'coffee', name:'Латте', description:'Мягкий кофе с молоком для долгой и приятной паузы.', price:240, visual:'latte', label:'КОФЕ', recipe:'эспрессо · молоко · немного пены' },
  { id:'raf', category:'coffee', name:'Ванильный раф', description:'Сливочный кофе с тонкой ванильной нотой.', price:290, visual:'raf', label:'КОФЕ', recipe:'эспрессо · сливки · ваниль' },
  { id:'matcha', category:'drinks', name:'Матча латте', description:'Зелёная матча и молоко: нежно, ярко, без кофе.', price:280, visual:'matcha', label:'БЕЗ КОФЕ', recipe:'матча · молоко' },
  { id:'cocoa', category:'drinks', name:'Какао', description:'Шоколадное, согревающее и совсем не торопится.', price:240, visual:'cocoa', label:'БЕЗ КОФЕ', recipe:'какао · молоко' },
  { id:'cheesecake', category:'dessert', name:'Чизкейк', description:'Нежный сливочный десерт на песочной основе.', price:280, visual:'cake', label:'ДЕСЕРТ' },
  { id:'cookie', category:'dessert', name:'Печенье с шоколадом', description:'Большое печенье с кусочками тёмного шоколада.', price:160, visual:'cookie', label:'ДЕСЕРТ' }
];
const extras = { oat: { name:'Овсяное молоко', price:50 }, syrup: { name:'Ванильный сироп', price:40 } };
const money = amount => `${amount} ₽`;
const $ = selector => document.querySelector(selector);
let cart = [];
let selectedProduct;
const productDialog = $('#product-dialog');
const cartDialog = $('#cart-dialog');
const confirmationDialog = $('#confirmation-dialog');

// Рисунки показывают состав схематично, а не точные пропорции рецепта.
const drinkColors = {
  espresso: ['#5f342e', '#b8764e', '#d6a477'],
  cappuccino: ['#72443a', '#cf9f7c', '#fff1d8'],
  latte: ['#73483e', '#e4c19e', '#f9ead4'],
  raf: ['#b98668', '#dcb797', '#f4dfc4'],
  matcha: ['#73915c', '#adbf91', '#eff0d7'],
  cocoa: ['#875448', '#a7715c', '#efd6bd']
};
function drinkIllustration(product) {
  const [bottom, middle, top] = drinkColors[product.id];
  const small = product.id === 'espresso';
  const body = small ? 'M75 82 H165 L156 138 Q153 150 141 151 H99 Q87 150 84 138 Z' : 'M76 45 H164 L155 148 Q153 158 141 159 H99 Q87 158 85 148 Z';
  const bounds = small ? { y: 88, height: 62 } : { y: 51, height: 108 };
  const lower = small ? 113 : product.id === 'latte' ? 129 : product.id === 'matcha' ? 113 : 119;
  const upper = small ? 96 : product.id === 'latte' ? 68 : product.id === 'cappuccino' ? 78 : 72;
  return `<svg class="drink-illustration" viewBox="0 0 240 180" aria-hidden="true"><defs><clipPath id="cup-${product.id}"><path d="${body}"/></clipPath><linearGradient id="glass-${product.id}" x1="0" x2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".28" stop-color="#fff" stop-opacity=".08"/><stop offset=".75" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#684435" stop-opacity=".13"/></linearGradient></defs><ellipse cx="120" cy="164" rx="69" ry="9" fill="#6f4a43" opacity=".14"/><path d="M163 ${small ? 97 : 72} C201 ${small ? 89 : 67}, 202 ${small ? 132 : 123}, 159 ${small ? 129 : 117}" fill="none" stroke="#f7e8d7" stroke-width="9"/><path d="${body}" fill="#f8eee2"/><g clip-path="url(#cup-${product.id})"><rect x="75" y="${bounds.y}" width="90" height="${bounds.height}" fill="${bottom}"/><rect x="75" y="${upper}" width="90" height="${lower-upper}" fill="${middle}"/><rect x="75" y="${bounds.y}" width="90" height="${Math.max(0,upper-bounds.y)}" fill="${top}"/><rect x="75" y="${bounds.y}" width="90" height="${bounds.height}" fill="url(#glass-${product.id})"/></g><path d="${body}" fill="none" stroke="#fff6e9" stroke-width="4"/><path d="M86 ${small ? 92 : 57} L92 ${small ? 133 : 140}" stroke="#fff" stroke-opacity=".52" stroke-width="4" stroke-linecap="round"/><ellipse cx="120" cy="${small ? 82 : 45}" rx="44" ry="8" fill="${top}" stroke="#fff6e9" stroke-width="4"/></svg>`;
}
// Условные рисунки десертов выполнены в той же палитре и масштабе, что и напитки.
function dessertIllustration(product) {
  const dessert = product.id === 'cheesecake'
    ? `<g stroke-linejoin="round">
        <!-- A slice of a round cake: a curved outer edge and two cut faces. -->
        <path d="M63 100 Q68 72 92 62 L175 105 L175 132 L89 145 Q65 139 63 126 Z" fill="#be8c67"/>
        <path d="M63 95 Q68 67 92 57 L175 100 L175 122 L89 136 Q65 130 63 121 Z" fill="#f0d8b6" stroke="#f9e9d2" stroke-width="2"/>
        <path d="M89 115 L175 100 L175 122 L89 136 Z" fill="#f8e7ca"/>
        <path d="M63 95 Q68 67 92 57 L175 100 L89 115 Q68 111 63 95 Z" fill="#fff3dc" stroke="#fff9ee" stroke-width="3"/>
        <path d="M65 121 Q75 131 89 133 L175 120" fill="none" stroke="#e7c39d" stroke-width="3"/>
        <path d="M73 91 Q75 76 91 66" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>
      </g>`
    : `<g stroke-linejoin="round">
        <!-- A thin, round cookie seen at an angle, with chocolate pieces. -->
        <path d="M62 104 C58 87 83 73 111 72 C140 67 169 76 178 92 Q181 99 178 108 L176 120 C170 136 146 144 118 145 C90 145 66 135 63 120 Z" fill="#b67950"/>
        <path d="M62 104 C58 87 83 73 111 72 C140 67 169 76 178 92 C184 108 164 126 134 130 C100 135 68 124 62 110 Z" fill="#e3b37d" stroke="#f7dcba" stroke-width="3"/>
        <path d="M71 102 Q76 86 103 82" fill="none" stroke="#f6d6ab" stroke-width="4" stroke-linecap="round"/>
        <path d="M89 99 l8 -5 8 3 -2 7 -9 2z M119 86 l8 -4 7 3 -2 7 -9 2z M147 99 l7 -3 7 4 -2 6 -8 1z M108 113 l7 -4 7 3 -1 6 -8 2z M139 116 l6 -3 6 3 -2 5 -7 1z" fill="#75483d"/>
        <path d="M90 99 l7 -3 M120 87 l7 -3 M148 100 l6 -2" fill="none" stroke="#a36c54" stroke-width="2" stroke-linecap="round"/>
        <path d="M77 111 l6 2 M110 95 l5 2 M135 102 l4 3 M92 118 l5 1 M164 111 l-4 2" fill="none" stroke="#c28c5d" stroke-width="2" stroke-linecap="round"/>
      </g>`;
  return `<svg class="drink-illustration" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="157" rx="71" ry="10" fill="#6f4a43" opacity=".14"/><ellipse cx="120" cy="148" rx="76" ry="17" fill="#e2cbbb"/><ellipse cx="120" cy="143" rx="76" ry="16" fill="#fff1df"/><ellipse cx="120" cy="143" rx="61" ry="11" fill="#f3e0ce"/>${dessert}</svg>`;
}
function renderMenu(category = 'all') {
  $('#menu-grid').innerHTML = products.filter(p => category === 'all' || p.category === category).map(p => `<article class="menu-card"><div class="product-art ${p.visual}" aria-hidden="true">${p.category === 'dessert' ? dessertIllustration(p) : drinkIllustration(p)}<span class="product-type">${p.label}</span></div><div class="card-content"><div class="card-heading"><h3>${p.name}</h3><strong>${money(p.price)}</strong></div><p>${p.description}</p>${p.recipe ? `<div class="recipe"><span>Состав</span> ${p.recipe}</div>` : ''}<button type="button" class="add-button" data-product="${p.id}" aria-label="Выбрать ${p.name}">Выбрать <span aria-hidden="true">+</span></button></div></article>`).join('');
}
function selectedOptions() {
  if (selectedProduct.category === 'dessert') return { size:'', sizePrice:0, extras:[] };
  const large = document.querySelector('input[name="size"]:checked').value === 'large';
  return { size:large ? 'Большой' : 'Обычный', sizePrice:large ? 70 : 0, extras:[...document.querySelectorAll('input[name="extra"]:checked')].map(input => extras[input.value]) };
}
function updateProductPrice() {
  const opts = selectedOptions();
  $('#product-price').textContent = money(selectedProduct.price + opts.sizePrice + opts.extras.reduce((sum, extra) => sum + extra.price, 0));
}
function openProduct(id) {
  selectedProduct = products.find(p => p.id === id);
  $('#product-form').reset();
  $('#product-title').textContent = selectedProduct.name;
  $('#product-description').textContent = selectedProduct.description;
  $('#product-options').hidden = selectedProduct.category === 'dessert';
  updateProductPrice();
  productDialog.showModal();
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $('#cart-count').textContent = count;
  $('#open-cart').setAttribute('aria-label', `Открыть корзину, товаров: ${count}`);
  $('#cart-total').textContent = money(getTotal(cart));
  $('#cart-summary').hidden = !cart.length;
  $('#cart-items').innerHTML = cart.length ? cart.map((item, index) => {
    const description = describeItem(item);
    const details = [item.size, ...item.extras.map(extra => extra.name)].filter(Boolean).join(' · ') || 'Десерт';
    return `<article class="cart-item"><div class="cart-item-top"><div><h3>${item.product.name}</h3><p>${details}</p></div><strong>${money(item.unitPrice * item.quantity)}</strong></div><div class="cart-item-actions"><div class="quantity" aria-label="Количество: ${description}"><button type="button" data-action="minus" data-index="${index}" aria-label="Уменьшить количество: ${description}">−</button><span>${item.quantity}</span><button type="button" data-action="plus" data-index="${index}" aria-label="Увеличить количество: ${description}">+</button></div><button class="remove" type="button" data-action="remove" data-index="${index}" aria-label="Удалить: ${description}">Удалить</button></div></article>`;
  }).join('') : '<div class="empty-cart"><span>☕</span><p>Пока здесь пусто.</p><p>Выберите что-нибудь в меню.</p></div>';
}
$('#menu-grid').addEventListener('click', event => { const button = event.target.closest('[data-product]'); if (button) openProduct(button.dataset.product); });
$('.filters').addEventListener('click', event => { const button = event.target.closest('[data-filter]'); if (!button) return; document.querySelectorAll('.filter').forEach(filter => { const active = filter === button; filter.classList.toggle('active', active); filter.setAttribute('aria-pressed', String(active)); }); renderMenu(button.dataset.filter); });
$('#product-form').addEventListener('change', updateProductPrice);
$('#product-form').addEventListener('submit', event => { event.preventDefault(); const previousCart = cart; cart = addItem(cart, selectedProduct, selectedOptions()); const added = cart.find(item => !previousCart.some(old => old.key === item.key)) || cart.find(item => previousCart.find(old => old.key === item.key)?.quantity !== item.quantity); renderCart(); productDialog.close(); cartDialog.showModal(); $('#cart-status').textContent = cartChangeMessage(added, added.quantity, getTotal(cart)); });
for (const selector of ['#open-cart', '#open-cart-bottom']) $(selector).addEventListener('click', () => { $('#cart-status').textContent = ''; renderCart(); cartDialog.showModal(); });
$('#cart-items').addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const item = cart[index];
  if (!item) return;
  cart = button.dataset.action === 'remove' ? removeItem(cart, item.key) : changeQuantity(cart, item.key, button.dataset.action === 'plus' ? 1 : -1);
  const updated = cart.find(entry => entry.key === item.key);
  renderCart();
  $('#cart-status').textContent = cartChangeMessage(item, updated?.quantity ?? 0, getTotal(cart));
  const targetIndex = updated ? cart.indexOf(updated) : Math.min(index, cart.length - 1);
  const action = updated ? button.dataset.action : 'remove';
  const target = document.querySelector(`[data-action="${action}"][data-index="${targetIndex}"]`);
  (target || $('#cart-dialog .close')).focus();
});
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$('#confirm-order').addEventListener('click', () => { if (!cart.length) return; $('#confirmation-total').textContent = money(getTotal(cart)); cartDialog.close(); confirmationDialog.showModal(); });
$('#finish-order').addEventListener('click', () => { cart = []; renderCart(); confirmationDialog.close(); });
renderMenu();
renderCart();
