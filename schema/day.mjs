import { z } from 'zod';

export const LOCALES = ['tr-TR', 'en-US', 'en-GB'];

export const LocaleCodeSchema = z.enum(['tr-TR', 'en-US', 'en-GB']);

export const DateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format');

export const SourceUrlSchema = z
  .string()
  .url('Must be a valid URL')
  .refine((u) => u.startsWith('https://'), 'Source URL must use HTTPS');

const LocalizedTextMapSchema = z.object({
  'tr-TR': z.string().min(1),
  'en-US': z.string().min(1),
  'en-GB': z.string().min(1),
});

export const OnThisDayEventSchema = z.object({
  year: z.number().int().min(-3000).max(2100),
  text: LocalizedTextMapSchema,
  sourceUrl: SourceUrlSchema,
});

export const OnThisDayPersonSchema = z.object({
  year: z.number().int().min(-3000).max(2100),
  name: z.string().min(1),
  note: LocalizedTextMapSchema,
  sourceUrl: SourceUrlSchema,
});

export const ScienceFactLocaleSchema = z.object({
  title: z.string().min(3),
  summary: z.string().min(20),
  whyItMatters: z.string().min(10),
});

export const GeographyLocaleSchema = z.object({
  place: z.string().min(2),
  region: z.string().min(2),
  summary: z.string().min(20),
  funFact: z.string().min(10),
});

export const SharedDaySchema = z.object({
  date: DateStringSchema,
  status: z.enum(['draft', 'reviewed']),
  generatedBy: z.string().min(1),
  onThisDay: z.object({
    events: z.array(OnThisDayEventSchema).min(2),
    births: z.array(OnThisDayPersonSchema).min(1),
    deaths: z.array(OnThisDayPersonSchema).min(1),
  }),
  scienceFact: z.object({
    category: z.string().min(2),
    sourceName: z.string().min(2),
    sourceUrl: SourceUrlSchema,
    text: z.object({
      'tr-TR': ScienceFactLocaleSchema,
      'en-US': ScienceFactLocaleSchema,
      'en-GB': ScienceFactLocaleSchema,
    }),
  }),
  geography: z.object({
    countryCode: z.string().length(2),
    coordinates: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    sourceUrl: SourceUrlSchema,
    text: z.object({
      'tr-TR': GeographyLocaleSchema,
      'en-US': GeographyLocaleSchema,
      'en-GB': GeographyLocaleSchema,
    }),
  }),
});

export const LocaleDaySchema = z.object({
  date: DateStringSchema,
  locale: LocaleCodeSchema,
  word: z.object({
    term: z.string().min(1),
    pronunciation: z.string().min(1),
    partOfSpeech: z.string().min(1),
    definition: z.string().min(5),
    example: z.string().min(5),
    origin: z.string().min(3),
    sourceUrl: SourceUrlSchema,
  }),
  idiom: z.object({
    expression: z.string().min(2),
    meaning: z.string().min(5),
    example: z.string().min(5),
    origin: z.string().min(5),
    equivalentInOtherLang: z.string().min(2).optional(),
    sourceUrl: SourceUrlSchema,
  }),
  proverb: z.object({
    text: z.string().min(5),
    meaning: z.string().min(5),
    usage: z.string().min(5),
    equivalentInOtherLang: z.string().min(2).optional(),
    sourceUrl: SourceUrlSchema,
  }),
  quote: z.object({
    text: z.string().min(5),
    author: z.string().min(2),
    authorNote: z.string().min(2),
    sourceUrl: SourceUrlSchema,
  }),
  etymology: z.object({
    word: z.string().min(2),
    rootLanguage: z.string().min(2),
    chain: z.array(z.string().min(1)).min(2),
    explanation: z.string().min(15),
    sourceUrl: SourceUrlSchema,
  }),
  quiz: z.object({
    question: z.string().min(5),
    options: z.tuple([
      z.string().min(1),
      z.string().min(1),
      z.string().min(1),
      z.string().min(1),
    ]),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().min(5),
  }),
  puzzle: z.object({
    type: z.enum(['math', 'logic']),
    title: z.string().min(2),
    prompt: z.string().min(10),
    hints: z.array(z.string().min(3)).min(1),
    answer: z.string().min(1),
    acceptedAnswers: z.array(z.string().min(1)).min(1),
    explanation: z.string().min(10),
  }),
  wordGame: z.object({
    answer: z.string().length(5),
    hint: z.string().min(3),
  }),
});

export const HolidaysYearSchema = z.object({
  year: z.number().int().min(2020).max(2100),
  holidays: z.array(
    z.object({
      date: DateStringSchema,
      region: z.enum(['TR', 'US', 'GB']),
      name: z.object({
        tr: z.string().min(1),
        en: z.string().min(1),
      }),
      type: z.enum(['public', 'religious', 'observance']),
      note: z.object({
        tr: z.string().min(1),
        en: z.string().min(1),
      }),
    })
  ),
});

export const IndexEntryLocaleSchema = z.object({
  word: z.string().min(1),
  idiom: z.string().min(1),
  proverb: z.string().min(1),
  quoteAuthor: z.string().min(1),
  geography: z.string().min(1),
  scienceTitle: z.string().min(1),
  keywords: z.array(z.string()),
});

export const IndexSchema = z.object({
  generatedAt: z.string().min(1),
  latestDate: DateStringSchema,
  dates: z.array(DateStringSchema),
  entries: z.array(
    z.object({
      date: DateStringSchema,
      locales: z.object({
        'tr-TR': IndexEntryLocaleSchema,
        'en-US': IndexEntryLocaleSchema,
        'en-GB': IndexEntryLocaleSchema,
      }),
    })
  ),
});
