import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWinePath, uuidFromCode, imagePath } from '../src/links.js';

// The same id and code as the app's WineLinkTests.
const id = '3f2504e0-4f89-11d3-9a0c-0305e82c3301';

test('short codes', () => {
  assert.deepEqual(parseWinePath('/w/aB3x9Kq'), { beta: false, ref: 'aB3x9Kq', image: false });
  assert.deepEqual(parseWinePath('/beta/w/aB3x9Kq/'), { beta: true, ref: 'aB3x9Kq', image: false });
  assert.deepEqual(parseWinePath('/og/beta/w/aB3x9Kq.png'), { beta: true, ref: 'aB3x9Kq', image: true });
});

test('first links still work', () => {
  assert.equal(uuidFromCode('0000000000000000000001'), '00000000-0000-0000-0000-000000000001');
  assert.equal(uuidFromCode('7n42DGM5Tflk9n8mt7Fhc7'), 'ffffffff-ffff-ffff-ffff-ffffffffffff');
  assert.deepEqual(parseWinePath(`/wine/${id.toUpperCase()}`), { beta: false, ref: id, image: false });
});

test('anything else', () => {
  for (const path of ['/', '/w/', '/w/aB3-9Kq', '/w/aB3x9K', '/w/aB3x9Kq/more', '/alpha/w/aB3x9Kq',
    '/w/zzzzzzzzzzzzzzzzzzzzzz', '/wine/not-a-uuid', '/og/w/aB3x9Kq', '/privacy/']) {
    assert.equal(parseWinePath(path), null, path);
  }
});

test('image path', () => {
  assert.equal(imagePath('/w/aB3x9Kq/'), '/og/w/aB3x9Kq.png');
  assert.equal(imagePath('/beta/w/aB3x9Kq'), '/og/beta/w/aB3x9Kq.png');
});
