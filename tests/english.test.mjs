import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('English visitors can identify the menu and demo checkout', async () => {
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<html lang="en">/);
  assert.match(page, /View menu/);
  assert.match(page, /Demo order/);
});
