// The rising calculator uses the local MIT-licensed Astronomy Engine bundle.
// No form values leave this page.
(() => {
  // Both the published snapshot and the live tabs select from the same editorial pool.
  function dailyReading(data, sign, day) {
    const signs = Object.keys(data.facts);
    const index = signs.indexOf(sign);
    const pick = (items, offset) => items[(day + index * 17 + offset) % items.length];
    const topics = [data.element, 'friends', 'love', 'work'].map((topic, i) => [pick(data.pool[topic], i * 7)]);
    topics[0].push(pick(data.pool.self, 3));
    return { topics, color: pick(data.colors, 0), number: (day + index) % 9 + 1,
      tip: pick(data.pool.tip, 11), match: pick(signs, 7) };
  }
  if (typeof document === 'undefined') {
    module.exports = dailyReading;
    return;
  }

  const data = JSON.parse(document.querySelector('#tool-data').textContent);
  const tr = document.documentElement.lang === 'tr';
  const ids = Object.keys(data.facts || {});
  const element = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function signLink(id, url) {
    const a = element('a', data.facts[id].n);
    a.href = url || data.facts[id].u;
    return a;
  }
  const finder = document.querySelector('[data-zfind]');
  if (finder) {
    const { m, d } = finder.elements;
    function limitDays() {
      const last = new Date(2000, Number(m.value), 0).getDate();
      for (const opt of d.options) opt.disabled = Number(opt.value) > last;
      if (Number(d.value) > last) d.value = String(last);
    }
    m.addEventListener('change', limitDays);
    finder.addEventListener('submit', event => {
      event.preventDefault();
      const md = Number(m.value) * 100 + Number(d.value);
      const starts = id => data.facts[id].from[0] * 100 + data.facts[id].from[1];
      const id = ids.filter(id => starts(id) <= md).sort((a,b) => starts(b) - starts(a))[0] || 'capricorn';
      const fact = data.facts[id];
      // January belongs to the end of the Capricorn season that began in December.
      const seasonal = v => id === 'capricorn' && v < 200 ? v + 1200 : v;
      const decan = fact.cuts.filter(cut => seasonal(md) >= seasonal(cut)).length;
      const out = finder.querySelector('[data-zout]');
      out.className = 'zres';
      const heading = element('h2');
      heading.append(signLink(id));
      out.replaceChildren(heading, element('p', fact.decans[decan]));
    });
  }
  const picker = document.querySelector('[data-zpair]');
  picker?.addEventListener('submit', event => {
    event.preventDefault();
    const a = picker.elements.a.value, b = picker.elements.b.value;
    location.assign(data.pairs.find(p => (p.a === a && p.b === b) || (p.a === b && p.b === a)).u);
  });

  const daily = document.querySelector('[data-zdaily]');
  if (daily) {
    const today = new Date();
    const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000;
    const sign = daily.dataset.zdaily;
    const reading = dailyReading(data, sign, day);
    const date = daily.querySelector('[data-zdate]');
    date.dateTime = new Date(day * 86400000).toISOString().slice(0, 10);
    date.textContent = today.toLocaleDateString(tr ? 'tr-TR' : 'en-GB', { dateStyle: 'long' });
    daily.querySelector('[role=tablist]').hidden = false;
    const body = daily.querySelector('.zdaily__body');
    body.setAttribute('role','tabpanel');
    body.id = 'daily-reading';
    const tabs = data.tabs.map((label, i) => {
      const btn = element('button', label);
      btn.type = 'button';
      btn.id = 'daily-tab-' + i;
      btn.setAttribute('role','tab');
      btn.setAttribute('aria-controls', body.id);
      btn.onclick = () => select(i);
      btn.onkeydown = event => {
        const to = { ArrowRight: (i+1)%4, ArrowLeft: (i+3)%4, Home: 0, End: 3 }[event.key];
        if (to === undefined) return;
        event.preventDefault(); tabs[to].focus(); select(to);
      };
      daily.querySelector('[role=tablist]').append(btn);
      return btn;
    });
    function select(i) {
      tabs.forEach((b,j) => { b.setAttribute('aria-selected', String(i===j)); b.tabIndex = i===j ? 0 : -1; });
      body.setAttribute('aria-labelledby', tabs[i].id);
      body.replaceChildren(...reading.topics[i].map(text => element('p', text)));
    }
    select(0);
    const values = [reading.color, reading.number, reading.tip, signLink(reading.match, data.facts[reading.match].pair)];
    data.labels.forEach((label,i) => {
      const row = element('div'), dd = element('dd');
      dd.append(values[i]);
      row.append(element('dt',label),dd); daily.querySelector('.zdaily__meta').append(row);
    });
  }

  // Try the civil UTC offsets on each side of the submitted local time. Round-trip
  // candidates through IANA history to distinguish skipped and repeated clock hours.
  function instants(date, time, zone) {
    const target = Date.parse(date + 'T' + time + ':00Z');
    const fmt = new Intl.DateTimeFormat('en-GB', {timeZone: zone, year:'numeric', month:'2-digit',
      day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'});
    function wall(ms) {
      const p = Object.fromEntries(fmt.formatToParts(ms).map(v => [v.type,v.value]));
      return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
    }
    const matches = new Set();
    for (const shift of [-86400000, 0, 86400000]) {
      const probe = target + shift;
      const utc = target - (wall(probe) - probe);
      if (wall(utc) === target) matches.add(utc);
    }
    return [...matches].sort((a,b) => a-b);
  }
  const rising = document.querySelector('[data-zrising]');
  if (!rising || !window.Astronomy) return;
  const out = document.querySelector('[data-zrising-out]');
  const fields = rising.elements;
  const clock = rising.querySelector('[data-clock-choice]');
  const now = new Date();
  fields.date.max = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  rising.querySelector('fieldset').disabled = false;
  rising.addEventListener('input', event => {
    out.replaceChildren(); out.className = '';
    if (event.target !== fields.occurrence) {
      clock.hidden = true; fields.occurrence.replaceChildren();
    }
  });
  rising.addEventListener('submit', event => {
    event.preventDefault();
    const [lat, lon, zone] = fields.city.value.split(',');
    const times = instants(fields.date.value, fields.time.value, zone);
    out.className = 'zres';
    if (!times.length) {
      out.textContent = tr ? 'Bu şehirde saatler o gün ileri alındı. Bu saat yaşanmadı. Doğum kaydındaki saati kontrol et.' : 'The clocks moved forward in this city. This local time was skipped. Check the time on your birth record.';
      return;
    }
    if (times.length === 2 && clock.hidden) {
      const prompt = tr ? 'Bu saat o gün iki kez yaşandı. İlkini veya ikincisini seç.' : 'This hour occurred twice. Choose the first or second occurrence.';
      fields.occurrence.replaceChildren(new Option(tr ? 'İlk saat' : 'First occurrence','0'), new Option(tr ? 'İkinci saat' : 'Second occurrence','1'));
      clock.hidden = false; out.textContent = prompt; fields.occurrence.focus(); return;
    }
    const when = new Astronomy.AstroTime(new Date(times[Number(fields.occurrence.value) || 0]));
    const rad = Math.PI / 180;
    const theta = (Astronomy.SiderealTime(when)*15 + Number(lon))*rad;
    const tilt = Astronomy.e_tilt(when).tobl*rad;
    const asc = Math.atan2(Math.cos(theta), -(Math.sin(theta)*Math.cos(tilt) + Math.tan(Number(lat)*rad)*Math.sin(tilt))) / rad;
    const signs = [Astronomy.SunPosition(when).elon, Astronomy.EclipticGeoMoon(when).lon, asc].map(v => ids[Math.floor(((v%360+360)%360)/30)]);
    const labels = tr ? ['Güneş burcu','Ay burcu','Yükselen'] : ['Sun sign','Moon sign','Rising sign'];
    const dl = element('dl'); dl.className = 'zres__trio';
    signs.forEach((id,i) => {
      const row = element('div'), dd = element('dd'); dd.append(signLink(id)); row.append(element('dt',labels[i]),dd); dl.append(row);
    });
    out.replaceChildren(element('h2',tr ? 'Doğduğun anda' : 'At the moment of your birth'),dl,element('p',data.risingText[signs[2]]),element('p',data.moonText[signs[1]]));
  });
})();
