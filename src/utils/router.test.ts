import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRoute } from './router';

test('resolveRoute returns main page for root and known section anchors', () => {
  assert.deepEqual(resolveRoute('/', ''), { isNotFound: false, missingPath: '' });
  assert.deepEqual(resolveRoute('/index.html', ''), { isNotFound: false, missingPath: '' });
  assert.deepEqual(resolveRoute('/', '#capabilities'), { isNotFound: false, missingPath: '' });
  assert.deepEqual(resolveRoute('/', '#request-demo'), { isNotFound: false, missingPath: '' });
  assert.deepEqual(resolveRoute('/', '#/'), { isNotFound: false, missingPath: '' });
});

test('resolveRoute triggers 404 for #/404, #404, and unknown hash routes', () => {
  assert.deepEqual(resolveRoute('/', '#/404'), { isNotFound: true, missingPath: '/404' });
  assert.deepEqual(resolveRoute('/', '#404'), { isNotFound: true, missingPath: '/404' });
  assert.deepEqual(resolveRoute('/', '#/missing-page'), {
    isNotFound: true,
    missingPath: '/missing-page',
  });
});

test('resolveRoute triggers 404 for unknown HTTP pathnames while ignoring file:// paths', () => {
  assert.deepEqual(resolveRoute('/nonexistent', '', 'https:'), {
    isNotFound: true,
    missingPath: '/nonexistent',
  });
  assert.deepEqual(resolveRoute('/Users/demo/Desktop/index.html', '', 'file:'), {
    isNotFound: false,
    missingPath: '',
  });
  assert.deepEqual(resolveRoute('/Users/demo/Desktop/index.html', '#/404', 'file:'), {
    isNotFound: true,
    missingPath: '/404',
  });
});
