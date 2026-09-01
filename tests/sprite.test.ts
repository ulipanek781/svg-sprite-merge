import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeIcons, normalizeId, parseSvg, renderIndex } from '../src/sprite.ts';
import { parseArgs } from '../src/cli.ts';

test('normalizes icon ids', () => {
  assert.equal(normalizeId('Log Entry!'), 'log-entry');
  assert.equal(normalizeId('---'), 'icon');
});

test('parses viewBox and body', () => {
  const icon = parseSvg('<svg viewBox="0 0 16 16"><path d="M0 0h16v16H0z"/></svg>', 'Box');
  assert.equal(icon.id, 'box');
  assert.equal(icon.viewBox, '0 0 16 16');
  assert.match(icon.body, /<path/);
});

test('falls back to a default viewBox', () => {
  const icon = parseSvg('<svg><circle cx="12" cy="12" r="4"/></svg>', 'Dot');
  assert.equal(icon.viewBox, '0 0 24 24');
});

test('merges symbols and prints the index', () => {
  const icons = [
    parseSvg('<svg viewBox="0 0 24 24"><path d="M1 1h2"/></svg>', 'Bell'),
    parseSvg('<svg viewBox="0 0 24 24"><path d="M3 3h4"/></svg>', 'Nginx'),
  ];
  const result = mergeIcons(icons);
  assert.match(result.svg, /<symbol id="bell"/);
  assert.match(result.svg, /viewBox="0 0 24 24"/);
  assert.deepEqual(result.ids, ['bell', 'nginx']);
  const newline = String.fromCharCode(10);
  assert.equal(renderIndex(result.ids), '1. bell' + newline + '2. nginx' + newline);
});

test('adds a prefix and avoids duplicate ids', () => {
  const icons = [
    parseSvg('<svg><path d="M0 0"/></svg>', 'Log'),
    parseSvg('<svg><path d="M1 1"/></svg>', 'Log'),
  ];
  const result = mergeIcons(icons, { prefix: 'ui' });
  assert.deepEqual(result.ids, ['ui-log', 'ui-log-2']);
});

test('parses cli options', () => {
  const options = parseArgs(['icons/', '--out', 'sprite.svg', '--prefix', 'ui', '--dry-run']);
  assert.equal(options.inputDir, 'icons/');
  assert.equal(options.outFile, 'sprite.svg');
  assert.equal(options.prefix, 'ui');
  assert.equal(options.dryRun, true);
});

test('rejects a missing input directory', () => {
  assert.throws(() => parseArgs(['--out', 'sprite.svg']), /input directory/);
});

test('rejects unknown flags', () => {
  assert.throws(() => parseArgs(['icons/', '--watch']), /unknown flag/);
});
