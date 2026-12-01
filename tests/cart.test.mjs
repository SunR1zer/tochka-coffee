import test from 'node:test';
import assert from 'node:assert/strict';
import { addItem, changeQuantity, removeItem, getTotal } from '../cart.mjs';

const latte = { id: 'latte', name: 'Латте', price: 240 };
const options = { size: 'Большой', sizePrice: 70, extras: [{ name: 'Овсяное молоко', price: 50 }] };

test('размер и добавки входят в стоимость, одинаковые позиции объединяются', () => {
  let cart = addItem([], latte, options);
  cart = addItem(cart, latte, options);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.equal(getTotal(cart), 720);
});

test('разные настройки создают отдельные позиции', () => {
  let cart = addItem([], latte, options);
  cart = addItem(cart, latte, { size: 'Обычный', sizePrice: 0, extras: [] });
  assert.equal(cart.length, 2);
  assert.equal(getTotal(cart), 600);
});

test('количество меняет итог, удаление и уменьшение до нуля убирают позицию', () => {
  let cart = addItem([], latte, options);
  cart = changeQuantity(cart, cart[0].key, 2);
  assert.equal(getTotal(cart), 1080);
  cart = changeQuantity(cart, cart[0].key, -3);
  assert.equal(cart.length, 0);
  cart = addItem(cart, latte, options);
  assert.deepEqual(removeItem(cart, cart[0].key), []);
});

test('описание позиции различает размеры, добавки и десерт', async () => {
  const { describeItem } = await import('../cart.mjs');
  const large = addItem([], latte, options)[0];
  const regular = addItem([], latte, { size: 'Обычный', sizePrice: 0, extras: [] })[0];
  const dessert = addItem([], { id: 'cake', name: 'Чизкейк', price: 280 }, { size: '', sizePrice: 0, extras: [] })[0];
  assert.equal(describeItem(large), 'Латте, Большой, Овсяное молоко');
  assert.equal(describeItem(regular), 'Латте, Обычный');
  assert.equal(describeItem(dessert), 'Чизкейк');
});

test('сообщение об изменении включает вариант, количество и итог', async () => {
  const { cartChangeMessage } = await import('../cart.mjs');
  const item = addItem([], latte, options)[0];
  assert.equal(cartChangeMessage(item, 2, 720), 'Латте, Большой, Овсяное молоко. Количество: 2. Итого: 720 ₽.');
  assert.equal(cartChangeMessage(item, 0, 0), 'Позиция Латте, Большой, Овсяное молоко удалена из заказа. Итого: 0 ₽.');
});
