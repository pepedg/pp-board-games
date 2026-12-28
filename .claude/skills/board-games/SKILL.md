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
- Leave out the publisher's story, art, logos, characters and icons, and don't trace or imitate them. Draw our own, or use openly licensed photos.
- Free to download does not mean free to republish. Link to the official or outside page instead.
- Never guess a rule. If no source confirms it, say so on the page and in `NOTES.md`.

**Addresses**
- Never rename a game folder or remove an id. QR codes and links point to them.
- Links are relative and never start with `/`, so the site survives a new repository name.

**Look**
- Each game has its own colours, typefaces and one memorable element, taken from its theme. Don't reuse another game's.
- Every game opens with a **cover**, and the rest of the page keeps that level. See below.
- Phone first: people read this at the table. Text stays readable at arm's length, and tap targets are at least 44 px.
- Respect reduced motion, visible focus and contrast. Colour is never the only signal.
- For a new look or a restyle, use the `frontend-design` skill, and review the result with `web-design-guidelines`. This file wins where they differ.

## The cover and the level of design

The owner calls it the *portada*. It is the first screen, marked with the class `cover`, and it should make people want to play.

- **One scene from the game's theme, large.** An astronaut surfing through space, a kingfisher among the reeds, a hand turning over a seventh card. Not a logo, and not a copy of the box. The subject must come from the game itself. Don't invent a mascot that players won't recognise.
- **The mood of the real game.** Look at its box first, and match its general feeling, such as retro, painterly or futuristic, with our own drawing, lettering and composition.
- **Depth.** Build it in layers: background, title, subject, something in front. Let the subject overlap the title a little, as on a magazine cover, but keep the title readable. Flat shapes on a flat colour are not enough; use light, shadow and strong contrast.
- **Lettering is part of the picture.** Pick a display typeface with character for this game, set it big, and compare several before choosing.
- **Something moves, slowly.** Such as birds crossing, reeds swaying or a hand about to turn a card. It stops with reduced motion.
- **A drawing or a photo.** Draw it as SVG, or use a photo when the theme is a real thing, such as birds.
- **The title, one sentence with players and time, and two buttons:** one to the part people use most during a game, one to the rules. All of it fits on the first phone screen.

Below the cover:
- **Show before telling.** Setup gets a drawing of the table, with numbers that match the steps. Steps and special cards get an icon each.
- **The part used during a game comes early,** such as missions, a score counter or a reminder.
- **Easy to scan:** short blocks, big headings, and few boxes. Avoid a page made of identical white cards.

## Photos

- Only public domain, CC0 or CC BY. Check the licence of each photo on its own record. "Free to use" is not enough, and NC or ND licences are left out.
- Real birds and other species: search the [GBIF API](https://api.gbif.org/v1/occurrence/search) for iNaturalist records with an open licence (dataset `50c9509d-22c7-4a22-a47d-8c48425ef4a7`), then download from `inaturalist-open-data.s3.amazonaws.com`. A record can hold photos with different licences.
- Keep them in the game's `photos/` folder as WebP, at most about 150 KB each, with `alt`, `width` and `height`.
- Credit each photographer in the footer with a link, name the licence, and say if photos are cropped. List them in `NOTES.md`.
- To show the real pieces of a game, link to the publisher's page.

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
