import { normalizeArabic, removeStopWords, slugify, toLatinDigits, tokenize } from '../dist/index.js';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const input = $<HTMLTextAreaElement>('input');
const taMarbuta = $<HTMLInputElement>('taMarbuta');
const hamza = $<HTMLInputElement>('hamza');
const punctuation = $<HTMLInputElement>('punctuation');

function render(): void {
  const text = input.value;
  const options = {
    taMarbuta: taMarbuta.checked,
    hamza: hamza.checked,
    punctuation: punctuation.checked,
  };

  const normalized = normalizeArabic(text, options);
  const tokens = tokenize(text, options);
  const kept = removeStopWords(tokens);

  $('normalized').textContent = normalized || '—';
  $('key').textContent = kept.join(' ') || '—';
  $('count').textContent = `${tokens.length} كلمة قبل · ${kept.length} بعد إزالة الوقف`;
  $('slug').textContent = slugify(text) || '—';
  $('digits').textContent = toLatinDigits(text).match(/[0-9]+/g)?.join(' · ') ?? '—';
  $('tokens').innerHTML = kept.map((token) => `<span class="token">${escapeHtml(token)}</span>`).join('');
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

input.addEventListener('input', render);
for (const box of [taMarbuta, hamza, punctuation]) box.addEventListener('change', render);
render();
