// The dated CSV is a fixed observation, so building the site needs no network access.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { root, site, esc, page, write, crumbs, hook, organization } from './shared.mjs';

export const searchNote = {
  tr: '/ruya-tabirleri/google-arama-onerileri/',
  en: '/en/dream-meaning/turkish-search-suggestions/',
};
const csv = '/assets/tools/ruya-arama-onerileri-2026-12-08.csv';
const terms = new Map([
  ['rüyada yılan', 'snake'], ['rüyada altın', 'gold'], ['rüyada kedi', 'cat'], ['rüyada köpek', 'dog'],
  ['rüyada diş', 'teeth-falling-out'], ['rüyada bebek', 'baby'], ['rüyada eski sevgili', 'ex-partner'],
  ['rüyada hamile', 'being-pregnant'],
]);

export async function writeSearchNote(lang, dictionary, entryUrl) {
  const tr = lang === 'tr';
  const lines = (await readFile(join(root, csv.slice(1)), 'utf8')).trim().split(/\r?\n/).slice(1);
  const records = lines.map(line => {
    const [date, country, language, term, position, suggestion] = line.split(',');
    if (date !== '2026-12-08' || country !== 'TR' || language !== 'tr' || !terms.has(term) || !suggestion) {
      throw Error('Invalid search suggestion snapshot: ' + line);
    }
    return {term, position: Number(position), suggestion};
  });
  const title = tr ? 'Türkiye’de rüyalar nasıl aranıyor?' : 'How do people search for dreams in Turkish?';
  const desc = tr
    ? 'Yılan, altın, kedi ve beş başka konuda Google hangi Türkçe aramaları önerdi? 8 Aralık 2026 tarihli örnekler, yöntem ve indirilebilir veri.'
    : 'A snapshot of Turkish Google autocomplete for eight dream subjects on 8 December 2026, with the original suggestions, method and downloadable data.';
  const nav = crumbs(lang, [[dictionary, tr ? 'Rüya tabirleri' : 'Dream dictionary'], [searchNote[lang], title]]);
  const cards = [...terms].map(([term, id]) => {
    const group = records.filter(r => r.term === term);
    if (group.length !== 10 || group.some((r,i) => r.position !== i+1)) throw Error('Incomplete snapshot: ' + term);
    return `<details class="faq-item"><summary lang="tr">${esc(term)}</summary><ol lang="tr">${group.map(r => `<li>${esc(r.suggestion)}</li>`).join('')}</ol><p><a href="${entryUrl(id)}">${tr ? 'Sözlükte yorumunu oku' : 'Read the dictionary entry'}</a></p></details>`;
  }).join('');
  const n = records.filter(r => r.suggestion.includes('görmek')).length;
  const intro = tr
    ? `Sekiz rüya konusunu Türkçe olarak Google’a yazdık. Gelen ${records.length} önerinin ${n} tanesinde “görmek” sözcüğü vardı. “Rüyada diş” yazınca ise ilk öneri “rüyada diş kırılması” oldu. Bir ayrıntı, aranan hikâyeyi değiştirebiliyor.`
    : `We entered eight Turkish dream prompts into Google. Of the ${records.length} suggestions, ${n} contained “görmek” (to see). The first suggestion for “rüyada diş” (teeth in a dream) was about a broken tooth. A small detail changed the question.`;
  const method = tr
    ? 'Chaput, 8 Aralık 2026’da aşağıdaki sekiz ifadeyi seçti. Oturum açmadan, dil Türkçe ve ülke Türkiye ayarlarıyla her ifade için Google Otomatik Tamamlama’nın döndürdüğü ilk on öneriyi sırasıyla kaydettik. Konuları biz seçtik. Bu örneklemden Türkiye geneli için aylık arama sayısı ya da en çok aranan rüyalar sıralaması çıkarılamaz. Öneriler zamanla değişebilir.'
    : 'Chaput selected the eight prompts below on 8 December 2026. For each prompt we recorded the first ten Google Autocomplete suggestions in their returned order, signed out and with language set to Turkish and country to Türkiye. These selected prompts cannot establish monthly search volumes or a national popularity ranking. Suggestions can change over time.';
  const body = `<article class="dentry wrap wrap--narrow">${nav.html}<header class="dhead"><p class="eyebrow">${tr ? 'Chaput · 8 Aralık 2026' : 'Chaput · 8 December 2026'}</p><h1>${title}</h1><p class="lead">${intro}</p></header>
<section class="dsec"><h2>${tr ? 'Google hangi ifadeleri önerdi?' : 'What did Google suggest?'}</h2><div class="tfaq">${cards}</div></section>
<section class="dsec"><h2>${tr ? 'Veriyi nasıl topladık?' : 'How we collected the data'}</h2><p>${method}</p><p><a href="https://support.google.com/websearch/answer/7368877?hl=${lang}">${tr ? 'Google önerileri nasıl oluşturuyor?' : 'How Google generates predictions'}</a></p><a class="tbtn" download href="${csv}">${tr ? '80 öneriyi indir (CSV)' : 'Download all 80 suggestions (CSV)'}</a></section>${hook(lang, 'default', 'research')}</article>`;
  await write(searchNote[lang], page({lang, theme:'dream', path:searchNote[lang], alt:searchNote, title:title + ' | Chaput', description:desc, body,
    schema:[nav.schema, {'@type':'Dataset', name:title, description:desc, url:site+searchNote[lang], creator:organization, dateModified:'2026-12-08',
      distribution:{'@type':'DataDownload', contentUrl:site+csv, encodingFormat:'text/csv'}}]}));
}
