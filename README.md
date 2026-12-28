# Board games

Illustrated guides to the rules of board games (fan-made, unofficial). Plain HTML, CSS and JavaScript, with no build step.

- `index.html` and `shelf.css`: the front page, a shelf with one box per game.
- `wingspan/`: the Wingspan guide. Every game is a folder like this one, and the folder name is its address.

- `the-crew/`: the guide to The Crew: The Quest for Planet Nine, with progress for each username.
- `progress-api/`: a small Cloudflare Worker that shares that progress between devices. Optional, see its README.

A game's folder is a complete website of its own. It shares no styles or scripts with the others, so each can look different and a change to one can't break another.

## Add a game

1. Create a folder with an `index.html`. Use a short lowercase name, such as `catan`. Don't rename it later, because links and QR codes point to it.
2. Keep its styles and scripts in the same folder, with relative links (`style.css`, not `/style.css`). Link back to the shelf with `../`.
3. Add an `<li>` at the top of the pile in `index.html`. Set the box colour with `--box` and the title typeface with `--title`. White text must be readable on the colour.

## Publishing

GitHub Pages (Settings > Pages > Source: **GitHub Actions**) publishes every push to `main`, through `.github/workflows/pages.yml`.

All links are relative, so the site keeps working if the repository is renamed. Its web address changes with the name, though, and GitHub does not redirect the old one.

Wingspan used to be the front page. Old links to its sections, such as `/#scoring`, are sent on to `/wingspan/#scoring` by a short script in `index.html`.
