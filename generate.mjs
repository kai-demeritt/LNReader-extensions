import { writeFileSync } from 'node:fs';

const root = 'https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/';
const common = { lang: 'English', version: '1.0.0', rating: 'general' };
const books = [
  {
    id: 'h-g-wells_the-time-machine',
    revision: 'fbd98543d4195ffdd8dbb90facb4309223bcb147',
    title: 'The Time Machine', author: 'H. G. Wells', count: 12,
    summary: 'A Victorian inventor travels to the year 802,701 and discovers two very different futures for humanity.',
    extras: ['epilogue', 'endnotes'],
  },
  {
    id: 'robert-louis-stevenson_the-strange-case-of-dr-jekyll-and-mr-hyde',
    revision: 'f20c867f2cd7cb5fc772a2760ab442d9de6e9817',
    title: 'The Strange Case of Dr. Jekyll and Mr. Hyde', author: 'Robert Louis Stevenson', count: 10,
    summary: 'A London lawyer investigates the connection between his friend Dr. Jekyll and the elusive Mr. Hyde.',
  },
];

function catalogEntry({ count, revision, extras = [], ...book }) {
  const base = 'https://raw.githubusercontent.com/standardebooks/' + book.id + '/' + revision;
  const ids = [...Array.from({ length: count }, (_, i) => 'chapter-' + (i + 1)), ...extras];
  return {
    ...book, cover: base + '/images/cover.jpg',
    chapters: ids.map(id => ({
      id, title: id[0].toUpperCase() + id.slice(1).replace('-', ' '),
      format: 'xhtml', url: base + '/src/epub/text/' + id + '.xhtml',
    })),
  };
}
function save(name, value) {
  writeFileSync(new URL(name, import.meta.url), JSON.stringify(value, null, 2) + '\n');
}
save('catalog.json', { version: 1, books: books.map(catalogEntry) });
save('index.json', {
  id: 'lnreader-extensions', name: 'LNReader Extensions',
  sources: [{ ...common, id: 'classics', name: 'English Classics', lnreaderCatalog: 'catalog.json' }],
});
save('plugins.min.json', [{
  ...common, version: '1.2.0', id: 'english-classics', name: 'English Classics JS', site: root, url: root + 'classics.js',
}]);
