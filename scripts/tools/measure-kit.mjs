// Shared pieces of the size and knitting calculator pages (build-size-tools.mjs, build-knit-tools.mjs).
import { createRequire } from 'node:module';
import { site, esc, rich, plain, write, page, hook, crumbs, organization } from './shared.mjs';

const need = createRequire(import.meta.url);
export const S = need('../../assets/tools/size-core.js');
export const K = need('../../assets/tools/knit-core.js');
export const ASSET = '1';
export const PUBLISHED = '2027-01-01';
export const num = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(n);

export const SIZE_TOOLS = [
  ['/sutyen-bedeni-hesaplama/', 'Sütyen bedeni hesaplama', 'İki ölçüyle bedenin, çapraz bedenin ve yurt dışı karşılığı.'],
  ['/beden-hesaplama/', 'Beden hesaplama', 'Ölçülerinle dört markada hangi bedensin?'],
  ['/kiyafete-gore-sutyen/', 'Kıyafete göre sütyen', 'Sırtı açık, straplez, halter yaka ve abiye için.'],
  ['/rehber/gogus-bandi/', 'Göğüs bandı nasıl kullanılır?', 'Takma, çıkarma ve cildini koruma.'],
  ['/rehber/gogus-alti-pisik/', 'Göğüs altı pişiği ve askı izi', 'Evde bakım ve doktora gitme zamanı.'],
];
export const KNIT_TOOLS = [
  ['/orgu-ilmek-hesaplama/', 'Kaç ilmek başlamalıyım?', 'Bere, atkı, yelek, hırka ve kazak için.'],
  ['/bebek-yelegi-hesaplama/', 'Yakadan bebek yeleği', 'Robadan ya da reglan, sıra sıra tarif.'],
  ['/battaniye-hesaplama/', 'Battaniye hesaplama', 'Kaç motif, kaç ilmek, kaç yumak ip?'],
  ['/kol-yaka-kesimi-hesaplama/', 'Kol ve yaka kesimi', 'Kol evi, yaka ve kol eksiltmeleri.'],
  ['/sis-tig-numaralari/', 'Şiş ve tığ numaraları', 'Hangi ip kaç numara şişle örülür?'],
  ['/rehber/orguye-baslama-ve-bitirme/', 'Örgüye başlama ve bitirme', 'İlmek atma, kesme ve ip gizleme.'],
];
const NAV = [['/sutyen-bedeni-hesaplama/', 'Sütyen bedeni'], ['/beden-hesaplama/', 'Beden'], ['/orgu-ilmek-hesaplama/', 'Örgü'], ['/rehber/', 'Rehberler']];
const KIND = {
  size: { colors: { bg: '#F5E6EA', accent: '#b23a68', theme: '#F5E6EA' }, tools: SIZE_TOOLS, title: 'Beden ve sütyen', more: 'Diğer beden araçları', core: '/assets/tools/size-core.js', disclaimer: 'Sonuçlar başlangıç bedeni içindir. Kalıp, kumaş ve marka sonucu değiştirir.' },
  knit: { colors: { bg: '#E4ECDD', accent: '#3f6b3a', theme: '#E4ECDD' }, tools: KNIT_TOOLS, title: 'Örgü araçları', more: 'Diğer örgü araçları', core: '/assets/tools/knit-core.js', disclaimer: 'Sayılar kendi örneğindeki ilmeğe göre hesaplanır. Elin ve ipin değişirse sonuç da değişir.' },
};

