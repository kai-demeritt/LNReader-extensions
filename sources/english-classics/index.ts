import { defineSource, fetchJSON, fetchText, preference } from '../../sdk';

type Book = {
  id: string; title: string; author: string; cover: string; summary: string;
  chapters: { id: string; title: string; url: string }[];
};

async function catalog(): Promise<Book[]> {
  const data = await fetchJSON('catalog.json');
  if (!data || typeof data !== 'object' || !('books' in data) || !Array.isArray(data.books)) {
    throw new Error('English Classics returned an invalid catalog.');
  }
  return data.books;
}

function item(book: Book) {
  return { path: book.id, name: book.title, cover: book.cover };
}

export default defineSource({
  settings: {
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
  async list({ page, query, filters }) {
    if (page !== 1) return [];
    const authors = filters.authors?.value;
    const { include, exclude } = authors && typeof authors === 'object' && !Array.isArray(authors)
      ? authors : { include: [], exclude: [] };
    const term = query.trim().toLowerCase();
    const books = (await catalog()).filter(({ title, author }) =>
      (title + ' ' + author).toLowerCase().includes(term) &&
      (!include.length || include.includes(author)) && !exclude.includes(author));
    if (filters.order?.value === 'title') books.sort((a, b) => a.title.localeCompare(b.title));
    if (filters.order?.value === 'length') books.sort((a, b) => a.chapters.length - b.chapters.length);
    return books.map(item);
  },
  async details(path) {
    const book = (await catalog()).find(book => book.id === path);
    if (!book) throw new Error('This title is no longer listed.');
    const notes = preference('includeNotes', true);
    return { ...item(book), author: book.author, summary: book.summary,
      chapters: book.chapters.filter(chapter => chapter.id !== 'endnotes' || notes)
        .map(chapter => ({ path: chapter.url, name: chapter.title })) };
  },
  async chapter(path) {
    if (!path.startsWith('https://raw.githubusercontent.com/standardebooks/')) throw new Error('Invalid chapter.');
    // LNReader removes the document head and sanitizes XHTML before rendering.
    return fetchText(path);
  },
});
