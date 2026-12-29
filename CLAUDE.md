# Website Redesign — leolion.com

Custom HTML/CSS/JS rebuild of Leo Lion's personal website. Goal: replace Squarespace with a faster, more tailored, more dynamic site.

## Project Goals
- Responsive, mobile-first design
- Dynamic and theatrical feel matching Leo's brand
- Clean, direct HTML/CSS/JS (no build tools required to run)
- Custom-coded, no CMS dependency
- Showcase: directing, playwriting, teaching, RPG, and featured shows (HELP ME!!!!, I WAS NEVER HERE)

## Structure
```
Website-Redesign/
  _source-backup/     ← original site content scraped from leolion.com
    pages/            ← markdown files with all text content per page
    images/           ← downloaded images (directing/, playwriting/, rpg/)
  src/                ← new website source files
    index.html
    directing.html
    playwriting.html
    teaching.html
    rpg.html
    helpme.html
    iwasneverhere.html
    css/
    js/
    images/           ← optimized assets for the new site
  CLAUDE.md
```

## Brand Notes
- Tagline: "I MAKE PLAYS AND GAMES AND THINGS IN BETWEEN"
- Motto: "surprise yourself!"
- Role: director / performer / educator / game artist
- Location: Brooklyn, NY
- Key orgs: The Firebird Project (founder), Phoenix Theatre Ensemble (associate AD)
- Membership: Dramatists Guild, Stage Directors & Choreographers Society
- Education: BA Theatre (Directing), Fordham University '22

## Contact
- Email: leo@firebird.nyc / leo.lion.q@gmail.com
- Phone: +1 (718) 915-3925
- Address: 345 West 86th St, #216, New York, NY 10024
- Instagram: @whosleolion
- TikTok: @whosleolion

## Key External Links to Preserve
- https://thefirebirdproject.org
- https://phoenixtheatreensemble.org
- https://iwasneverhere.show
- https://helpmetheshow.com (tour ticketing subdomains)
- New Play Exchange (playwriting listings)

## Deploy
Neocities site `leolioncom` (leolion.com). Pushing to `master` runs `.github/workflows/deploy-neocities.yml`, which uploads every file under `src/` to the site root (only `src/` — nothing else in this repo is deployed). Auth is the `NEOCITIES_API_KEY_LEOLIONCOM` repo secret. `netlify.toml` is a leftover from an earlier hosting plan and is not active.

