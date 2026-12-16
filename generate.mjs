import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = 'https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/';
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
save('sources/classics/catalog.json', { version: 1, books: books.map(catalogEntry) });
const here = fileURLToPath(new URL('.', import.meta.url));
execFileSync(process.execPath, ['scripts/extension.cjs', 'build', here, root + 'index.json'], {
  cwd: process.env.LNREADER_DIR || new URL('../LNReader/', import.meta.url), stdio: 'inherit',
});

// Preserve both subscription addresses and the asset URLs cached by older clients.
const { sources, ...repository } = JSON.parse(readFileSync(new URL('dist/index.json', import.meta.url)));
const catalogs = [];
const plugins = [];
for (const entry of sources) {
  const key = entry.lnreaderCatalog ? 'lnreaderCatalog' : 'url';
  const file = entry[key].slice(2);
  const published = entry.id === 'classics' ? 'catalog.json'
    : entry.id === 'english-classics' ? 'classics.js' : file;
  copyFileSync(new URL('dist/' + file, import.meta.url), new URL(published, import.meta.url));
  if (entry.lnreaderCatalog) catalogs.push({ ...entry, lnreaderCatalog: published });
  else plugins.push({ ...entry, url: root + published });
}
save('index.json', { ...repository, sources: catalogs });
save('plugins.min.json', plugins);
