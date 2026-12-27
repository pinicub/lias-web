import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewPage } from '../src/page.js';

const html = previewPage('/w/aB3x9Kq/', { name: 'Clos "A" & <B>', producer_name: "L'Ermita" }, 'https://liaswine.com');

test('chats get the wine, escaped, and the fixed image', () => {
  assert.ok(html.includes('og:title" content="Clos &quot;A&quot; &amp; &lt;B&gt;"'));
  assert.ok(html.includes('og:description" content="L&#39;Ermita"'));
  assert.ok(html.includes('og:url" content="https://liaswine.com/w/aB3x9Kq"'));
  assert.ok(html.includes('og:image" content="https://liaswine.com/preview.png?v=2"'));
});

test('people go to the home and the page never shows the wine', () => {
  assert.ok(html.includes("location.replace('/')"));
  assert.ok(html.includes('<title>Lias</title>'));
  assert.ok(!html.slice(html.indexOf('<body>')).includes('Clos'));
});
