import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pages } from '../scripts/pages.mjs';

// These are the existing pages covered by the December 11 reversal on main.
const reverted = [
  '/contact', '/gallery', '/services/tree-work', '/services/land-clearing',
  '/services/bush-hogging', '/services/pressure-washing', '/services/heavy-equipment',
  '/services/hard-access-trees', '/services/storm-relief', '/services/hardscaping',
];

function publishedBusinesses(route) {
  const html = readFileSync(new URL('../public' + route + '/index.html', import.meta.url), 'utf8');
  return Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    match => JSON.parse(match[1])).filter(record => record['@type'] === 'LocalBusiness');
}

test('rebuilding the site preserves the ten-page structured-data reversal', () => {
  for (const route of reverted) {
    assert.equal(pages[route].business, undefined, route + ' source');
    assert.deepEqual(publishedBusinesses(route), [], route + ' output');
  }
});

test('the new winter service publishes the same business record as the other specialty services', () => {
  const reference = publishedBusinesses('/services/crane-tree-removal');
  assert.equal(reference.length, 1);
  assert.deepEqual(publishedBusinesses('/services/winter-storm-tree-removal'), reference);
});
