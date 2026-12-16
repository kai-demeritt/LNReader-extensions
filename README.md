# LNReader Extensions

An optional English classics catalog for [LNReader on iOS and Android](https://github.com/kai-demeritt/LNReader). Read *The Time Machine* and *The Strange Case of Dr. Jekyll and Mr. Hyde* from the Standard Ebooks source editions.

## Install

[Download the signed Android prerelease](https://github.com/kai-demeritt/LNReader/releases/tag/v0.2.0-community.2) or [build from source](https://github.com/kai-demeritt/LNReader#run-locally). Open **Browse → Extensions**, paste this address and tap **Add URL**.

```text
https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/index.json
```

Install **English Classics**, review the network permission and tap **Browse**. Open a book and choose a chapter. To read offline, add the book to your library and download chapters from Book Details.

## Community plugin

Community users can also test the [TypeScript source](sources/english-classics/index.ts) with the same books. Review the code before installing. Use this index instead of the data catalog to avoid duplicate results.

```text
https://raw.githubusercontent.com/kai-demeritt/LNReader-extensions/main/plugins.min.json
```

In Community prerelease 2, install or reinstall version 1.1.0 or later with **GET only**. Find **Include endnotes** under **Browse → Extensions → Installed**. Turn it off and reopen *The Time Machine* from Browse to hide the endnotes. In prerelease 2, books already saved to your library may keep the old chapter list. Builds from current `main` refresh saved chapters when you reopen a book from Browse. Downloaded chapters remain available. Prerelease 1 always includes endnotes.

With a Community build from current `main`, install version 1.3.0 and open **Browse → Sources → English Classics JS → Filters**. Sort by title or chapter count. Tap an author once to include them, twice to exclude them and again to clear. Apply with the search box empty. Prerelease 2 uses the default catalog order.

Both sources use HTTPS on `raw.githubusercontent.com`. GitHub receives requests for the index, catalog, covers and requested chapter files. The plugin matches search terms locally. Neither source requires credentials.

## Editions and maintenance

Chapter and cover URLs point to specific commits of the Standard Ebooks editions of [Wells](https://github.com/standardebooks/h-g-wells_the-time-machine) and [Stevenson](https://github.com/standardebooks/robert-louis-stevenson_the-strange-case-of-dr-jekyll-and-mr-hyde). No book files are bundled here. Check copyright status in your jurisdiction. This project is independent of Standard Ebooks.

## Build with the extension kit

Use Node.js 24 and a sibling [LNReader checkout](https://github.com/kai-demeritt/LNReader/tree/main/extension-kit) at commit `b44f006` or later. Set `LNREADER_DIR` if it lives elsewhere. From this repository, run the following commands.

```sh
npm ci --prefix ../LNReader
node generate.mjs
node check.mjs
node check.mjs --live
```

The offline checks exercise the compiled plugin with local responses. The live check also downloads every pinned chapter and cover for verification.

- Edit the classics metadata and edition references in `generate.mjs`. It writes the catalog input before running the kit.
- Edit the plugin in [sources/english-classics/index.ts](sources/english-classics/index.ts). The shared [SDK](sdk.ts) adapts its list, details and chapter methods to the Community worker.
- To add a source, run `npm --prefix ../LNReader run extension -- add "$PWD" my-source script` from this directory. Use `catalog` for a data source. Replace the generated starter content and review the manifest before publishing.
- Bump the affected manifest version. Keep source IDs, book IDs and chapter paths stable. Regenerate and commit the source files, both indexes and any changed root assets. The publishing step preserves the original URLs so existing users can choose **Refresh repository → Update**.

Original code is licensed under [GPL-3.0-only](LICENSE).