## Skunkpets Redux (Twine game)
`src/building/skunkpets/index.html` (leolion.com/building/skunkpets, noindexed) is a Twine / Harlowe 3.1 story built from `tools/skunkpets-redux/skunkpets-redux.twee`. Edit the `.twee`, never the HTML; `node tools/skunkpets-redux/build.js` rewrites only the page's `<tw-storydata>` block, and the deploy workflow runs the same build before uploading, so a pushed `.twee` edit goes live on its own. Images load from tinypetgames.neocities.org by absolute URL; Diskette's cut-outs are embedded via `url("inline:...")`. `build.js` generates the `WinkiIndex` passage from passages tagged `article`. Preview before shipping: pushing any branch other than `master` that touches the game runs `.github/workflows/preview-skunkpets.yml`, which publishes this game's folder to leolion.com/building/skunkpets-preview/ (yellow PREVIEW badge, its own save slot; the page loads its song/voice files from that folder via `siteAsset`). Iterate there; push to `master` only when Leo says to ship. The preview also has the Backend Editor (`tools/skunkpets-redux/editor/`, preview only: tabs Markup / Comments / Diskette / Events that follow a shared selection made by dragging across words or, in ⌖ Edit mode (one pick), clicking a paragraph, photo or thing; a popup by the selection jumps between them; plain clicks play the game; with nothing selected, Comments lists every comment and Markup with no page open lists every page) that commits Leo's edits straight to that branch, so always `git pull` the branch before working on the game (and if a merge conflicts on passages Leo saved from an older preview, keep his text edits but restore newer code he couldn't have seen; the editor now rebases drafts and drops stale saved copies, see `rebaseDrafts`/`settleSaved`). Its comments (Leo and Sofe's notes to each other, sometimes to Claude) live in `tools/skunkpets-redux/editor/comments.json`; check open ones for requests when picking up work. The editor can also create new wiki pages (appended to the `.twee` with template tags); its code-editor library is the vendored `editor/codemirror.bundle.js` (rebuild from `editor/codemirror/`). Editor tests: `editor/roundtrip-test.js`, `editor/unit-test.js` (Node) and `editor/editor-test.mjs` (browser, GitHub faked). Photos in articles are `<div class="article-art" data-art="file.jpg" ...>` blocks; `build.js` embeds `tools/skunkpets-redux/art/file.jpg` for each. Diskette's "inspecting" mode (drag from her eyes to something; her pupils follow the mouse) answers from response zones (a point `<span class="diskette-zone" data-radius="80" data-say="..."></span>`, words wrapped in the span, or elements via `data-on="css selector"`) / page comments `<span class="diskette-page" data-say="...">` (editor: `[[diskette: 80 | ...]]`), else the `DisketteLooks` passage; never put `&quot;` in `data-say`. `data-draft="1"` keeps a reaction out of the game until published (editor: Drafts); `data-if="event, !event"` makes a reaction depend on events; `>>` separates alternatives said in turn (`data-cycle` loop/random); several responses for one spot (stacked points, nested word zones, consecutive looks) are alternates and the first whose `data-if` fits wins (editor: + Another response here, ↑↓); Answers offer "Thanks, Diskette!" and "That's enough, Diskette." (tray); Thanks just quiets her, or brings her follow-up if the response has one (`data-then`) with "Sure!" (quiet) and "No, that's all." (tray); her opening bubble offers "OK" (quiet) and "That's enough, Diskette.". Moods: hop (default), shake, wide, tremble. Her × just quiets her (`$disketteQuiet`); "That's enough, Diskette." tucks her away. Events: the saved dataset `$events` (`opened:<window>`, `visited:<page>`, `zoom-started`...; script section EVENTS, catalog passage `GameEvents`, shown in the editor's Events tab; mark new ones with `(set: $events to it + (ds: "x"))`). Her eye pieces come from `diskette-eyes.py`. `tools/skunkpets-redux/GUIDE.md` explains every system; `playtest.mjs` is a headless boot-to-ending check (Playwright). Harlowe 3.1 gotchas: temp variables die at the end of their hook, `READ_ME` in text reads as a `_ME` variable (write `READ&#95;ME`), and `(passages: where ...)` / `(dialog:)` don't exist.

## Duat (campaign catalogs)
`src/duat/` is Duat, a static no-build campaign-catalog engine (wiki/Obsidian-style entries, explorable pin maps). Engine: `src/duat/engine/duat.{js,css}`. Campaigns: `src/duat/<id>/` with `world.json` + `entries/*.md` + `images/`. Pilot: Vista City Mondays at `src/duat/vcm/` (leolion.com/duat/vcm), noindexed and unlinked from the main site, so keep it covert. The authoring format is documented in `DUAT.md`. New entries must be added to the `entries` list in `world.json`. Everything else (pages, details, pins, settings, new campaigns at `/duat/play/?w=<id>`) can be done from the site; site edits live in the save service (`duat-backend/Code.gs`) and can be folded back into files with `duat-backend/apply_export.py`.

## INTERMACHINAS (3D stealth / parkour / combat prototype)
`src/building/intermachinas/` (leolion.com/building/intermachinas, noindexed, unlinked) is a white-box mechanical build: three.js r170 vendored in `js/vendor/`, plain ES modules, no build step. Level + box collision `js/world.js`, procedural mannequin poses `js/rig.js`, player state machine `js/player.js`, guard AI `js/enemy.js`, numbers live in `js/tuning.js` (in-game panel: backquote). Textures are Kenney Prototype Textures (CC0). `tools/intermachinas/README.md` maps every mechanic and lists the asset plan; `tools/intermachinas/playtest.mjs` is the headless mechanics check (steps the sim via `G.advance()`; run it after gameplay changes).

## Convoy (sci-fi LARP backend)
`src/building/convoy/` (leolion.com/building/convoy, noindexed, unlinked): live multi-table inventory and trading, a linear-decay star map, and shared table / character sheets. Plain ES modules, no build; data is one JSON tree in Firebase Realtime Database over REST (URL in `config.js`; empty = local mode in one browser). All game logic is in `js/core.js`. `tools/convoy/README.md` explains the systems and Firebase setup; run `tools/convoy/playtest.mjs` after changes. Design is deliberately bare until the mechanics settle.

