import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
const ids = new Set();
for (const book of catalog.books) {
  assert(!ids.has(book.id));
  ids.add(book.id);
  assert.equal(new Set(book.chapters.map(c => c.id)).size, book.chapters.length);
  for (const url of [book.cover, ...book.chapters.map(c => c.url)]) {
    const source = new URL(url);
    assert.equal(source.origin, 'https://raw.githubusercontent.com');
    assert(source.pathname.startsWith('/standardebooks/' + book.id + '/'));
    assert.match(source.pathname.split('/')[3], /^[a-f0-9]{40}$/);
    if (!process.argv.includes('--live')) continue;
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, url);
    if (url === book.cover) assert.match(response.headers.get('content-type'), /^image\/jpeg/);
    else assert.match(await response.text(), /<body[ >]/);
  }
  console.log(book.title, book.chapters.length);
}

// Exercise our CommonJS source with a local catalog, including older clients without filter options.
const { readFileSync } = await import('node:fs');
const { runInNewContext } = await import('node:vm');
const plugin = { exports: {} };
const modules = { '@libs/fetch': { fetchText: async () => JSON.stringify(catalog) }, '@libs/storage': {}, cheerio: {} };
runInNewContext(readFileSync(new URL('./classics.js', import.meta.url), 'utf8'),
  { module: plugin, require: name => modules[name] });
const source = plugin.exports;
const [index] = JSON.parse(readFileSync(new URL('./plugins.min.json', import.meta.url), 'utf8'));
assert.equal(source.version, index.version);
const titles = async filters => Array.from(await source.popularNovels(1, { filters }), book => book.name);
const [wells, stevenson] = catalog.books;
assert.deepEqual(await titles(), [wells.title, stevenson.title]);
assert.deepEqual(await titles({ order: { value: 'title' } }), [stevenson.title, wells.title]);
assert.deepEqual(await titles({ order: { value: 'length' } }), [stevenson.title, wells.title]);
assert.deepEqual(await titles({ authors: { value: { include: [wells.author], exclude: [] } } }), [wells.title]);
assert.deepEqual(await titles({ authors: { value: { include: [], exclude: [wells.author] } } }), [stevenson.title]);
assert.equal((await source.popularNovels(2)).length, 0);
