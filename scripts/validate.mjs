import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LOCALES,
  SharedDaySchema,
  LocaleDaySchema,
  HolidaysYearSchema,
} from '../schema/day.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const TR_ALPHABET = new Set('ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split(''));
const EN_ALPHABET = new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function normalize(str, locale) {
  return str.trim().toLocaleLowerCase(locale);
}

function validateWordGameAnswer(answer, locale) {
  const letters = [...answer];
  if (letters.length !== 5) {
    return `wordGame.answer "${answer}" must be exactly 5 characters`;
  }
  const alphabet = locale === 'tr-TR' ? TR_ALPHABET : EN_ALPHABET;
  for (const ch of letters) {
    if (!alphabet.has(ch)) {
      return `wordGame.answer "${answer}" contains invalid uppercase character "${ch}" for ${locale}`;
    }
  }
  return null;
}

const errors = [];
const dayDirs = [];

const daysRoot = path.join(ROOT, 'days');
if (fs.existsSync(daysRoot)) {
  for (const yearEntry of fs.readdirSync(daysRoot, { withFileTypes: true })) {
    if (!yearEntry.isDirectory()) continue;
    const yearDir = path.join(daysRoot, yearEntry.name);
    for (const dayEntry of fs.readdirSync(yearDir, { withFileTypes: true })) {
      if (!dayEntry.isDirectory()) continue;
      dayDirs.push({
        date: dayEntry.name,
        year: yearEntry.name,
        dir: path.join(yearDir, dayEntry.name),
      });
    }
  }
}

dayDirs.sort((a, b) => a.date.localeCompare(b.date));

if (dayDirs.length === 0) {
  errors.push('No day directories found under days/');
}

const seenByLocale = Object.fromEntries(
  LOCALES.map((loc) => [
    loc,
    {
      words: new Map(),
      idioms: new Map(),
      proverbs: new Map(),
      quotes: new Map(),
      etymologies: new Map(),
      places: new Map(),
    },
  ])
);

function checkDuplicate(map, rawValue, locale, label, date) {
  const key = normalize(rawValue, locale);
  if (map.has(key)) {
    errors.push(
      `Duplicate ${label} for ${locale} on ${date}: "${rawValue}" (already used on ${map.get(key)})`
    );
  } else {
    map.set(key, date);
  }
}

for (const { date, year, dir } of dayDirs) {
  if (!date.startsWith(`${year}-`)) {
    errors.push(`Folder ${dir} does not match year folder ${year}`);
  }

  const sharedPath = path.join(dir, 'shared.json');
  if (!fs.existsSync(sharedPath)) {
    errors.push(`Missing shared.json in ${dir}`);
  } else {
    try {
      const shared = SharedDaySchema.parse(readJson(sharedPath));
      if (shared.date !== date) {
        errors.push(`shared.json date (${shared.date}) !== folder name (${date})`);
      }
      for (const locale of LOCALES) {
        checkDuplicate(
          seenByLocale[locale].places,
          shared.geography.text[locale].place,
          locale,
          'geography.place',
          date
        );
      }
    } catch (err) {
      errors.push(`Invalid ${sharedPath}: ${err.message}`);
    }
  }

  for (const locale of LOCALES) {
    const locPath = path.join(dir, `${locale}.json`);
    if (!fs.existsSync(locPath)) {
      errors.push(`Missing ${locale}.json in ${dir}`);
      continue;
    }
    try {
      const data = LocaleDaySchema.parse(readJson(locPath));
      if (data.date !== date) {
        errors.push(`${locPath} date (${data.date}) !== folder name (${date})`);
      }
      if (data.locale !== locale) {
        errors.push(`${locPath} locale (${data.locale}) !== filename (${locale})`);
      }

      const wgErr = validateWordGameAnswer(data.wordGame.answer, locale);
      if (wgErr) errors.push(`${locPath}: ${wgErr}`);

      const seen = seenByLocale[locale];
      checkDuplicate(seen.words, data.word.term, locale, 'word.term', date);
      checkDuplicate(seen.idioms, data.idiom.expression, locale, 'idiom.expression', date);
      checkDuplicate(seen.proverbs, data.proverb.text, locale, 'proverb.text', date);
      checkDuplicate(seen.quotes, data.quote.text, locale, 'quote.text', date);
      checkDuplicate(seen.etymologies, data.etymology.word, locale, 'etymology.word', date);
    } catch (err) {
      errors.push(`Invalid ${locPath}: ${err.message}`);
    }
  }
}

const holidaysRoot = path.join(ROOT, 'holidays');
let holidayCount = 0;
if (fs.existsSync(holidaysRoot)) {
  for (const file of fs.readdirSync(holidaysRoot)) {
    if (!file.endsWith('.json')) continue;
    const filePath = path.join(holidaysRoot, file);
    try {
      const parsed = HolidaysYearSchema.parse(readJson(filePath));
      holidayCount += parsed.holidays.length;
    } catch (err) {
      errors.push(`Invalid ${filePath}: ${err.message}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `Validated ${dayDirs.length} day(s) across ${LOCALES.length} locales and ${holidayCount} holiday entries.`
);
