import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { search } from '../src/lib/search.ts';

const index = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
const first = (query) => search(index, query).hits[0]?.entry.path;

test('the obvious article comes first', () => {
  assert.equal(first('RAG'), '/research-projects/cost-optimized-rag-agent/');
  assert.equal(first('lung'), '/research-projects/lung-ct-scan-segmentation/');
  assert.equal(first('crane'), '/automation-projects/lifting-equipment-inspections-ab-group/');
});

test('every word must match, small words do not count', () => {
  assert.deepEqual(search(index, 'whatsapp zzzz').hits, []);
  assert.equal(first('the molecular dynamics'), '/research-projects/lennard-jones-molecular-dynamics/');
});

test('empty and odd queries are safe', () => {
  assert.deepEqual(search(index, '   ').hits, []);
  assert.deepEqual(search(index, '<script>').hits, []);
  assert.doesNotThrow(() => search(index, '(.*[+?'));
});
