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
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const manifest = JSON.parse(read('sources/english-classics/manifest.json'));
const [index] = JSON.parse(read('plugins.min.json'));
assert.equal(index.version, manifest.version);
assert.equal(index.id, 'english-classics');
assert.equal(index.url, index.site + 'classics.js');
assert.equal(JSON.parse(read('index.json')).sources[0].lnreaderCatalog, 'catalog.json');
const settings = new Map();
const chapterURL = catalog.books[0].chapters[0].url;
runInNewContext(read('classics.js'), {
  module: plugin,
  require(name) {
    assert.equal(name, '@libs/storage');
    return { storage: settings };
  },
  async fetch(path) {
    const url = new URL(path, index.site).href;
    if (url === index.site + 'catalog.json') return Response.json(catalog);
    assert.equal(url, chapterURL);
    return new Response('<body><p>Chapter text</p></body>');
  },
});
const source = plugin.exports.default;
const titles = async filters => Array.from(await source.popularNovels(1, { filters }), book => book.name);
const [wells, stevenson] = catalog.books;
assert.deepEqual(await titles(), [wells.title, stevenson.title]);
assert.deepEqual(await titles({ order: { value: 'title' } }), [stevenson.title, wells.title]);
assert.deepEqual(await titles({ order: { value: 'length' } }), [stevenson.title, wells.title]);
assert.deepEqual(await titles({ authors: { value: { include: [wells.author], exclude: [] } } }), [wells.title]);
assert.deepEqual(await titles({ authors: { value: { include: [], exclude: [wells.author] } } }), [stevenson.title]);
assert.equal((await source.popularNovels(2)).length, 0);
assert.equal((await source.searchNovels('WELLS', 1))[0].path, wells.id);
assert.equal((await source.searchNovels('wells', 2)).length, 0);
const details = await source.parseNovel(wells.id);
assert.equal(details.chapters.length, wells.chapters.length);
assert.equal(details.chapters[0].path, chapterURL);
assert.match(await source.parseChapter(details.chapters[0].path), /Chapter text/);
settings.set('includeNotes', false);
assert.equal((await source.parseNovel(wells.id)).chapters.length, wells.chapters.length - 1);
await assert.rejects(source.parseChapter('https://example.org/'), /Invalid chapter/);
await assert.rejects(source.parseNovel('unknown'), /no longer listed/);
