# Letter Loop

A chain-word sprint game. Type a word that starts with the last letter of the last word. Real words only, no repeats. 90 seconds, 3 lives.

**The twist:** Close the loop for +25. Earn wild tiles every 5 links.

## How to Play

1. You get a starting word (e.g. ORBIT).
2. Type a word that starts with the **last letter** of the previous word.
3. Real words only, no repeats. 90 seconds, 3 lives.
4. **Close the loop** (last letter = starting letter) for +25.
5. Earn a **wild tile** every 5 links (max 2). Play it to start a word with any letter.
6. Score = word length + rare-letter bonus (J/Q/X/Z +5, K/V/W/Y +2) x combo multiplier.
7. Invalid word, wrong letter, or repeat costs 1 heart and breaks the combo.
8. 0 hearts ends the round early. Hint (3 per round) shows a valid next word, costs 10 points.

## Controls

- **A-Z** — Type letters
- **Enter** — Submit word
- **Backspace** — Delete letter
- **Ctrl+H** — Hint (costs 10 pts)
- **Ctrl+W** — Use wild tile
- **Ctrl+P / Esc** — Pause
- **Ctrl+R** — Restart
- **Mouse** — Click all buttons

## Badges

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sipalingtesnet/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry-nur/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sipalingtesnet/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry-nur/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[Bounty page](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## Running

Serve `game/` with any static HTTP server and open `index.html` in a desktop browser. No build step, no network, no install.

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in Chrome.