## There Are No Pictures of Us (therearenopicturesofus.com)
Show site for Laura Clare Browne's solo show at The Tank. Source: `src/building/no-pictures/` (static, no build). Its own Neocities site `therearenopicturesofus` (domain therearenopicturesofus.com): pushing `master` with changes under that folder runs `.github/workflows/deploy-therearenopicturesofus.yml`, which uploads the folder to that site's root (repo secret `NEOCITIES_API_KEY_THEREARENOPICTURESOFUS`). The leolion.com copy at /building/no-pictures redirects to the domain. The fog prank lives in `js/fog.js` (test with `?nofog`, `?fog=20`, `?fogat=0.6`); the music handover (Life of Riley to the fog ambience) in `js/sound.js`; the back-of-head swap and hero pop at the end of `css/site.css`. Never mention or credit Matthew Schott on the page.

## Ur 2 (the plain table)
`src/ur2/` (leolion.com/ur2, noindexed, unlinked) is Ur with no rules at all, on purpose: pictures on a grid, layers (Map, Tokens, GM), a movement ruler, a pointer, boards, public or private dice, and optional meters and notes on a piece. A meter is only a number the GM types into; nothing reads it or acts on it. An aura is only a see-through circle that follows its piece, set in the same menu. The monsters' starting meters and notes come from `sheets/monsters.md`. Shapes (cone, circle, square, line) only light up squares. Never add turns, initiative, armor, attacks or walls to it; that is what Ur is for. `/ur2/` is the GM, `/ur2/tv/` the cast map, `/ur2/play/` a player's phone. All three are one file, `js/table.js`, with the data layout at its top. It borrows `ur/ur.css`, `ur/js/data.js` (picture upload) and `ur/js/dice3d.js`, so check Ur 2 after changing those.
- Character sheets are plain text in one format, explained at the top of `js/sheet.js`: `# Name`, `Word: value` lines, `Spells: [3]` for uses, `## Power (when) [Spells]`. A word after the number says what brings uses back: `[3 short]`, `[1 long]`, or any word (`[1 dawn]`, `[2 round]`), and the sheet or note gets one button per word. Only `short`, `long` and HP have a rule (long includes short and refills HP). No word means only the full refill, which is how the Guardians work. `/ur2/lobby/#level-3` (also `level-1`, `level-5`) is a lobby a player opens by QR, `/ur2/lobby/gm/` is the GM's list (QR, copy, new, delete). Both are `js/lobby.js`. The starting sheets are `sheets/level-3.md` and `sheets/level-5.md`; an edit made on the site is kept in `ur2-sheets` in the database and wins over the file, so look there before changing a file. To add a built-in lobby, add the file and a line in `FILES`.
- `js/heroes.js` decides which sheets a lobby shows. White and Violet are put away there (`HIDE`; also `off` on their two tokens in `table.js`), not deleted. The level button on the GM's table sets `lb/level-3/as`, so the level 3 lobby shows the level 5 sheets while HP and uses stay under `use/level-3`; name, picture and items are copied across on each switch. Uses carry because the pools have the same names at both levels: keep it that way.
- The host sends no cache rules, so a browser can keep an old script after a plain refresh. When a change must reach phones mid-game, raise the `?v=` numbers in the Ur 2 html files and on the `sheetview.js` import in `lobby.js`.
- An item is a power whose "when" is Item: `## Potion (Item) [1]`. The + Item button on a sheet only writes that text.
- The hero builder is `/ur2/build/` (`js/build.js`; the only link to it is on the list of GM lobbies). **Sheets know nothing about it** (Leo, Dec 26): no button on a sheet, nothing stored beside one. To change a sheet, its text is pasted into the builder, and Save makes a normal sheet. `fromText` in `js/rules5e.js` works out class, level, subclass and species from the text, and whatever the rules do not know stays word for word. `rules5e.js` holds the D&D 5e (2014) rules, levels 1 to 10, and only ever outputs sheet text, so the table and sheets still know no rules.
- Builder content: free SRD 5.1 classes, species and gear are in `rules5e.js`; the other subclasses, species and the Artificer's infusions are in `src/ur2/build/*.txt` (format at the top of each, read by `js/content5e.js`). This repo and site are public, so those are always written in our own short words, never pasted from a book. Spell texts are `tools/ur2/srd/spells.txt` (SRD, checked against the official data) and `more-spells.txt` (the rest); `tools/ur2/srd/build.py` writes `build/spells.json`, never edit that by hand. Keep the SRD credit on the page (CC BY 4.0). `node tools/ur2/rules.mjs` checks every combination.
- Power tokens (`art/flying-star.png`, owl, hat, horse, web, vines, blizzard, choir) are adapted from OpenMoji, CC BY-SA 4.0; the toys and monsters are 2-Minute Tabletop, non-commercial. Keep both credits on the TV title.
- The dice bar on a player's sheet has two buttons: Roll stays in that page and is never sent, Roll on the TV writes a normal public roll to `ur2-live`.
- A piece's or a board's note (`tx`) written in the same sheet format shows as a little sheet; what it has used is in its own `u`. Any other text stays a plain note.
- Live table: `ur2-live` in the Convoy database, separate from `ur-live`; uploads share `ur-img-*`. Private rolls stay in the page and are never written. The GM layer, notes, and meters not marked public are not drawn for others, but anyone reading the database could see it.
- Tests, which can run at the same time: `NODE_PATH=$(npm root -g) node tools/ur2/playtest.mjs [folder]`, `tools/ur2/meters.mjs [folder]`, `tools/ur2/auras.mjs [folder]`, `tools/ur2/shapes.mjs [folder]` `tools/ur2/lobby.mjs [folder]` `tools/ur2/build.mjs [folder]` and `tools/ur2/rules.mjs` (uses 4 cores, so run it with at most one other).

