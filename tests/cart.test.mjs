import test from 'node:test';
import assert from 'node:assert/strict';
import { addItem, changeQuantity, removeItem, getTotal } from '../cart.mjs';

const latte = { id: 'latte', name: 'Latte', price: 240 };
const options = { size: 'Large', sizePrice: 70, extras: [{ name: 'Oat milk', price: 50 }] };

test('size and extras affect price, and identical items are combined', () => {
  let cart = addItem([], latte, options);
  cart = addItem(cart, latte, options);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.equal(getTotal(cart), 720);
});

test('different options produce separate items', () => {
  let cart = addItem([], latte, options);
  cart = addItem(cart, latte, { size: 'Regular', sizePrice: 0, extras: [] });
  assert.equal(cart.length, 2);
  assert.equal(getTotal(cart), 600);
});

test('quantity affects total and removal clears items', () => {
  let cart = addItem([], latte, options);
  cart = changeQuantity(cart, cart[0].key, 2);
  assert.equal(getTotal(cart), 1080);
  cart = changeQuantity(cart, cart[0].key, -3);
  assert.equal(cart.length, 0);
  cart = addItem(cart, latte, options);
  assert.deepEqual(removeItem(cart, cart[0].key), []);
});

test('item descriptions distinguish sizes, extras and desserts', async () => {
  const { describeItem } = await import('../cart.mjs');
  const large = addItem([], latte, options)[0];
  const regular = addItem([], latte, { size: 'Regular', sizePrice: 0, extras: [] })[0];
  const dessert = addItem([], { id: 'cake', name: 'Cheesecake', price: 280 }, { size: '', sizePrice: 0, extras: [] })[0];
  assert.equal(describeItem(large), 'Latte, Large, Oat milk');
  assert.equal(describeItem(regular), 'Latte, Regular');
  assert.equal(describeItem(dessert), 'Cheesecake');
});

test('change message includes item variant, quantity and total', async () => {
  const { cartChangeMessage } = await import('../cart.mjs');
  const item = addItem([], latte, options)[0];
  assert.equal(cartChangeMessage(item, 2, 720), 'Latte, Large, Oat milk. Quantity: 2. Total: 720 ₽.');
  assert.equal(cartChangeMessage(item, 0, 0), 'Item Latte, Large, Oat milk removed from the order. Total: 0 ₽.');
});
