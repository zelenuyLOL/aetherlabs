import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHomeUrl, normalizeBasePath, resolveRoute } from './router';

test('normalizeBasePath normalizes root, relative, and subpath bases', () => {
  assert.equal(normalizeBasePath('/'), '');
  assert.equal(normalizeBasePath('./'), '');
  assert.equal(normalizeBasePath('/aetherlabs/'), '/aetherlabs');
  assert.equal(normalizeBasePath('/aetherlabs'), '/aetherlabs');
});

test('resolveRoute treats root and /aetherlabs/ GitHub Pages URLs as main page', () => {
  assert.deepEqual(resolveRoute('/', '', 'https:', '/aetherlabs/'), {
    isNotFound: false,
    missingPath: '',
  });
  assert.deepEqual(resolveRoute('/aetherlabs', '', 'https:', '/aetherlabs/'), {
    isNotFound: false,
    missingPath: '',
  });
  assert.deepEqual(resolveRoute('/aetherlabs/', '', 'https:', '/aetherlabs/'), {
    isNotFound: false,
    missingPath: '',
  });
  assert.deepEqual(resolveRoute('/aetherlabs/index.html', '#capabilities', 'https:', '/aetherlabs/'), {
    isNotFound: false,
    missingPath: '',
  });
});

test('resolveRoute triggers 404 for #/404, #404, and unknown hash routes', () => {
  assert.deepEqual(resolveRoute('/aetherlabs/', '#/404', 'https:', '/aetherlabs/'), {
    isNotFound: true,
    missingPath: '/404',
  });
  assert.deepEqual(resolveRoute('/aetherlabs/', '#404', 'https:', '/aetherlabs/'), {
    isNotFound: true,
    missingPath: '/404',
  });
  assert.deepEqual(resolveRoute('/aetherlabs/', '#/missing-page', 'https:', '/aetherlabs/'), {
    isNotFound: true,
    missingPath: '/missing-page',
  });
});

test('resolveRoute triggers 404 for unknown HTTP pathnames under /aetherlabs/ and root', () => {
  assert.deepEqual(resolveRoute('/aetherlabs/nonexistent', '', 'https:', '/aetherlabs/'), {
    isNotFound: true,
    missingPath: '/nonexistent',
  });
  assert.deepEqual(resolveRoute('/nonexistent', '', 'https:', '/'), {
    isNotFound: true,
    missingPath: '/nonexistent',
  });
  assert.deepEqual(resolveRoute('/Users/demo/Desktop/index.html', '', 'file:', '/aetherlabs/'), {
    isNotFound: false,
    missingPath: '',
  });
});

test('buildHomeUrl preserves subpath when resetting URL or navigating to a section', () => {
  assert.equal(buildHomeUrl('/aetherlabs/'), '/aetherlabs/');
  assert.equal(buildHomeUrl('/aetherlabs/', '#request-demo'), '/aetherlabs/#request-demo');
  assert.equal(buildHomeUrl('/'), '/');
  assert.equal(buildHomeUrl('/', '#capabilities'), '/#capabilities');
});
