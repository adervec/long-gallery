# The Long Gallery

A museum in a single page: thousands of works of art, from the Olmec heads to now, each with its story,
its makers, the movement it belongs to, and the works it grew out of or led to.

**Live:** https://adervec.github.io/long-gallery/

- Browse by era, medium, region, theme or significance, or let **Surprise me** pick unseen works at random.
- Mark what you have seen, studied and appreciated, rate it and keep notes; follow your progress by era.
- The Constellation draws the whole collection as one map; Autoplay walks you through it hands-free.
- Interface in English plus 16 machine-translated languages (right to left for Arabic, Farsi and Urdu).
- Your marks stay in your browser; sync between devices goes to a private folder in your own Google Drive.

## Run and test

This repo is the built site: `index.html` holds the app and the catalogue. Serve the folder with any static
server and open it, for example `npx serve .`.

```
npm i --no-save playwright-core
node .github/smoke.mjs        # the page loads, renders, uses the house font, makes no third-party requests
node .github/sync-test.mjs    # two devices against a pretend cloud: no edit lost, a cleared work stays cleared
node .github/big-history-test.mjs   # five years of made-up history at phone speed: every screen opens in under a second
```

CI runs all three on every push and deploys to GitHub Pages only when they pass.

## How it is built

`index.html` is generated from a single source page and the catalogue data in a separate source repo; the
pictures (`thumbs/`, `hd/`, `tiny/`, `portraits/`) are reduced copies from Wikimedia Commons, each credited
in the app with its file, author and licence. Shared pieces come from the maker's own site: `font.js`
(font, themes, languages, cloud sync, About panel) and `cowork.js` (handing work to an AI agent).
Translations live in `locales/`; the data the app stores is listed in `app-data.json`.

It follows the maker's house standards:
https://github.com/adervec/CoworkSyncHub/blob/main/HOUSE-STANDARDS.md

## Reuse

Built with Claude Code. The code may be reused under its licence (MIT, see `LICENSE`); the pictures keep
their own Commons licences, credited under each picture and summarised on the app's About page.
Bundled code and fonts are listed in `THIRD-PARTY-NOTICES.md`.
