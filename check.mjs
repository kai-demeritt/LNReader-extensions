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
