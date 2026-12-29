const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL = /\u0640/g;
const ARABIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const ARABIC_PUNCTUATION = /[\u060C\u061B\u061F\u066A-\u066D\u06D4]/g;

export type NormalizeOptions = {
  /** أ إ آ ٱ ← ا */
  alef?: boolean;
  /** ى ← ي */
  ya?: boolean;
  /** ة ← ه */
  taMarbuta?: boolean;
  /** ؤ ← و and ئ ← ي */
  hamza?: boolean;
  /** ٠١٢ ← 012 and ۰۱۲ ← 012 */
  digits?: boolean;
  /** Arabic commas, semicolons and question marks ← space */
  punctuation?: boolean;
  /** Collapse runs of whitespace and trim */
  whitespace?: boolean;
};

const DEFAULTS: Required<NormalizeOptions> = {
  alef: true,
  ya: true,
  taMarbuta: true,
  hamza: true,
  digits: true,
  punctuation: false,
  whitespace: true,
};

/** Removes the diacritics (harakat) and the tatweel from Arabic text. */
export function stripTashkeel(text: string): string {
  return text.replace(TASHKEEL, '').replace(TATWEEL, '');
}

/** ٠١٢٣٤٥٦٧٨٩ and ۰۱۲۳۴۵۶۷۸۹ → 0123456789 */
export function toLatinDigits(text: string): string {
  return text.replace(ARABIC_DIGITS, (digit) => {
    const code = digit.codePointAt(0)!;
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

/** 0123456789 → ٠١٢٣٤٥٦٧٨٩ */
export function toArabicDigits(text: string): string {
  return text.replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));
}

/**
 * Normalises Arabic text for matching: the same word typed with or without
 * hamza, tashkeel, tatweel or Arabic-Indic digits should collapse to one form.
 */
export function normalizeArabic(text: string, options: NormalizeOptions = {}): string {
  const config = { ...DEFAULTS, ...options };
  let out = stripTashkeel(text);

  if (config.alef) out = out.replace(/[أإآٱ]/g, 'ا');
  if (config.ya) out = out.replace(/[ى]/g, 'ي');
  if (config.taMarbuta) out = out.replace(/ة/g, 'ه');
  if (config.hamza) out = out.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  if (config.digits) out = toLatinDigits(out);
  if (config.punctuation) out = out.replace(ARABIC_PUNCTUATION, ' ');
  if (config.whitespace) out = out.replace(/\s+/g, ' ').trim();

  return out;
}

/** Words of a text after normalisation. */
export function tokenize(text: string, options: NormalizeOptions = {}): string[] {
  const normalized = normalizeArabic(text, options);
  return normalized.split(/\s+/).filter(Boolean);
}

/** The Arabic stop words used for search keys. */
export const STOP_WORDS: readonly string[] = [
  'من', 'الى', 'إلى', 'في', 'على', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'هؤلاء',
  'التي', 'الذي', 'الذين', 'اللذين', 'اللاتي', 'ما', 'ماذا', 'لماذا', 'كيف', 'متى', 'اين',
  'هل', 'لا', 'لم', 'لن', 'قد', 'كان', 'كانت', 'يكون', 'تكون', 'كل', 'بعض', 'غير', 'بين',
  'حتى', 'او', 'أو', 'ثم', 'بل', 'لكن', 'لكنه', 'هو', 'هي', 'هم', 'هن', 'انا', 'أنا',
  'انت', 'أنت', 'انتم', 'نحن', 'يا', 'عند', 'عندما', 'بعد', 'قبل', 'فوق', 'تحت', 'خلال',
  'اذا', 'إذا', 'كما', 'حيث', 'كذلك', 'ايضا', 'أيضا', 'انه', 'أنه', 'انها', 'عليه', 'عليها',
  'فيه', 'فيها', 'منه', 'منها', 'له', 'لها', 'به', 'بها', 'ولا', 'وما', 'ومن', 'وفي', 'وعلى',
  'اي', 'أي', 'كيفما', 'لدى', 'لديه', 'ضد', 'دون', 'سوف', 'الان', 'الآن', 'هنا', 'هناك',
];

const STOP_SET = new Set(STOP_WORDS.map((word) => normalizeArabic(word)));

/** Drops stop words from a token list. */
export function removeStopWords(tokens: string[], extra: readonly string[] = []): string[] {
  const extraSet = new Set(extra.map((word) => normalizeArabic(word)));
  return tokens.filter((token) => !STOP_SET.has(token) && !extraSet.has(token));
}

/**
 * A single string to match against: normalised, stop words removed, single
 * spaces. Searching with this key finds «الأسئلة» when the user typed «اسئله».
 */
export function searchKey(text: string, extra: readonly string[] = []): string {
  return removeStopWords(tokenize(text, { punctuation: true }), extra).join(' ');
}

export type SlugOptions = { separator?: string; maxLength?: number };

/** Keeps Arabic letters and digits, turns everything else into a separator. */
export function slugify(text: string, { separator = '-', maxLength = 80 }: SlugOptions = {}): string {
  const base = stripTashkeel(toLatinDigits(text))
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, separator)
    .replace(new RegExp(`\\${separator}{2,}`, 'g'), separator)
    .replace(new RegExp(`^\\${separator}|\\${separator}$`, 'g'), '');
  return base.slice(0, maxLength).replace(new RegExp(`\\${separator}$`), '');
}

const ARABIC_LETTERS = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function isArabic(text: string): boolean {
  return ARABIC_LETTERS.test(text);
}

export function containsArabic(text: string): boolean {
  return ARABIC_LETTERS.test(text);
}
