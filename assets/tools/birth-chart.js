// Birth chart, Moon, Venus and Mars pages. The maths lives in birth-chart-core.js.
// Nothing typed here is sent anywhere; the fields are kept in sessionStorage so that the next page starts filled in.
(function () {
  'use strict';
  const B = window.BirthChart, form = document.querySelector('[data-birth]');
  if (!B || !form) return;
  const data = JSON.parse(document.querySelector('#tool-data').textContent);
  const f = form.elements, out = document.querySelector('[data-birth-out]'), error = form.querySelector('.bform__error');
  const clock = form.querySelector('[data-clock-choice]');
  const HOME_ZONE = 'Europe/Istanbul', KEY = 'chaput_birth';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sign = (id) => data.facts[id].n;
  const link = (id) => `<a href="${data.facts[id].u}">${esc(sign(id))}</a>`;
  const when = (ms, zone, o) => new Intl.DateTimeFormat('tr-TR', Object.assign({ timeZone: zone }, o)).format(ms);

  // ---------- form ----------
  form.querySelector('fieldset').disabled = false;
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { /* private mode */ }
  for (const k of ['d', 'm', 'y', 'time', 'city']) if (f[k] && saved[k]) { f[k].value = saved[k]; if (f[k].selectedIndex === -1) f[k].selectedIndex = 0; }
  if (f.unknown) { f.unknown.checked = !!saved.unknown; f.time.disabled = f.unknown.checked; }
  function fail(text, field) { error.textContent = text; error.hidden = false; field.focus(); }
  form.addEventListener('input', (e) => {
    error.hidden = true; out.replaceChildren();
    if (f.unknown) f.time.disabled = f.unknown.checked;
    if (clock && e.target !== f.occurrence) clock.hidden = true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = `${f.y.value}-${f.m.value}-${f.d.value}`;
    if (new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date) return fail('Bu ayda böyle bir gün yok. Doğum gününü kontrol et.', f.d);
    if (B.dayBounds(date, HOME_ZONE)[0] > Date.now()) return fail('Bu tarih henüz gelmedi. Doğum yılını kontrol et.', f.y);
    const keep = Object.assign(saved, { d: f.d.value, m: f.m.value, y: f.y.value });
    if (f.city) Object.assign(keep, { time: f.time.value, city: f.city.value, unknown: f.unknown.checked });
    try { sessionStorage.setItem(KEY, JSON.stringify(keep)); } catch (err) { /* private mode */ }

    const [lat, lon, zone] = f.city ? f.city.value.split(',') : [0, 0, HOME_ZONE];
    const [start, end] = B.dayBounds(date, zone);
    let ms = null;
    if (f.time && !f.unknown.checked) {
      const times = B.instants(date, f.time.value, zone);
      if (!times.length) return fail('Bu şehirde saatler o gün ileri alındı, bu saat hiç yaşanmadı. Doğum kaydındaki saati kontrol et.', f.time);
      if (times.length > 1 && clock.hidden) { clock.hidden = false; f.occurrence.focus(); return; }
      ms = times[times.length > 1 ? +f.occurrence.value : 0];
    }
    const o = { date, zone, start, end, ms, lat: +lat, lon: +lon };
    if (data.kind === 'chart') showChart(o); else showSign(data.kind, o);
    out.focus({ preventScroll: true });
    out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  // ---------- one planet ----------
  /** The sign at the given time, or every sign of that day when the time is unknown. */
  const signsOf = (body, o) => (o.ms !== null ? [{ sign: B.signOf(B.longitude(body, o.ms)) }] : B.signsBetween(body, o.start, o.end));
  function reading(body, id) {
    const t = data.text[body][id];
    if (typeof t === 'string') return `<p>${esc(t)}</p>`;
    return `<p>${esc(t[0])}</p><p><b>${body === 'mars' ? 'Kızınca' : 'Kalbini kazanan'}:</b> ${esc(t[1])}</p>`;
  }
  function showSign(body, o) {
    const list = signsOf(body, o), name = data.planet[body][0], of = { moon: 'Ay burcun', venus: 'Venüs burcun', mars: 'Mars burcun' }[body];
    const two = list.length > 1;
    const change = two ? `<p class="bwhen">${esc(name)} o gün burç değiştirdi. Değişim saati ${when(list[1].from, o.zone, { hour: '2-digit', minute: '2-digit' })}${body === 'moon' ? '' : ' (Türkiye saati)'}. Daha önce doğduysan ${esc(sign(list[0].sign))}, sonra doğduysan ${esc(sign(list[1].sign))}.</p>` : '';
    out.innerHTML = `<div class="zres"><h2>${of} ${two ? `${link(list[0].sign)} ya da ${link(list[1].sign)}` : link(list[0].sign)}</h2>${change}` +
      list.map((s) => (two ? `<h3>${esc(sign(s.sign))} ise</h3>` : '') + reading(body, s.sign)).join('') + '</div>' +
      `<div class="bacts"><a class="tbtn" href="${data.chartUrl}">Doğum haritamın tamamını gör</a><button type="button" class="tbtn tbtn--line" data-send>Arkadaşına gönder</button></div>`;
    send(two ? '' : `${of} ${sign(list[0].sign)}. Seninki ne?`);
  }
  function send(text) {
    out.querySelector('[data-send]').addEventListener('click', (e) => {
      const btn = e.currentTarget, url = location.origin + location.pathname;
      if (navigator.share) return navigator.share({ text: text || undefined, url }).catch(() => {});
      const label = btn.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText((text ? text + ' ' : '') + url) : Promise.reject()).then(() => { btn.textContent = 'Kopyalandı'; setTimeout(() => { btn.textContent = label; }, 1800); }, () => prompt('Linki kopyala:', url));
    });
  }

  // ---------- whole chart ----------
  function showChart(o) {
    const known = o.ms !== null;
    const c = B.chart(known ? o.ms : (o.start + o.end) / 2, known ? { lat: o.lat, lon: o.lon } : null);
    const point = Object.fromEntries(c.points.map((p) => [p.id, p]));
    // Without a birth time a planet may have changed signs during the day: name both.
    const both = {};
    if (!known) for (const p of c.points) { const s = signsOf(p.id, o); if (s.length > 1) both[p.id] = s.map((x) => x.sign); }
    const named = (id) => (both[id] ? both[id].map(link).join(' ya da ') : link(point[id].sign));
    const asc = known && B.signOf(c.houses.asc);
    const degree = (p) => { const m = Math.floor(p.degree * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };
    const row = (th, s, deg, house, note) => `<tr><th scope="row">${esc(th)}${note ? `<small>${note}</small>` : ''}</th><td>${s}</td>${known ? `<td>${deg}</td><td>${house}</td>` : ''}</tr>`;
    const count = { fire: 0, earth: 0, air: 0, water: 0 };
    B.PLANETS.forEach((id) => { count[data.facts[point[id].sign].el]++; });
    const most = Math.max(...Object.values(count)), top = Object.keys(count).filter((k) => count[k] === most).map((k) => data.elements[k].toLocaleLowerCase('tr'));
    const where = (p) => (known ? `<p>${p.house}. evde: ${esc(data.houses[p.house - 1][1])}.</p>` : '');
    const item = (title, html) => `<details class="faq-item"><summary>${title}</summary>${html}</details>`;
    const read = (id) => item(`${esc(data.planet[id][0])}: ${both[id] ? both[id].map((s) => esc(sign(s))).join(' ya da ') : esc(sign(point[id].sign))}`,
      `<p>${esc(data.planet[id][1])}</p>` + (data.text[id] ? (both[id] || [point[id].sign]).map((s) => (both[id] ? `<p><b>${esc(sign(s))} ise</b></p>` : '') + reading(id, s)).join('') : '') + where(point[id]));
    // The Moon moves up to 15° a day, so its angles need the birth time.
    const angles = c.aspects.filter((a) => known || (a.a !== 'moon' && a.b !== 'moon')).slice(0, 5);

    out.innerHTML = `<div class="zres"><h2>Haritan hazır</h2><dl class="zres__trio${known ? '' : ' zres__trio--two'}"><div><dt>Güneş</dt><dd>${named('sun')}</dd></div><div><dt>Ay</dt><dd>${named('moon')}</dd></div>${known ? `<div><dt>Yükselen</dt><dd>${link(asc)}</dd></div>` : ''}</dl>` +
      `<p>${known ? 'Güneş karakterini, Ay duygularını, yükselen de insanların seni ilk gördüğünde ne düşündüğünü anlatır.' : 'Doğum saati olmadan yükselen burç ve evler hesaplanamaz. Gezegenlerinin burçlarını aşağıda bulabilirsin.'}</p></div>` +
      `<div class="bcard bcard--wheel"><h3>Doğum haritan</h3>${wheel(c, known)}<p>${known ? 'Dış halkada burçlar, iç halkada 1’den 12’ye evler var. Ortadaki çizgiler, birbirini etkileyen gezegenleri bağlar.' : 'Dış halkada burçlar var. Ay ve hızlı gezegenler günün ortasına göre çizildi.'}</p></div>` +
      `<div class="bcard"><h3>Gezegenlerin</h3><div class="btable"><table><thead><tr><th scope="col">Gezegen</th><th scope="col">Burç</th>${known ? '<th scope="col">Derece</th><th scope="col">Ev</th>' : ''}</tr></thead><tbody>` +
      (known ? row('Yükselen', link(asc), degree({ degree: c.houses.asc % 30 }), 1) : '') +
      c.points.map((p) => row(data.planet[p.id][0], named(p.id), degree(p), p.house, p.retro ? 'geri hareketli' : '')).join('') +
      `</tbody></table></div>${c.points.some((p) => p.retro) ? '<p>Geri hareketli: Gezegen o gün Dünya’dan bakınca geriye gidiyor gibi görünüyordu. O konuyu daha çok kendi içinde düşündüğün söylenir.</p>' : ''}</div>` +
      `<div class="bcard"><h3>Ne anlatıyor?</h3><p>Merak ettiğine dokun, açıklaması açılsın.</p><div class="tfaq">` +
      (known ? item(`Yükselen: ${esc(sign(asc))}`, reading('rising', asc)) : '') + c.points.map((p) => read(p.id)).join('') + '</div></div>' +
      `<div class="bcard"><h3>Elementlerin</h3><div class="bbars">${Object.keys(count).map((k) => `<div><span>${esc(data.elements[k])}</span><i style="--n:${count[k]}"></i><b>${count[k]}</b></div>`).join('')}</div><p>10 gezegenin kaçının hangi elementte olduğunu gösterir. Sende en çok ${top.join(' ve ')} var.</p></div>` +
      (angles.length ? `<div class="bcard"><h3>En güçlü açıların</h3><ul class="basp">${angles.map((a) => `<li><b>${esc(data.planet[a.a][0])} ve ${esc(data.planet[a.b][0])}: ${esc(data.aspect[a.type][0].toLocaleLowerCase('tr'))}</b>Haritanda ${esc(data.aspect[a.type][1])}</li>`).join('')}</ul></div>` : '') +
      '<div class="bacts"><button type="button" class="tbtn" data-image>Haritamı resim olarak paylaş</button><button type="button" class="tbtn tbtn--line" data-send>Arkadaşına gönder</button></div>';
    send(known ? `Yükselenim ${sign(asc)} çıktı. Seninki ne?` : '');
    const trio = [['Güneş', both.sun || [point.sun.sign]], ['Ay', both.moon || [point.moon.sign]]].concat(known ? [['Yükselen', [asc]]] : []);
    out.querySelector('[data-image]').addEventListener('click', (e) => image(e.currentTarget, out.querySelector('.bwheel'), trio.map(([k, v]) => [k, v.map(sign).join(' / ')])));
  }

  // The wheel is drawn with words, not symbols. The ascendant is on the left and the signs run anticlockwise.
  function wheel(c, known) {
    const S = 400, C = S / 2, zero = known ? c.houses.asc : 0;
    const at = (lon, r) => { const a = (180 + lon - zero) * Math.PI / 180; return [+(C + r * Math.cos(a)).toFixed(2), +(C - r * Math.sin(a)).toFixed(2)]; };
    const line = (lon, r1, r2, attrs) => { const [x1, y1] = at(lon, r1), [x2, y2] = at(lon, r2); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`; };
    const INK = '#161412', LINE = '#d9cbb8', ACCENT = '#b4561c', FONT = 'font-family="Qanelas, -apple-system, Roboto, sans-serif"';
    const tint = { fire: '#f7d9c6', earth: '#e3e6cf', air: '#f8ebc9', water: '#d5e3ea' };
    let s = '';
    B.SIGNS.forEach((id, i) => {
      const [a, b] = [i * 30, i * 30 + 30], p = [at(a, 197), at(b, 197), at(b, 170), at(a, 170)];
      s += `<path d="M${p[0]}A197 197 0 0 0 ${p[1]}L${p[2]}A170 170 0 0 1 ${p[3]}Z" fill="${tint[data.facts[id].el]}" stroke="#fff" stroke-width="1.5"/>`;
      const mid = i * 30 + 15, [x, y] = at(mid, 183.5), up = B.norm(180 + mid - zero);
      // Text on the lower half is turned so that it never reads upside down.
      s += `<text x="${x}" y="${y}" transform="rotate(${(up < 180 ? 90 - up : 270 - up).toFixed(2)} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="13.5" font-weight="500" fill="${INK}" ${FONT}>${esc(sign(id))}</text>`;
    });
    s += `<circle cx="${C}" cy="${C}" r="170" fill="none" stroke="${LINE}"/><circle cx="${C}" cy="${C}" r="86" fill="none" stroke="${LINE}"/>`;
    if (known) {
      s += `<circle cx="${C}" cy="${C}" r="106" fill="none" stroke="${LINE}"/>`;
      c.houses.cusps.forEach((cusp, i) => {
        s += line(cusp, 86, 170, i % 3 ? `stroke="${LINE}"` : `stroke="${INK}" stroke-width="${i ? 1 : 2}"`);
        const width = B.norm(c.houses.cusps[(i + 1) % 12] - cusp), [x, y] = at(cusp + width / 2, 96);
        s += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="#6b6259" ${FONT}>${i + 1}</text>`;
      });
    }
    const planets = c.points.filter((p) => p.id !== 'node'), lonOf = Object.fromEntries(planets.map((p) => [p.id, p.lon]));
    c.aspects.forEach((a) => {
      if (a.type === 'conjunction' || (!known && (a.a === 'moon' || a.b === 'moon'))) return;
      const [x1, y1] = at(lonOf[a.a], 86), [x2, y2] = at(lonOf[a.b], 86), hard = a.type === 'square' || a.type === 'opposition';
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hard ? ACCENT : '#4f7f8c'}" stroke-width="1.2" opacity=".75"/>`;
    });
    // Names are written along the radius. Push neighbours apart until each has room, then point back to the true place.
    const labels = planets.map((p) => ({ name: data.planet[p.id][0], lon: p.lon, at: p.lon, color: INK }));
    if (known) labels.push({ name: 'Yükselen', lon: c.houses.asc, at: c.houses.asc, color: ACCENT, fixed: true });
    const ROOM = 7;
    for (let k = 0; k < 400; k++) {
      let moved = false;
      labels.sort((a, b) => a.at - b.at);
      labels.forEach((a, i) => {
        const b = labels[(i + 1) % labels.length], d = B.norm(b.at - a.at);
        if (a === b || d >= ROOM - 0.01) return;
        const push = (ROOM - d) / (a.fixed || b.fixed ? 1 : 2);
        if (!a.fixed) a.at = B.norm(a.at - push);
        if (!b.fixed) b.at = B.norm(b.at + push);
        moved = true;
      });
      if (!moved) break;
    }
    labels.forEach((l) => {
      const [x, y] = at(l.at, 160), [x1, y1] = at(l.lon, 170), [x2, y2] = at(l.at, 163), a = B.norm(180 + l.at - zero), left = a > 90 && a < 270;
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${l.color}" stroke-width="1.4"/>`;
      s += `<text x="${x}" y="${y}" transform="rotate(${(left ? 180 - a : -a).toFixed(2)} ${x} ${y})" text-anchor="${left ? 'start' : 'end'}" dominant-baseline="central" font-size="12.5" font-weight="500" fill="${l.color}" stroke="#fff" stroke-width="3" paint-order="stroke" ${FONT}>${esc(l.name)}</text>`;
    });
    const label = c.points.filter((p) => p.id !== 'node').map((p) => `${data.planet[p.id][0]} ${sign(p.sign)}`).join(', ');
    return `<svg class="bwheel" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" role="img" aria-label="Doğum haritası: ${esc(label)}">${s}</svg>`;
  }

  // ---------- picture (1080 × 1920) ----------
  function image(btn, svg, trio) {
    const label = 'Haritamı resim olarak paylaş';
    if (btn.file) return give(btn.file);
    btn.disabled = true; btn.textContent = 'Hazırlanıyor…';
    draw(svg, trio).then((blob) => {
      btn.file = new File([blob], 'dogum-haritam.png', { type: 'image/png' });
      btn.disabled = false; btn.textContent = label;
      return give(btn.file);
    }).catch(() => { btn.disabled = false; btn.textContent = 'Resim hazırlanamadı, tekrar dene'; });

    function give(file) {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        // Safari may refuse when drawing took too long after the tap; the picture is kept, so the next tap shares at once.
        return navigator.share({ files: [file] }).then(() => { btn.textContent = label; }, (err) => { btn.textContent = err && err.name === 'AbortError' ? label : 'Resim hazır, paylaşmak için dokun'; });
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return Promise.resolve();
    }
  }
  function draw(svg, trio) {
    const copy = svg.cloneNode(true), img = new Image();
    copy.setAttribute('width', 960); copy.setAttribute('height', 960);
    const fonts = document.fonts ? Promise.all(['300 100px Qanelas', '500 50px Qanelas'].map((x) => document.fonts.load(x, 'ığşç'))).catch(() => {}) : Promise.resolve();
    const ready = new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy)); });
    return Promise.all([fonts, ready]).then(() => new Promise((ok, no) => {
      const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
      canvas.width = 1080; canvas.height = 1920;
      const font = (w, s) => { c.font = `${w} ${s}px Qanelas, -apple-system, Roboto, sans-serif`; };
      c.fillStyle = '#F2E6D6'; c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = '#161412'; font(300, 110); c.fillText('Doğum haritam', 80, 330);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(540, 900, 500, 0, 7); c.fill();
      c.drawImage(img, 60, 420, 960, 960);
      const w = 920 / trio.length;
      trio.forEach(([k, v], i) => {
        c.fillStyle = '#6b6259'; font(500, 36); c.fillText(k, 80 + i * w, 1510);
        let size = 62; c.fillStyle = '#161412'; do { font(500, size); size -= 3; } while (c.measureText(v).width > w - 24 && size > 22);
        c.fillText(v, 80 + i * w, 1580);
      });
      c.fillStyle = '#b4561c'; font(500, 38); c.fillText('chaput.app/dogum-haritasi-hesaplama', 80, 1700);
      canvas.toBlob((blob) => (blob ? ok(blob) : no(new Error('empty picture'))), 'image/png');
    }));
  }

  // ---------- where the Moon is today ----------
  const now = document.querySelector('[data-moon-now]');
  if (now) {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_ZONE, t = Date.now();
    const list = B.signsBetween('moon', t, t + 3 * 86400000), day = { weekday: 'long', day: 'numeric', month: 'long' };
    now.querySelector('p').textContent = `Ay şu an ${sign(list[0].sign)} burcunda. ${sign(list[1].sign)} burcuna geçiş: ${when(list[1].from, zone, day)}, saat ${when(list[1].from, zone, { hour: '2-digit', minute: '2-digit' })}.`;
    now.hidden = false;
  }
})();
