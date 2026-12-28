---
name: add-board-game
description: Step-by-step method for adding a new board game guide to this repository, from sources to the shelf. Use when asked for a new game, or to rebuild a game's guide from scratch.
---
# Add a board game

Read the `board-games` skill first. It holds the structure and the rules for content, addresses and look. This is the order of work.

## 1. Settle what it is

Name, edition, and expansions in or out (default: base game only). Pick the most likely reading and say which one you took. Choose the folder name now, short and lowercase, because it can't change later.

## 2. Gather sources

Find the official rulebook, from the publisher if possible. Read it whole. Use a second source for anything unclear. Write down each source and what it covers in `NOTES.md` as you go. If you can't find the official rules, ask the owner for them instead of filling gaps from memory.

## 3. Outline before designing

Write a few plain lines for each fixed section: `overview`, `setup`, `turn`, `scoring`, `faq`. Then ask what is special about this game:

- **What do people look up in the middle of a game?** That goes near the top and must be quick to find.
- **What is hard to explain in words?** Give it a picture or something to try, like the player mat in Wingspan. One or two of these are enough.
- **Is there a long list,** such as missions, roles or scenarios? Put it in a data file and draw it from there.
- **Is there something to keep track of?** Save it in the browser, as `the-crew/progress.js` does for progress and `flip-7/app.js` for scores. The rules must be readable without it.

## 4. Design its own look

Use the `frontend-design` skill. Take colours, typefaces and one memorable element from the game's theme, without imitating its art. Design the cover first, following "The cover and the level of design" in the `board-games` skill, and let the rest of the page follow from it. Compare with the "Look" lines in the other games' `NOTES.md` so that no two look alike.

## 5. Build

1. Copy `template/` from this skill's folder to the new game folder. It has the structure and no look.
2. Replace every `TODO`.
3. Add a box at the top of the pile in the root `index.html`: a copy of an existing `<li>` with its own `--box` colour, `--title` typeface, drawing, players and time. White text must be readable on the colour. Add the typeface to the font link.
4. Add the game to the list in `README.md`.

## 6. Check the facts again

Go through the finished page line by line against the rulebook, above all numbers, timing words ("before", "once", "at the end") and exceptions for player counts. Mark what you could not confirm, on the page and in `NOTES.md`.

## 7. Verify and hand over

Follow "Verify" in the `board-games` skill, and look at a screenshot of the cover on a phone and on a computer. In the pull request, say which sources you used and what is unconfirmed.
