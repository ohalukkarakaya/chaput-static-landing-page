// Zodiac facts, page addresses and cities shared by build-zodiac.mjs and build-birth-chart.mjs.
import { slugify, L } from './shared.mjs';

// Static facts: tropical dates (month, day of the first and last day), element, modality, ruler.
export const FACTS = {
  aries: { g: '♈', from: [3, 21], to: [4, 19], el: 'fire', mo: 'cardinal', pl: 'mars', tr: 'Koç', en: 'Aries' },
  taurus: { g: '♉', from: [4, 20], to: [5, 20], el: 'earth', mo: 'fixed', pl: 'venus', tr: 'Boğa', en: 'Taurus' },
  gemini: { g: '♊', from: [5, 21], to: [6, 20], el: 'air', mo: 'mutable', pl: 'mercury', tr: 'İkizler', en: 'Gemini' },
  cancer: { g: '♋', from: [6, 21], to: [7, 22], el: 'water', mo: 'cardinal', pl: 'moon', tr: 'Yengeç', en: 'Cancer' },
  leo: { g: '♌', from: [7, 23], to: [8, 22], el: 'fire', mo: 'fixed', pl: 'sun', tr: 'Aslan', en: 'Leo' },
  virgo: { g: '♍', from: [8, 23], to: [9, 22], el: 'earth', mo: 'mutable', pl: 'mercury', tr: 'Başak', en: 'Virgo' },
  libra: { g: '♎', from: [9, 23], to: [10, 22], el: 'air', mo: 'cardinal', pl: 'venus', tr: 'Terazi', en: 'Libra' },
  scorpio: { g: '♏', from: [10, 23], to: [11, 21], el: 'water', mo: 'fixed', pl: 'pluto', tr: 'Akrep', en: 'Scorpio' },
  sagittarius: { g: '♐', from: [11, 22], to: [12, 21], el: 'fire', mo: 'mutable', pl: 'jupiter', tr: 'Yay', en: 'Sagittarius' },
  capricorn: { g: '♑', from: [12, 22], to: [1, 19], el: 'earth', mo: 'cardinal', pl: 'saturn', tr: 'Oğlak', en: 'Capricorn' },
  aquarius: { g: '♒', from: [1, 20], to: [2, 18], el: 'air', mo: 'fixed', pl: 'uranus', tr: 'Kova', en: 'Aquarius' },
  pisces: { g: '♓', from: [2, 19], to: [3, 20], el: 'water', mo: 'mutable', pl: 'neptune', tr: 'Balık', en: 'Pisces' },
};
export const IDS = Object.keys(FACTS);
export const WORD = {
  tr: { fire: 'Ateş', earth: 'Toprak', air: 'Hava', water: 'Su', cardinal: 'Öncü', fixed: 'Sabit', mutable: 'Değişken', mars: 'Mars', venus: 'Venüs', mercury: 'Merkür', moon: 'Ay', sun: 'Güneş', pluto: 'Plüton', jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün' },
  en: { fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water', cardinal: 'Cardinal', fixed: 'Fixed', mutable: 'Mutable', mars: 'Mars', venus: 'Venus', mercury: 'Mercury', moon: 'Moon', sun: 'Sun', pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' },
};
export const MONTHS = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

export const BASE = { tr: '/burclar/', en: '/en/zodiac/' };
export const PAIRS = { tr: '/burc-uyumu/', en: '/en/zodiac-compatibility/' };
export const RISING = { tr: '/yukselen-burc-hesaplama/', en: '/en/rising-sign-calculator/' };
export const FIND = { tr: '/hangi-burc/', en: '/en/what-is-my-zodiac-sign/' };
export const signUrl = (lang, id) => `${BASE[lang]}${lang === 'tr' ? slugify(`${FACTS[id].tr} burcu`) : id}/`;
// Turkish only.
export const CHART = '/dogum-haritasi-hesaplama/';
export const MOON = '/ay-burcu-hesaplama/';
export const VENUS = '/venus-burcu-hesaplama/';
export const MARS = '/mars-burcu-hesaplama/';
/** Footer links of the Turkish zodiac pages. */
export const ZODIAC_TOOLS = [...L.tr.tools, [CHART, 'Doğum haritası hesaplama'], [MOON, 'Ay burcu hesaplama'], [VENUS, 'Venüs burcu hesaplama'], [MARS, 'Mars burcu hesaplama']];

// Cities for the rising sign: [name, lat, lon, IANA time zone]. Turkey's 81 provinces, then world cities.
export const TR_CITIES = 'Adana 37.00 35.32|Adıyaman 37.76 38.28|Afyonkarahisar 38.76 30.54|Ağrı 39.72 43.05|Aksaray 38.37 34.03|Amasya 40.65 35.83|Ankara 39.93 32.86|Antalya 36.90 30.70|Ardahan 41.11 42.70|Artvin 41.18 41.82|Aydın 37.84 27.84|Balıkesir 39.65 27.88|Bartın 41.63 32.34|Batman 37.88 41.13|Bayburt 40.26 40.23|Bilecik 40.14 29.98|Bingöl 38.88 40.50|Bitlis 38.40 42.11|Bolu 40.74 31.61|Burdur 37.72 30.29|Bursa 40.19 29.06|Çanakkale 40.15 26.41|Çankırı 40.60 33.62|Çorum 40.55 34.95|Denizli 37.78 29.09|Diyarbakır 37.91 40.24|Düzce 40.84 31.16|Edirne 41.68 26.56|Elazığ 38.67 39.22|Erzincan 39.75 39.49|Erzurum 39.90 41.27|Eskişehir 39.78 30.52|Gaziantep 37.07 37.38|Giresun 40.91 38.39|Gümüşhane 40.46 39.48|Hakkari 37.58 43.74|Hatay 36.20 36.16|Iğdır 39.92 44.05|Isparta 37.76 30.55|İstanbul 41.01 28.98|İzmir 38.42 27.14|Kahramanmaraş 37.58 36.94|Karabük 41.20 32.62|Karaman 37.18 33.22|Kars 40.60 43.10|Kastamonu 41.38 33.78|Kayseri 38.73 35.49|Kırıkkale 39.85 33.51|Kırklareli 41.73 27.22|Kırşehir 39.15 34.16|Kilis 36.72 37.12|Kocaeli 40.77 29.94|Konya 37.87 32.48|Kütahya 39.42 29.98|Malatya 38.35 38.31|Manisa 38.61 27.43|Mardin 37.31 40.74|Mersin 36.81 34.64|Muğla 37.22 28.36|Muş 38.75 41.49|Nevşehir 38.62 34.71|Niğde 37.97 34.68|Ordu 40.98 37.88|Osmaniye 37.07 36.25|Rize 41.02 40.52|Sakarya 40.69 30.44|Samsun 41.29 36.33|Siirt 37.93 41.94|Sinop 42.03 35.15|Sivas 39.75 37.02|Şanlıurfa 37.16 38.79|Şırnak 37.52 42.46|Tekirdağ 40.98 27.51|Tokat 40.31 36.55|Trabzon 41.00 39.72|Tunceli 39.11 39.55|Uşak 38.68 29.41|Van 38.50 43.38|Yalova 40.65 29.27|Yozgat 39.82 34.81|Zonguldak 41.45 31.79'
  .split('|').map((s) => { const p = s.split(' '); return [p[0], +p[1], +p[2], 'Europe/Istanbul']; });
export const WORLD = [
  ['Amsterdam', 52.37, 4.9, 'Europe/Amsterdam'], ['Athens', 37.98, 23.73, 'Europe/Athens'], ['Baku', 40.41, 49.87, 'Asia/Baku'], ['Berlin', 52.52, 13.4, 'Europe/Berlin'],
  ['Brussels', 50.85, 4.35, 'Europe/Brussels'], ['Chicago', 41.88, -87.63, 'America/Chicago'], ['Copenhagen', 55.68, 12.57, 'Europe/Copenhagen'], ['Dubai', 25.2, 55.27, 'Asia/Dubai'],
  ['Dublin', 53.35, -6.26, 'Europe/Dublin'], ['Frankfurt', 50.11, 8.68, 'Europe/Berlin'], ['Helsinki', 60.17, 24.94, 'Europe/Helsinki'], ['Hamburg', 53.55, 9.99, 'Europe/Berlin'],
  ['Köln', 50.94, 6.96, 'Europe/Berlin'], ['Lefkoşa', 35.19, 33.36, 'Asia/Nicosia'], ['London', 51.51, -0.13, 'Europe/London'], ['Los Angeles', 34.05, -118.24, 'America/Los_Angeles'],
  ['Madrid', 40.42, -3.7, 'Europe/Madrid'], ['Melbourne', -37.81, 144.96, 'Australia/Melbourne'], ['Mexico City', 19.43, -99.13, 'America/Mexico_City'], ['Moscow', 55.76, 37.62, 'Europe/Moscow'],
  ['München', 48.14, 11.58, 'Europe/Berlin'], ['New York', 40.71, -74.01, 'America/New_York'], ['Oslo', 59.91, 10.75, 'Europe/Oslo'], ['Paris', 48.86, 2.35, 'Europe/Paris'],
  ['Reykjavík', 64.15, -21.94, 'Atlantic/Reykjavik'], ['Rome', 41.9, 12.5, 'Europe/Rome'], ['San Francisco', 37.77, -122.42, 'America/Los_Angeles'], ['Stockholm', 59.33, 18.07, 'Europe/Stockholm'],
  ['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Tbilisi', 41.72, 44.79, 'Asia/Tbilisi'], ['Tokyo', 35.68, 139.69, 'Asia/Tokyo'], ['Toronto', 43.65, -79.38, 'America/Toronto'],
  ['Vienna', 48.21, 16.37, 'Europe/Vienna'], ['Zürich', 47.38, 8.54, 'Europe/Zurich'],
];

const TR_NAMES = { Athens: 'Atina', Baku: 'Bakü', Brussels: 'Brüksel', Copenhagen: 'Kopenhag', London: 'Londra', Moscow: 'Moskova', Rome: 'Roma', Tbilisi: 'Tiflis', Vienna: 'Viyana', Zürich: 'Zürih', München: 'Münih', Sydney: 'Sidney', 'Mexico City': 'Meksiko', Reykjavík: 'Reykjavik' };
/** <optgroup>s for the birth city field, Turkey first on Turkish pages. */
export function cityOptions(lang) {
  const world = lang === 'tr' ? WORLD.map(([n, ...rest]) => [TR_NAMES[n] || n, ...rest]).sort((a, b) => a[0].localeCompare(b[0], 'tr')) : WORLD;
  const groups = lang === 'tr' ? [['Türkiye', TR_CITIES], ['Dünya', world]] : [['World', world], ['Turkey', TR_CITIES]];
  const def = lang === 'tr' ? 'İstanbul' : 'London';
  return groups.map(([g, list]) => `<optgroup label="${g}">${list.map(([n, la, lo, tz]) => `<option value="${la},${lo},${tz}"${n === def ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');
}
