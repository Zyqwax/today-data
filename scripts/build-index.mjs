import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, IndexSchema } from '../schema/day.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

const daysRoot = path.join(ROOT, 'days');
const dayDirs = [];

if (fs.existsSync(daysRoot)) {
  for (const yearEntry of fs.readdirSync(daysRoot, { withFileTypes: true })) {
    if (!yearEntry.isDirectory()) continue;
    const yearDir = path.join(daysRoot, yearEntry.name);
    for (const dayEntry of fs.readdirSync(yearDir, { withFileTypes: true })) {
      if (!dayEntry.isDirectory()) continue;
      dayDirs.push({
        date: dayEntry.name,
        dir: path.join(yearDir, dayEntry.name),
      });
    }
  }
}

dayDirs.sort((a, b) => b.date.localeCompare(a.date));

if (dayDirs.length === 0) {
  console.error('Cannot build index.json: no days found.');
  process.exit(1);
}

const entries = [];
for (const { date, dir } of dayDirs) {
  const shared = readJson(path.join(dir, 'shared.json'));
  const locales = {};

  for (const locale of LOCALES) {
    const loc = readJson(path.join(dir, `${locale}.json`));
    const geo = shared.geography.text[locale];
    const sci = shared.scienceFact.text[locale];
    locales[locale] = {
      word: loc.word.term,
      idiom: loc.idiom.expression,
      proverb: loc.proverb.text,
      quoteAuthor: loc.quote.author,
      geography: `${geo.place}, ${geo.region}`,
      scienceTitle: sci.title,
      keywords: [
        loc.word.term,
        loc.idiom.expression,
        loc.proverb.text,
        loc.quote.author,
        loc.etymology.word,
        geo.place,
        sci.title,
      ],
    };
  }

  entries.push({ date, locales });
}

const indexData = IndexSchema.parse({
  generatedAt: new Date().toISOString(),
  latestDate: dayDirs[0].date,
  dates: dayDirs.map((d) => d.date),
  entries,
});

const outPath = path.join(ROOT, 'index.json');
fs.writeFileSync(outPath, JSON.stringify(indexData, null, 2) + '\n', 'utf8');
console.log(`Built index.json with ${entries.length} day(s); latestDate=${indexData.latestDate}`);