// ---------- form fields ----------
const show = (o) => (o.show ? ` data-show="${o.show}"` : '');
export const field = (name, label, o) => `<label${show(o)}><span>${esc(label)}${o.unit ? ` (${esc(o.unit)})` : ''}</span><input type="text" inputmode="decimal" autocomplete="off" name="${name}" data-num data-min="${o.min}" data-max="${o.max}"${o.value !== undefined ? ` value="${String(o.value).replace('.', ',')}"` : ''}${o.optional ? '' : ' required'}>${o.hint ? `<small>${esc(o.hint)}</small>` : ''}</label>`;
/** options: [value, label, set]; `set` fills other fields when the option is picked. */
export const select = (name, label, options, o = {}) => `<label${show(o)}><span>${esc(label)}</span><select${name ? ` name="${name}"` : ''}${o.preset ? ' data-preset' : ''}${o.switch ? ' data-switch' : ''}>${options.map(([v, t, set]) => `<option value="${esc(v)}"${set ? ` data-set="${esc(JSON.stringify(set))}"` : ''}${v === o.value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${o.hint ? `<small>${esc(o.hint)}</small>` : ''}</label>`;
export const hidden = (name, value) => `<input type="hidden" name="${name}" value="${value}">`;
export const row = (...f) => `<div class="zcalc__row">${f.join('')}</div>`;
export const form = (calc, title, fields, button) => `<section class="mtool"><h2>${esc(title)}</h2>
<form class="zcalc" data-calc="${calc}" novalidate><fieldset class="zinputs" disabled>
${fields.join('\n')}
<p class="bform__error" role="alert" hidden></p>
<button class="tbtn tbtn--big" type="submit">${esc(button)}</button>
</fieldset><noscript><p class="zcalc__hint">Hesap için tarayıcında JavaScript açık olmalı. Aşağıdaki tablolar onsuz da çalışır.</p></noscript></form>
<div class="bout mout" data-out aria-live="polite" tabindex="-1"></div></section>`;

// ---------- text ----------
const link = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
export const P = (...t) => t.map((x) => `<p>${link(x)}</p>`).join('\n');
export const UL = (items) => `<ul class="zlist">${items.map((i) => `<li>${link(i)}</li>`).join('')}</ul>`;
export const OL = (items) => `<ol class="msteps">${items.map((i) => `<li>${link(i)}</li>`).join('')}</ol>`;
export const H3 = (id, t) => `<h3 id="${id}">${esc(t)}</h3>`;
export const T = (cols, rows, wrap) => `<div class="btable${wrap ? ' btable--wrap' : ''}"><table><thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${link(String(c))}</td>` : `<th scope="row">${link(String(c))}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
export const sec = (id, title, html) => `<section class="dsec" id="${id}"><h2>${esc(title)}</h2>\n${html}\n</section>`;

export async function tool(o) {
  const k = KIND[o.kind], path = o.path;
  const c = crumbs('tr', [...(o.parent ? [o.parent] : []), [path, o.label]]);
  const others = [...(o.related || []), ...k.tools].filter(([u], i, all) => u !== path && all.findIndex(([x]) => x === u) === i);
  const body = `<div class="wrap wrap--narrow">
${c.html}
<header class="mhead"><h1>${rich(o.h1)}</h1><p class="lead">${esc(o.lead)}</p></header>
${o.forms.join('\n')}
<p class="zcalc__hint" style="margin-top:14px">Yazdıkların sunucumuza gönderilmez. Hesap bu cihazda yapılır.</p>
${o.sections.join('\n')}
<section class="dsec"><h2>Sık sorulanlar</h2><div class="tfaq">${o.faq.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${link(a)}</p></details>`).join('')}</div></section>
<nav class="dsec" aria-label="${esc(k.more)}"><h2>${esc(k.more)}</h2><ul class="dcards">${others.map(([u, t, s]) => `<li><a class="dcard" href="${u}"><span class="dcard__t">${esc(t)}</span><span class="dcard__s">${esc(s)}</span></a></li>`).join('')}</ul></nav>
${hook('tr', o.kind, `${o.kind}-tool`)}
</div>`;
  const clean = (s) => plain(s).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const schema = [c.schema,
    { '@type': 'WebApplication', name: plain(o.h1), url: site + path, description: o.description, applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, inLanguage: 'tr', datePublished: PUBLISHED, dateModified: o.modified || PUBLISHED, publisher: organization },
    { '@type': 'FAQPage', mainEntity: o.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: clean(a) } })) }];
  await write(path, page({ lang: 'tr', path, alt: { tr: path }, theme: 'guide', colors: k.colors, ogType: 'website', title: o.title, description: o.description, schema, body, data: o.data,
    nav: NAV, footTools: k.title, tools: [...k.tools.map(([u, t]) => [u, t]), ['/rehber/', 'Tüm rehberler']], disclaimer: k.disclaimer, ogImage: `${site}/assets/home/og-tr.png`,
    css: [`/assets/tools/birth-chart.css?v=1`, `/assets/tools/measure.css?v=${ASSET}`], scripts: [`${k.core}?v=${ASSET}`, `/assets/tools/measure.js?v=${ASSET}`] }));
  return path;
}
