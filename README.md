# today-data

Daily content repository for the multilingual/regional Almanac (`tr-TR`, `en-US`, `en-GB`).

## Structure
- `days/YYYY/YYYY-MM-DD/shared.json` — On This Day, science brief, geography (with verified HTTPS sources).
- `days/YYYY/YYYY-MM-DD/{tr-TR,en-US,en-GB}.json` — Word, idiom, proverb, quote, etymology, quiz, puzzle, 5-letter word game.
- `holidays/YYYY.json` — Regional public holidays and observances for `TR`, `US`, and `GB`.
- `schema/day.mjs` — Shared Zod schemas.
- `index.json` — Auto-generated search & archive index.

## Commands
```bash
pnpm run check
```
Runs schema, duplicate, URL, and alphabet validation, then rebuilds `index.json`.
