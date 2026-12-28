---
name: board-games
description: How the board game guides in this repository are built. Use to understand, edit, correct or restyle an existing game's guide or the front-page shelf. To add a new game, use add-board-game.
---
# Board game guides

Each game is its own small website in its own folder, published by GitHub Pages. **The method and structure are the same for every game. The look is not.** Plain HTML, CSS and JavaScript, no build step, no dependencies.

## Structure of a game

| File | Holds |
|---|---|
| `index.html` | All the text of the guide |
| `style.css` | Its look. Nothing is shared between games |
| `app.js` | Its interaction. The rules must be readable without it |
| `NOTES.md` | Sources, what was checked, design choices. Read this first |
| other `.js` | Data for long lists, such as `the-crew/missions.js` |

Every page has these ids, in this order, so that people and links find the same thing in each game:

| id | Answers |
|---|---|
| `overview` | What are we trying to do? |
| `setup` | How do we start? |
| `turn` | What do I do when it's my turn? |
| `scoring` | How does it end, and who wins? |
| `faq` | What do people get wrong? |

A game adds its own sections wherever they fit, such as `feeder` in Wingspan or `missions` in The Crew. Headings can use the game's own words ("Before each mission"); only the ids are fixed.

Every page also has a link back to the shelf (`../`) near the top, and a footer that says it is fan-made and not affiliated with the publisher.

## Rules that always hold

**Content**
- Explain the rules in our own words. Facts such as counts, costs and card values are fine. Never paste or lightly reword text from a rulebook, logbook or card.
- Leave out the publisher's story, art, logos, characters and icons, and don't trace or imitate them. Draw our own.
- Free to download does not mean free to republish. Link to the official or outside page instead.
- Never guess a rule. If no source confirms it, say so on the page and in `NOTES.md`.

**Addresses**
- Never rename a game folder or remove an id. QR codes and links point to them.
- Links are relative and never start with `/`, so the site survives a new repository name.

**Look**
- Each game has its own colours, typefaces and one memorable element, taken from its theme. Don't reuse another game's.
- Phone first: people read this at the table. Text stays readable at arm's length, and tap targets are at least 44 px.
- Respect reduced motion, visible focus and contrast. Colour is never the only signal.
- For a new look or a restyle, use the `frontend-design` skill, and review the result with `web-design-guidelines`. This file wins where they differ.

## Editing a game

1. Read its `NOTES.md`, then the part of `index.html` or the data file you will change.
2. For a rule, check the source first. Fix every place that states it: the section, the FAQ, the data file and any demo.
3. If you changed a `.css` or `.js` file, raise its `?v=` number wherever it is loaded, including `import` lines. Browsers keep the old file otherwise.
4. Update `NOTES.md` if a source, a check or a design choice changed.
5. Verify, as below.

## Verify

1. `node scripts/check.mjs` checks the structure and the links. Pull requests run it too.
2. Serve the folder above the repository (`python3 -m http.server`), so relative links are tested under a path as on GitHub Pages.
3. Look at the page in a browser at 320, 390 and 1280 px: no sideways scrolling, no console errors, every control works.
4. Open a pull request. **Merging into `main` publishes**, so leave that to the owner.
