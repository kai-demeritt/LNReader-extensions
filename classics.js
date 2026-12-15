// LNReader CommonJS interface. No credentials, cookies or persistent state.
const { fetchText } = require('@libs/fetch');
const { storage } = require('@libs/storage');
const { load } = require('cheerio');
const site = 'https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/';

async function catalog() {
  const { books } = JSON.parse(await fetchText(site + 'catalog.json'));
  return books;
}
function item(book) {
  return { path: book.id, name: book.title, cover: book.cover };
}
module.exports = {
  id: 'english-classics', name: 'English Classics JS', version: '1.2.0', site,
  pluginSettings: {
    includeNotes: { type: 'Switch', label: 'Include endnotes', value: true },
  },
  filters: {
    order: { type: 'Picker', label: 'Sort by', value: 'catalog', options: [
      { label: 'Catalog order', value: 'catalog' }, { label: 'Title A–Z', value: 'title' },
      { label: 'Fewest chapters', value: 'length' },
    ] },
    authors: { type: 'XCheckbox', label: 'Authors', value: { include: [], exclude: [] }, options: [
      { label: 'H. G. Wells', value: 'H. G. Wells' },
      { label: 'Robert Louis Stevenson', value: 'Robert Louis Stevenson' },
    ] },
  },
  async popularNovels(page, { filters } = {}) {
    if (page !== 1) return [];
    const { include, exclude } = filters?.authors?.value ?? { include: [], exclude: [] };
    const books = (await catalog()).filter(({ author }) =>
      (!include.length || include.includes(author)) && !exclude.includes(author));
    if (filters?.order?.value === 'title') books.sort((a, b) => a.title.localeCompare(b.title));
    if (filters?.order?.value === 'length') books.sort((a, b) => a.chapters.length - b.chapters.length);
    return books.map(item);
  },
  async searchNovels(term, page) {
    if (page !== 1) return [];
    return (await catalog()).filter(book =>
      (book.title + ' ' + book.author).toLowerCase().includes(term.trim().toLowerCase())).map(item);
  },
  async parseNovel(path) {
    const book = (await catalog()).find(book => book.id === path);
    if (!book) throw new Error('This title is no longer listed.');
    return { ...item(book), author: book.author, summary: book.summary,
      chapters: book.chapters
        .filter(chapter => chapter.id !== 'endnotes' || storage.get('includeNotes') !== false)
        .map(chapter => ({ path: chapter.url, name: chapter.title })) };
  },
  async parseChapter(path) {
    if (!path.startsWith('https://raw.githubusercontent.com/standardebooks/')) throw new Error('Invalid chapter.');
    return load(await fetchText(path))('body').html();
  },
};