## Clara Francesca (client site, staging)
New site for actor and speech coach Clara Francesca, staged at leolion.com/building/clara/site/ (noindexed, unlinked). Source of truth is `tools/clara/`: `content.py` (words and picture choices), `build.py` (writes `src/building/clara/site/`; run `python3 tools/clara/build.py`), `site-css/` and `site-js/` (edit these, never the built copies). `tools/clara/scrape/` is the full scrape of her old WordPress site (every page as markdown, `INVENTORY.md` mapping each old page to its new one, `redirects.json`, `web-map.json` from old upload paths to web-sized images). Design: "Dark Water" (black-green, wine, burnt gold, one red line), Instrument Serif and Inter, seven numbered gates. Copy rule: Clara's own lines, reviews quoted exactly; do not invent taglines. Built in stages; unbuilt gates are stub pages listing what moves in. The moodboard she approved is at /building/clara/. Notes: `areas/sites/clara-francesca-site.md` in the oliver repo.

## Christmas Guardians (D&D pregens)
`src/christmas26/index.html` (leolion.com/christmas26, noindexed, unlinked): eight 5e characters picked by color, with one-phone-screen sheets at levels 1, 3 and 5. One static file, no build. All characters are in the `C` array; the script works out HP, saves, to-hit and DCs from the ability scores, and `{a|b}` in power text means level 3 or level 5. Link straight to a sheet with `#gold-5`. HP and uses are kept in the player's browser. Players read this page and this repo is public: no GM secrets in either.

**Battle map** (same project): `src/christmas26/battle/` is the TV page, `src/christmas26/gm/` the GM's phone controls. Both are noindexed and unlinked, and share one game at `convoy/xmas26` in the Convoy Firebase database through Convoy's `store.js`. `battle/rules.js` holds every number (enemy stat blocks, waves, repair, maps) and the enemy turn; `battle/board.js` draws the maps and pieces. Hero ACs there are copied from the sheets. The painted maps and tokens in `battle/art/` are by 2-Minute Tabletop, non-commercial with credit: keep the credit lines on both pages, and don't use the art anywhere else except Ur's Christmas encounter. Wall squares in `rules.js` are drawn to match the maps. Players can read these files, so the GM types the boss's name on the phone. After any change run `NODE_PATH=$(npm root -g) node tools/christmas26/playtest.mjs [screenshot folder]`.

