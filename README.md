[![CI](https://github.com/shekoom484-bit/arabic-text-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/shekoom484-bit/arabic-text-toolkit/actions/workflows/ci.yml)

# arabic-text-toolkit — تنظيف النص العربي للبحث

**English summary:** Normalise Arabic text so search actually works: strip the diacritics and tatweel, unify the alef/ya/ta-marbuta/hamza forms, turn Arabic-Indic and Persian digits into Latin, build an Arabic-friendly slug, tokenise, and drop stop words. «الأسئلة» and «اسئله» and «الاسئلة» collapse to one key. No dependencies, TypeScript, 17 tests, plus a browser playground that shows every step.

**أداة مباشرة في المتصفح:** https://shekoom484-bit.github.io/arabic-text-toolkit/

![الأداة](docs/screenshots/tool.png)

الهاتف: <img src="docs/screenshots/tool-phone.png" alt="الأداة على الهاتف" width="300">

---

## ليه الأداة دي

المستخدم بيكتب «اسئله» وأنت خزّنت «الأسئلة». أو بيدوّر على «مدرسه» وعندك «مدرسة». أو يكتب رقم بـ«٢٠٢٦» وأنت مخزّن «2026». من غير توحيد، البحث بيرجع فاضي والناس بتقول «البحث وحش».

المكتبة دي بتعمل التوحيد ده في خطوة واحدة، وبتوريك بالظبط إيه اللي بيتغير.

## التركيب

```bash
npm install arabic-text-toolkit
```

> منشورة على npm: https://www.npmjs.com/package/arabic-text-toolkit

## الاستخدام

```ts
import { normalizeArabic, searchKey, slugify, tokenize, removeStopWords } from 'arabic-text-toolkit';

normalizeArabic('الأسئلةُ المتكرّرة عن الإصدار ٢٠٢٦');
// الاسيله المتكرره عن الاصدار 2026

searchKey('ما هي أفضل طريقة لتعلم البرمجة؟');
// افضل طريقه لتعلم البرمجه

slugify('الأسئلة الشائعة عن الفواتير');
// الأسئلة-الشائعة-عن-الفواتير

removeStopWords(tokenize('كتاب في البرمجة من هذا المؤلف'));
// [ 'كتاب', 'البرمجه', 'المولف' ]
```

## الواجهة

| الدالة | الوظيفة |
| --- | --- |
| `normalizeArabic(text, options)` | التوحيد الكامل، وكل خطوة تتحكم فيها |
| `stripTashkeel(text)` | إزالة التشكيل والتطويل فقط |
| `toLatinDigits(text)` / `toArabicDigits(text)` | ٠١٢ ↔ 012 |
| `tokenize(text)` | كلمات بعد التوحيد |
| `removeStopWords(tokens, extra?)` | إزالة كلمات الوقف |
| `searchKey(text, extra?)` | مفتاح مطابقة واحد للبحث |
| `slugify(text, options)` | slug يحتفظ بالحروف العربية |
| `isArabic(text)` / `containsArabic(text)` | هل النص عربي |
| `STOP_WORDS` | قائمة كلمات الوقف المستخدمة |

خيارات `normalizeArabic`: `alef` (أ إ آ ٱ ← ا)، `ya` (ى ← ي)، `taMarbuta` (ة ← ه)، `hamza` (ئ ← ي، ؤ ← و)، `digits`، `punctuation`، `whitespace`.

## قرارات

1. **التوحيد مش الحذف.** الأداة بتحوّل الأشكال المختلفة لنفس الشكل بدل ما تشيل الحروف، فالنص يفضل مقروء وقابل للتخزين.
2. **ة ← ه وئ ← ي افتراضياً.** للبحث ده الصح: «مدرسة» و«مدرسه» و«مدرسه» كلهم مفتاح واحد. لو عايز تحتفظ بالشكل الأصلي (مثلاً للتخزين)، اقفل الخيار.
3. **الـ slug بيحتفظ بالعربي.** بدل ما يتحول لـ `%D8%A7...` أو لتransliteration مش دقيقة، الـ slug بيفضل بالحروف العربية مع فصل بالشرطة، وده أنضف في الروابط العربية.
4. **كلمات الوقف قائمة صريحة.** موجودة في الكود وممكن تتوسع، ومفيش أي نموذج لغوي أو خدمة خارجية.
5. **مفيش اعتماديات.** الدوال كلها تعبيرات نمطية على Unicode، فالمكتبة صغيرة وبتشتغل في المتصفح وNode.

## الاختبارات

```bash
npm test
```

١٧ اختباراً:

- إزالة التشكيل والتطويل، والأرقام الهندية والفارسية في الاتجاهين.
- توحيد الهمزات والتاء المربوطة والياء، والثبات (تشغيل الدالة مرتين يعطي نفس النتيجة).
- إيقاف أي خيار بشكل منفصل، وضغط المسافات، وحذف الترقيم العربي.
- التقطيع، وإزالة كلمات الوقف، ومفتاح البحث، وكلمات وقف إضافية.
- الـ slug: عربي، أرقام، فاصل مخصص، وحد أقصى للطول.
- كشف النص العربي.

## ما بُني بمساعدة الذكاء الاصطناعي، وما يجب أن تشرحه بنفسك

الذكاء الاصطناعي كتب معظم الكود الأولي: التعبيرات النمطية، القائمة، الأداة، والاختبارات. ده مذكور صراحةً.

اللي لازم تشرحه:

- ليه «ة ← ه» و«ئ ← ي» بيساعدوا البحث، وإمتى بيضرّوا.
- ليه الـ slug بيحتفظ بالعربي، وإيه البدائل ومشاكلها.
- إزاي بتتعامل مع الأرقام الهندية والفارسية في نفس التعبير النمطي.
- ليه المطابقة بتحتاج مفتاح موحّد بدل مقارنة النص زي ما هو.

## الترخيص

MIT — انظر [LICENSE](LICENSE).
