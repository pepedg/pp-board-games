# Board games

Illustrated guides to the rules of board games (fan-made, unofficial). Plain HTML, CSS and JavaScript, with no build step.

- `index.html` and `shelf.css`: the front page, a shelf with one box per game.
- `wingspan/`: the Wingspan guide. Every game is a folder like this one, and the folder name is its address.

- `flip-7/`: a score counter and guide for Flip 7, the original and With a Vengeance. The game being played is saved in the browser.
- `the-crew/`: the guide to The Crew: The Quest for Planet Nine. Mission progress is saved in the browser.

A game's folder is a complete website of its own. It shares no styles or scripts with the others, so each can look different and a change to one can't break another.

## One structure for every game

Every game has a cover, the same files, the same five sections (`overview`, `setup`, `turn`, `scoring`, `faq`) and a `NOTES.md` with its sources and design choices. Only the look and the extra sections differ. `node scripts/check.mjs` checks it, also on every pull request.

The method is written down as skills that Claude Code loads in this repository:

- `.claude/skills/board-games`: how the guides are built, and how to edit them.
- `.claude/skills/add-board-game`: how to add a game step by step, with a starter folder.

To add a game, ask Claude for it by name, or follow that skill yourself.

## Publishing

GitHub Pages (Settings > Pages > Source: **GitHub Actions**) publishes every push to `main`, through `.github/workflows/pages.yml`.

All links are relative, so the site keeps working if the repository is renamed. Its web address changes with the name, though, and GitHub does not redirect the old one.

Wingspan used to be the front page. Old links to its sections, such as `/#scoring`, are sent on to `/wingspan/#scoring` by a short script in `index.html`.
