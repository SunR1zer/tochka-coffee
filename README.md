# Tochka — coffee shop demo

A learning project for a fictional coffee shop: a responsive single-page website with an interactive menu and demo cart. Products, prices and the business are fictional. The hero cup image was generated with AI; drink illustrations are schematic rather than exact recipes.

## Getting started

Python 3 is required. From this directory:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). If the port is busy, choose another one. Stop the server with Ctrl+C. Serve the site over HTTP rather than opening the HTML file directly, because browsers may block JavaScript modules on local files.

## How it works

Browse the categories, choose a product, select a size and extras, and add it to the cart. Change quantities or remove items; the total updates automatically. Closing the confirmation preserves the cart; the finish button clears it. Refreshing the page also clears the cart.

## Testing

With Node.js installed:

```bash
node --test tests/*.test.mjs
```

`index.html`, `styles.css`, `app.mjs` and `cart.mjs` contain the website. `assets/` contains the illustrations.

## Limitations

This is a fictional local demo. The checkout does not process payments or send an order; the cart exists only in the current browser tab.

[Project screenshots in Telegram (Russian)](https://t.me/uwillrise/28)
