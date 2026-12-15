# LNReader Extensions

An optional English classics catalog for [LNReader on iOS and Android](https://github.com/kai-demeritt/LNReader). Read *The Time Machine* and *The Strange Case of Dr. Jekyll and Mr. Hyde* from the Standard Ebooks source editions.

## Install

[Download the signed Android prerelease](https://github.com/kai-demeritt/LNReader/releases/tag/v0.2.0-community.2) or [build from source](https://github.com/kai-demeritt/LNReader#run-locally). Open **Browse → Extensions**, paste this address and tap **Add URL**.

```text
https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/index.json
```

Install **English Classics**, review the network permission and tap **Browse**. Open a book and choose a chapter. To read offline, add the book to your library and download chapters from Book Details.

## Community plugin

Community users can also test the [JavaScript implementation](classics.js) with the same books. Review the code before installing. Use this index instead of the data catalog to avoid duplicate results.

```text
https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/plugins.min.json
```

In Community prerelease 2, install or reinstall version 1.1.0 or later with **GET only**. Find **Include endnotes** under **Browse → Extensions → Installed**. Turn it off and reopen *The Time Machine* from Browse to hide the endnotes. In prerelease 2, books already saved to your library may keep the old chapter list. Builds from current `main` refresh saved chapters when you reopen a book from Browse. Downloaded chapters remain available. Prerelease 1 always includes endnotes.

With a Community build from current `main`, install version 1.2.0 and open **Browse → Sources → English Classics JS → Filters**. Sort by title or chapter count. Tap an author once to include them, twice to exclude them and again to clear. Apply with the search box empty. Prerelease 2 uses the default catalog order.

Both sources use HTTPS on `raw.githubusercontent.com`. GitHub receives requests for the index, catalog, covers and requested chapter files. The plugin matches search terms locally. Neither source requires credentials.

## Editions and maintenance

Chapter and cover URLs point to specific commits of the Standard Ebooks editions of [Wells](https://github.com/standardebooks/h-g-wells_the-time-machine) and [Stevenson](https://github.com/standardebooks/robert-louis-stevenson_the-strange-case-of-dr-jekyll-and-mr-hyde). No book files are bundled here. Check copyright status in your jurisdiction. This project is independent of Standard Ebooks.

Use Node.js 24. Edit `generate.mjs`, bump the version for changes, run `node generate.mjs` and check the result with `node check.mjs --live`. Keep book IDs and chapter IDs stable across releases.

Original code is licensed under [GPL-3.0-only](LICENSE).
