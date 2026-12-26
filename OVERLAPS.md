# Overlaps (house standard 27)

Places where The Long Gallery and another app, or the hub, hold the same data, do the same job, or
could feed each other. A register for the maker to choose from: an entry is not permission to build.

Reviewed: 2026-12-25

- [idea] long-gallery + classical-journey: both walk the reader through history era by era with a morning brief and seen/appreciated progress -> one shared timeline of eras and movements (`shared-eras.json`, owned by one app) so the two line up period for period
- [idea] long-gallery + learning-pit: each work's "Look closer" notes and the lineage links (preceded by / feeds into) are ready-made question material -> generated decks in learning-pit, read from a `shared-gallery-cards.json` the gallery writes. (The hub register mentions a gallery quiz; there is none: the gallery has notes, not a quiz.)
- [done] long-gallery + hub: the gallery wrote `portal-activity` by hand when a work was marked -> now appFont.logSession (standard 25), one row per work per local day
- [idea] long-gallery + Tachyread: long catalogue texts and browser read-aloud -> open a work's or movement's text in Tachyread instead of a second reader. (The gallery's own read-aloud now has a lock-screen player, a mini player across pages and a speed setting: the two readers grow further alike.)
- [idea] long-gallery + Tachyread: the gallery shows a work's places (made, held, depicted) on one fixed map, vendor-free (Leaflet kept in the repo, OpenStreetMap tiles); a book wants maps too, but a series that follows the reader through it (a map or a view per stretch of chapters, a picture of a map for an invented or ancient world), filled in through cowork -> Tachyread starts from the gallery's map pane (`loadLeaflet` and `drawMap` in shell.html) and adds the phases itself. (GymTracker and Run315 draw maps with Leaflet too: one copy on the hub could serve all four.)
- [idea] long-gallery + CelebrityCrusher, MarksmanApp, Scoutcraft, learning-pit, MicroMiniger, SleightOfHand: their service workers delete every cache on adervec.github.io except their own, so visiting one wipes the gallery's offline copy and pictures (the gallery now deletes only its own `lg-` caches) -> one rule for every app, "a service worker deletes only caches with its own prefix", written into the house standards and checked by standards.mjs
- [idea] long-gallery + GymTracker: both have a glossary you can search, tick off and listen to term by term, in order or shuffled, resuming where it stopped; each has its own copy of that engine -> one shared listen-to-a-list piece in font.js, with each app keeping its own terms and read marks
