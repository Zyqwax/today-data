---
name: generate-week
description: Generates the next 7 days of verified multilingual/regional content for today-data, validates schemas and duplicates, updates index.json, and summarizes risky fields for human review.
---

# Weekly Almanac Generation (`generate-week`)

Use this workflow whenever the user asks to generate the next 7 days (or N days) of content.

## 1. Check current state
- Read `index.json` to find `latestDate` and `dates`.
- Compute the next 7 calendar dates after `latestDate` in `YYYY-MM-DD` format.
- Tell the user the exact date range being prepared (and how many days remain ahead of today).

## 2. Research real facts first (No Hallucinations)
Never invent historical events, science facts, etymologies, proverbs, or URLs.
For each target date:
- **On This Day**: Look up real events, births, and deaths for that month & day (Wikipedia On This Day). Include at least 2 events, 1 birth, 1 death with direct `https://` Wikipedia URLs.
- **Science Fact**: Pick a verifiable scientific phenomenon or discovery with a real `https://` source (Wikipedia, NASA, ESA, Nature, Smithsonian).
- **Geography**: Pick a real city, natural wonder, or landmark not already in `index.json`. Include accurate coordinates and a Wikipedia `https://` URL.
- **Words, Idioms, Proverbs, Etymologies, Quotes**:
  - Use TDK (`https://sozluk.gov.tr/`), Nişanyan Sözlük (`https://www.nisanyansozluk.com/`), Merriam-Webster, Cambridge Dictionary, Etymonline, and Wikiquote.
  - Ensure regional differentiation between `en-US` (US spelling, usage, idioms) and `en-GB` (UK spelling, idioms).
  - Never repeat any `word.term`, `idiom.expression`, `proverb.text`, `quote.text`, `etymology.word`, or `geography.place` already present in `index.json` or earlier days of the batch.
- **Word Game (`wordGame.answer`)**:
  - Must be exactly 5 uppercase letters in that locale's alphabet (`ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ` for `tr-TR`, `A-Z` for `en-US` and `en-GB`).
  - Tie the hint to the day's theme or vocabulary.
- **Quiz & Puzzle**:
  - Quiz must have 4 options and an unambiguous `correctIndex` (`0..3`).
  - Math/logic puzzle must be verified mathematically and include `acceptedAnswers` covering natural formatting variants.

## 3. Write files
Create `days/YYYY/YYYY-MM-DD/{shared,tr-TR,en-US,en-GB}.json` matching `schema/day.mjs`. Set `"status": "draft"` until reviewed by the user (or `"reviewed"` if the user explicitly confirms).

## 4. Validate & rebuild index
Run:
```bash
pnpm run check
```
Fix any schema, duplicate, URL, or alphabet errors until `pnpm run check` exits `0`.

## 5. Present review summary
Show the user a concise table of the 7 generated days, explicitly flagging:
- Proverbs & idioms (to verify authenticity)
- Etymologies & science facts (with their source URLs)
Wait for user approval before `git commit` & `git push`.
