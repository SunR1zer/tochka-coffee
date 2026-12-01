// Чистые функции корзины: они не зависят от страницы и легко проверяются отдельно.
export function addItem(cart, product, options = { size: '', sizePrice: 0, extras: [] }) {
  const extras = [...options.extras].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const key = JSON.stringify([product.id, options.size, extras.map(extra => extra.name)]);
  const existing = cart.find(item => item.key === key);
  if (existing) return cart.map(item => item.key === key ? { ...item, quantity: item.quantity + 1 } : item);
  return [...cart, { key, product, size: options.size, extras, unitPrice: product.price + options.sizePrice + extras.reduce((sum, extra) => sum + extra.price, 0), quantity: 1 }];
}
export function changeQuantity(cart, key, amount) {
  return cart.map(item => item.key === key ? { ...item, quantity: item.quantity + amount } : item).filter(item => item.quantity > 0);
}
export function removeItem(cart, key) { return cart.filter(item => item.key !== key); }
export function getTotal(cart) { return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0); }

// Описание позволяет отличить разные варианты одного напитка в корзине.
export function describeItem(item) {
  return [item.product.name, item.size, ...item.extras.map(extra => extra.name)].filter(Boolean).join(', ');
}
export function cartChangeMessage(item, quantity, total) {
  const description = describeItem(item);
  return quantity > 0
    ? `${description}. Количество: ${quantity}. Итого: ${total} ₽.`
    : `Позиция ${description} удалена из заказа. Итого: ${total} ₽.`;
}
