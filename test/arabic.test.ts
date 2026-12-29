import { describe, expect, it } from 'vitest';
import {
  containsArabic,
  isArabic,
  normalizeArabic,
  removeStopWords,
  searchKey,
  slugify,
  stripTashkeel,
  toArabicDigits,
  toLatinDigits,
  tokenize,
} from '../src/index.js';

describe('stripTashkeel', () => {
  it('removes harakat and tatweel', () => {
    expect(stripTashkeel('مُحَمَّدٌ')).toBe('محمد');
    expect(stripTashkeel('كتـــاب')).toBe('كتاب');
  });

  it('leaves plain text alone', () => {
    expect(stripTashkeel('كتاب جديد')).toBe('كتاب جديد');
  });
});

describe('digits', () => {
  it('converts Arabic-Indic and Persian digits to Latin', () => {
    expect(toLatinDigits('١٢٣٤٥٦٧٨٩٠')).toBe('1234567890');
    expect(toLatinDigits('۱۲۳۴')).toBe('1234');
    expect(toLatinDigits('السعر ١٥٠ ريال')).toBe('السعر 150 ريال');
  });

  it('converts back', () => {
    expect(toArabicDigits('150')).toBe('١٥٠');
  });
});

describe('normalizeArabic', () => {
  it('collapses the alef, ya, ta marbuta and hamza forms', () => {
    expect(normalizeArabic('أحمد')).toBe('احمد');
    expect(normalizeArabic('إبراهيم')).toBe('ابراهيم');
    expect(normalizeArabic('آمنة')).toBe('امنه');
    expect(normalizeArabic('مصطفى')).toBe('مصطفي');
    expect(normalizeArabic('مدرسة')).toBe('مدرسه');
    expect(normalizeArabic('مؤسسة')).toBe('موسسه');
    expect(normalizeArabic('مسائل')).toBe('مسايل');
  });

  it('is idempotent', () => {
    const once = normalizeArabic('الأسئلةُ المتكرّرة عن الإصدار ٢٠٢٦');
    expect(normalizeArabic(once)).toBe(once);
  });

  it('keeps the original forms when an option is turned off', () => {
    expect(normalizeArabic('مدرسة', { taMarbuta: false })).toBe('مدرسة');
    expect(normalizeArabic('أحمد', { alef: false })).toBe('أحمد');
    expect(normalizeArabic('١٢٣', { digits: false })).toBe('١٢٣');
  });

  it('collapses whitespace and trims', () => {
    expect(normalizeArabic('  كتاب   جديد  ')).toBe('كتاب جديد');
  });

  it('can drop Arabic punctuation', () => {
    expect(normalizeArabic('هل هذا صحيح؟', { punctuation: true })).toBe('هل هذا صحيح');
  });
});

describe('tokenize and stop words', () => {
  it('splits normalised words', () => {
    expect(tokenize('الأسئلة الشائعة')).toEqual(['الاسيله', 'الشايعه']);
  });

  it('removes the common stop words', () => {
    expect(removeStopWords(tokenize('ما هو أفضل كتاب في البرمجة من هذا المؤلف'))).toEqual([
      'افضل',
      'كتاب',
      'البرمجه',
      'هذا',
      'المولف',
    ].filter((word) => word !== 'هذا'));
  });

  it('builds a search key', () => {
    expect(searchKey('ما هي أفضل طريقة لتعلم البرمجة؟')).toBe('افضل طريقه لتعلم البرمجه');
  });

  it('accepts extra stop words', () => {
    expect(searchKey('كتاب عن الرياضيات', ['كتاب'])).toBe('الرياضيات');
  });
});

describe('slugify', () => {
  it('keeps Arabic letters and joins with a dash', () => {
    expect(slugify('الأسئلة الشائعة عن الفواتير')).toBe('الأسئلة-الشائعة-عن-الفواتير');
  });

  it('converts digits and drops punctuation', () => {
    expect(slugify('إصدار ٢٠٢٦ — جديد!')).toBe('إصدار-2026-جديد');
  });

  it('honours the separator and the length limit', () => {
    expect(slugify('كتاب جديد', { separator: '_' })).toBe('كتاب_جديد');
    expect(slugify('كتاب جديد ومفيد جدا', { maxLength: 9 })).toBe('كتاب-جديد');
  });
});

describe('isArabic', () => {
  it('detects Arabic letters', () => {
    expect(isArabic('مرحبا')).toBe(true);
    expect(isArabic('hello')).toBe(false);
    expect(containsArabic('hello مرحبا')).toBe(true);
  });
});
