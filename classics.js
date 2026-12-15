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
  id: 'english-classics', name: 'English Classics JS', version: '1.1.0', site,
  pluginSettings: {
    includeNotes: { type: 'Switch', label: 'Include endnotes', value: true },
  },
  async popularNovels(page) {
    return page === 1 ? (await catalog()).map(item) : [];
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
