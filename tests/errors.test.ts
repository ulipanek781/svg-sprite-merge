import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSvg } from '../src/sprite.ts';

test('rejects a file without an svg root', () => {
  assert.throws(() => parseSvg('<div></div>', 'bad'), /missing <svg> root/);
});

test('rejects an unclosed svg', () => {
  assert.throws(() => parseSvg('<svg><path/></svg', 'bad'), /missing <\/svg>/);
});