## Ur (Leo's own virtual tabletop)
`src/ur/` (leolion.com/ur, noindexed, unlinked): library and editors at `/ur/`, GM screen `/ur/gm/`, cast map `/ur/tv/`, player sheets `/ur/play/`. No build, no accounts, one table at a time. It is separate from `/christmas26`, which stays as it was; Christmas is also one encounter in Ur's library.
- `js/core.js` is every rule, with no page code: attacks, saves, areas, conditions, waves, trackers, initiative, fog, levels. It changes a copy of the game and the page sends the difference. `js/board.js` draws maps, `js/data.js` loads and saves, `js/ui.js` stat blocks and monster search, `js/form.js` + `js/edit.js` the editors.
- Pieces are `hero`, `foe`, `pal` (friends and steeds, using a monster's stat block) or `obj`. A rider has `on: <mount id>`; `sync()` keeps riders on their mounts after every change, so move pieces with `go()` or `send()`, never by setting x and y alone. `js/move.js` is the drag ruler, shared by the GM screen and the player's phone map. Distance is measured from where the piece began its turn (`from`), and rough squares cost double.
- Public dice: `K.throwDice()` writes `dice` and the TV throws them with `js/dice3d.js` (three.js, reused from `building/intermachinas`). The numbers are rolled in core.js first; the 3D only lands on them. `set.hand` on means enemy damage to a hero waits in `owe` until the player takes it.
- The GM screen is `gm/index.html` (shell), `gm/gm.css` and `js/gm.js`. Four fixed places, no tabs: order, map, story, turn; TV, Dice and Table open over the top. Which map the GM looks at (`look` in gm.js) is private to that screen; only `show:N` writes `scene`, which is what the TV shows (unless `set.follow` is on).
- An enemy attack stops at every step: aim (`d.aim` draws the arrow), walk, `swing()` (rolls, changes nothing), then `strike()` with the GM's hit or miss and damage. Nothing fires from one tap, and the turn never moves to the next enemy by itself. `attack()` does both halves at once and is only for the P and R shortcuts. Enemy rolls stay on the GM's screen unless the GM taps Show on TV or turns on `set.foeRolls`; a hidden enemy's never go.
- Out of turn, tapping an enemy opens with the damage box, since it was just hit. New enemies only use entrance squares they can walk in from (`entrance()`), and an enemy with nobody on its map gets no turn and holds up no wave (`alone()`).
- A gift's contents are `in` on its piece, settled when the game starts; older saves use `inside()`, a steady pick from the list. Only the GM ever sees them, opened or not: nothing about a gift goes to the TV. Riding is the horseshoe on the map (`saddle()`), dropping a piece on a mount, G, or the speed number on the rider's phone: keep it out of the cards.
- `packs/sleigh.svg` is Leo's own sleigh picture. `build-packs.mjs` does not write it.
- Turn state: `ask` (roll-entry page is open), `ini` {key: number} and `iniP` (came from a phone), then `init` as `[key, n]` with one entry per hero and one per enemy kind (`g-<monster id>`), and `turn` (the key that is up). `by` {beat: true/false} overrides whether a story line happens by itself. An encounter's `steps` are the GM's own lines between waves. Saves from before this load as they are; `inits` in core.js converts them.
- `packs/*.json` are the built-in library, written by `node tools/ur/build-packs.mjs` (edit that, not the JSON): `srd.json` is the SRD 5.2.1 monsters (CC-BY-4.0), `christmas.json` the Christmas pieces. Saving an edited built-in keeps Leo's version over it.
- A new hero, fast: write one short file in `tools/ur/heroes/` (copy `pink.json`, a draft monk that is not live; format at the top of the tool), run `python3 tools/ur/add-hero.py`, push. It works out HP, saves and bonuses for levels 1, 3 and 5, colours a knight from the silver one (needs Pillow) and writes `packs/alts.json`. The hero then shows in the GM's Add list, even mid-game in an older save, and on the phone once added. `--drafts` is for looking locally only. Never edit `/christmas26` for this.
- `node tools/ur/sim.mjs 60 4,6,8` plays the Christmas battle many times and prints rounds and wins (`ALT=x-<id>` seats an extra hero). `tools/ur/fullfight.mjs laptop` or `phone` plays it through the real GM screen on a pretend database.
- Live data sits in the Convoy Firebase database: `ur-live` the running game, `ur-lib` Leo's own library and put-away games, `ur-img-*` uploaded pictures. Anyone who knows the address can read it. Never write to these from a test.
- Keep the SRD credit (library page) and the 2-Minute Tabletop credit (library page and TV title). That art is non-commercial.
- After any change, run all four parts at once: `NODE_PATH=$(npm root -g) node tools/ur/playtest.mjs play`, `... move`, `... dice` and `... build`, plus `node tools/ur/test-core.mjs`.
