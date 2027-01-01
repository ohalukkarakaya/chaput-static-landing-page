// Forms of the size and knitting calculators. The maths lives in size-core.js and knit-core.js.
// Nothing typed here is sent or stored anywhere.
(function () {
  'use strict';
  const S = window.SizeCore, K = window.KnitCore;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n, d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d === undefined ? 1 : d }).format(n);
  const head = (title, ...text) => `<div class="zres"><h2>${title}</h2>${text.filter(Boolean).map((t) => `<p>${t}</p>`).join('')}</div>`;
  const card = (title, html) => `<section class="bcard"><h3>${esc(title)}</h3>${html}</section>`;
  const p = (t) => `<p>${t}</p>`;
  const table = (cols, rows) => `<div class="btable"><table><thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const list = (items) => `<ol class="msteps">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
  const fail = (text, name) => { const e = new Error(text); e.field = name; throw e; };

  // ---------- sizes ----------
  const abroadTable = (a) => table(['Ülke', 'Etikette yazan'], [['Türkiye, Almanya', a.eu], ['Fransa, İspanya, Belçika', a.fr], ['İtalya', a.it], ['İngiltere', a.uk], ['ABD', a.us]]) + p('E ve üstü kaplarda harfler markaya göre değişir. Yurt dışı siteden alırken o sitenin kendi tablosuna da bak.');
  const sisterText = (s) => [s.tighter && `<b>${s.tighter}</b>: kabı benzer, çevresi daha dar. Sütyenin sırtı yukarı kayıyorsa bunu dene.`, s.looser && `<b>${s.looser}</b>: kabı benzer, çevresi daha geniş. Kap iyi oturuyor ama alt bant sıkıyorsa bunu dene.`].filter(Boolean).map(p).join('');
  const brandCup = (c) => (Array.isArray(c) ? c.join(' ile ') + (c.length > 1 ? ' sınırı' : '') : c === 'small' ? 'tablodaki en küçük kaptan küçük' : 'tablodaki en büyük kaptan büyük');
  const RUN = {
    bra(v) {
      const r = S.bra(v.under, v.bust);
      if (r.error === 'order') fail('Göğüs ölçün, göğüs altı ölçünden büyük olmalı. İki ölçünün yeri karışmış olabilir.', 'bust');
      if (r.error === 'band') fail('Bu hesap göğüs altı 58 ile 127 cm arası için çalışıyor. Mezuranın düz durduğunu kontrol edip yeniden ölç.', 'under');
      if (r.error === 'small') return head(`${r.band} beden, <em>AA’dan küçük kap</em>`, `İki ölçün arasındaki fark ${num(r.diff)} cm. Standart tablo 10 cm farkla başlıyor. Kapsız bir bralet ya da ${r.band} AA denemek iyi bir başlangıç olur.`);
      if (r.error === 'large') return head(`${r.band} beden, <em>H’den büyük kap</em>`, `İki ölçün arasındaki fark ${num(r.diff)} cm. Standart tablo 28 cm farkta bitiyor. Geniş kap aralığı olan bir markanın kendi tablosuna bakman ve mümkünse mağazada denemen daha doğru olur.`);
      return head(`Başlangıç bedenin <em>${r.band}${r.cup}</em>`,
        `Göğüs altın ${num(v.under)} cm, farkın ${num(r.diff)} cm. Bu sonuç Avrupa beden standardına göre. Denemeye bu bedenle başla.`,
        r.border && `Farkın tam ${r.border[0]} ile ${r.border[1]} kabın sınırında. İkisini de dene.`,
        r.edge && `Göğüs altı ölçün ${r.band} bedenin sınırında. Bant sıkı ya da bol gelirse ${r.edge} bedene de bak.`)
        + card('Aynı ölçüyle markalarda', table(['Marka', 'Kap harfi'], r.brands.map((b) => [b.name, brandCup(b.cup)])) + p('Markaların kendi sayfalarındaki tablolara göre. Harf değişiyor çünkü kapların başladığı ölçü her markada aynı değil.'))
        + card('Çapraz bedenlerin', sisterText(r.sisters)) + card('Yurt dışında karşılığı', abroadTable(r.abroad));
    },
    bralabel(v) {
      const r = S.braLabel(+v.band, v.cup);
      return head(`<em>${v.band}${v.cup}</em> şu ölçüler için`, `Göğüs altı ${r.under[0]}–${r.under[1]} cm. Göğüs altı tam ${v.band} cm ise göğüs çevresi ${r.bust[0]}–${r.bust[1]} cm. Aradaki fark ${r.diff[0]}–${r.diff[1]} cm.`, 'Avrupa beden standardına göre. Bazı markalar aynı harfi 2 cm daha küçük farktan başlatıyor.')
        + card('Çapraz bedenleri', sisterText(r.sisters)) + card('Yurt dışında karşılığı', abroadTable(r.abroad));
    },
    clothes(v) {
      const kind = v.kind, m = { waist: v.waist, hip: v.hip, bust: v.bust };
      let note = '';
      if (kind !== 'bottom' && !m.bust) {
        if (!v.band || !v.cup) fail('Göğüs çevreni yaz ya da sütyen bedenini seç.', 'bust');
        const b = S.bustFromBra(+v.band, v.cup); m.bust = b.mid;
        note = `${v.band}${v.cup} için göğüs çevresini yaklaşık ${b.lo}–${b.hi} cm aldık. Mezurayla ölçersen sonuç daha doğru olur.`;
      }
      if (kind === 'bottom' && !m.waist && !m.hip) fail('Bel ya da basen ölçünü yaz.', 'waist');
      const names = { bust: 'göğüs', waist: 'bel', hip: 'basen' };
      const at = (rows, a) => (a.out === 'small' ? 'tablonun altında' : a.out ? 'tablonun üstünde' : a.next !== undefined && rows[a.next].size !== rows[a.i].size ? `${rows[a.i].size} ile ${rows[a.next].size} arası` : rows[a.i].size);
      const eu = (rows, a) => { if (a.out) return ''; const x = [rows[a.i], a.next !== undefined && rows[a.next]].filter((r) => r && r.eu).map((r) => r.eu); return x.length ? `<small>${[...new Set(x)].join(' ile ')} beden</small>` : ''; };
      let uneven = null;
      const rows = S.BRANDS.map((b) => {
        const r = S.clothes(kind, m, b.rows); if (r.uneven && !uneven) uneven = r;
        return [`${esc(b.name)}${b.note ? `<small>${esc(b.note)}</small>` : ''}`, at(b.rows, r.lead.at) + eu(b.rows, r.lead.at), r.each.map((e) => `${names[e.key]}: ${at(b.rows, e.at)}`).join('<br>')];
      });
      const sizes = [...new Set(rows.map((r) => r[1].replace(/<small>.*/, '')))];
      let html = head(sizes.length === 1 ? `Dört markada da <em>${sizes[0]}</em>` : 'Bedenin <em>markaya göre değişiyor</em>',
        { top: 'Üst giyimde göğüs ölçüne baktık.', bottom: 'Alt giyimde bel ve basenden büyük bedeni isteyene göre seçtik.', dress: 'Elbisede en büyük bedeni isteyen ölçüne göre seçtik.' }[kind], note)
        + card('Marka marka bedenin', (kind === 'top' ? table(['Marka', 'Beden'], rows.map((r) => r.slice(0, 2))) : table(['Marka', 'Beden', 'Ölçülerinin yeri'], rows)) + p('İki beden arasındaysan dar kesimde büyüğünü, bol ya da esnek kumaşta küçüğünü al.'));
      if (uneven) html += card('Ölçülerin farklı bedenlere düşüyor', p(kind === 'bottom' ? 'En geniş yerine göre al. Bel bol gelirse terzide daraltmak, dar gelen baseni genişletmekten kolaydır.' : 'En geniş yerine göre al. Bol kalan yeri terzi daraltabilir. Üstü ve altı ayrı satılan takımlar ya da esnek kumaşlar da işini kolaylaştırır.'));
      if (kind === 'bottom') {
        const r = S.clothes('bottom', m, S.JEANS);
        html += card('Kot pantolonda', table(['Marka', 'Kot bedeni', 'Ölçülerinin yeri'], [['Mavi', at(S.JEANS, r.lead.at) + eu(S.JEANS, r.lead.at), r.each.map((e) => `${names[e.key]}: ${at(S.JEANS, e.at)}`).join('<br>')]]));
      }
      return html;
    },
    outfit(v) {
      const o = JSON.parse(document.querySelector('#tool-data').textContent).outfits[v.outfit];
      const more = v.support === 'more';
      return head(`${esc(o.name)} için: <em>${esc(more ? o.more[0] : o.pick[0])}</em>`, esc(more ? o.more[1] : o.pick[1]))
        + card('Alırken bak', `<ul class="zlist">${o.check.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`) + card('Yedek çözüm', p(esc(o.backup)));
    },

    // ---------- knitting ----------
    cast(v) {
      if (v.product === 'hirka' && v.band >= (v.around + v.ease) / 2) fail('Düğme bandı, ön parçadan geniş olamaz.', 'band');
      const r = K.castOn(v.product, Object.assign({ repeat: 1, edge: 0 }, v));
      const first = r.pieces[0], same = r.pieces.length > 1 && r.pieces.every((x) => x.n === first.n);
      return head(same ? `Her parçaya <em>${first.n} ilmek</em>` : r.pieces.map((x) => `${esc(x.name)}: <em>${x.n} ilmek</em>`).join('<br>'),
        r.rows && `Yazdığın boy için yaklaşık ${r.rows} sıra ör.`,
        v.product === 'hirka' ? 'Düğme bandı bu sayıya dahil değil, sonradan örülür.' : '')
        + card('Hesabın', table(['Parça', 'İstenen en', 'İlmek', 'Çıkacak en'], r.pieces.map((x) => [esc(x.name), `${num(x.want)} cm`, x.n, `${num(x.cm)} cm`])) + p(`Örneğinde 10 cm’de ${num(v.sts)} ilmek var. ${v.repeat > 1 ? `Sayı, ${num(v.repeat, 0)} ilmeklik desene${v.edge ? ` ve ${num(v.edge, 0)} kenar ilmeğine` : ''} göre yuvarlandı.` : { bere: 'Düz örüp dikeceksen 2 ilmek ekle.', atki: '' }[v.product] ?? 'Parçaları dikeceksen her iki kenara birer ilmek ekle.'}`));
    },
    baby(v) {
      if (v.neck >= v.chest) fail('Yaka çevresi göğüsten küçük olmalı.', 'neck');
      const y = K.yoke(Object.assign({ under: 2.5, sleeveEase: 4 }, v)), r = y.raglan, vest = v.kind === 'yelek';
      const split = `Gövde ve kolları ayır: ön ${y.front}, kol ${y.sleeve}, arka ${y.back}, kol ${y.sleeve}, ön ${y.front}. ${vest ? 'Kol ilmeklerini kes.' : 'Kol ilmeklerini yedek ipe al.'} Her iki kol altına ${y.under} yeni ilmek ekle.`;
      const bodyStep = `Gövdede ${y.body} ilmek olur (${num(y.bodyCm)} cm). Kol altından ${y.bodyRows} sıra örüp bitir.`;
      const sleeveStep = vest ? '' : `Kol için yedekteki ${y.sleeve} ilmeği al, kol altından ${y.under} ilmek çıkar: ${y.sleeveRound} ilmek (${num(y.sleeveCm)} cm).`;
      let steps, title;
      if (v.way === 'reglan') {
        if (r.steps < 3) fail('Bu yaka ölçüsüyle artırma yapacak yer kalmıyor. Yaka çevresini küçült.', 'neck');
        title = `Yakadan <em>${r.cast} ilmek</em> başla`;
        steps = [`${r.cast} ilmek at. Yaka lastiği öreceksen şimdi ör.`, `İlmekleri işaretle: ön ${r.neck.front}, kol ${r.neck.sleeve}, arka ${r.neck.back}, kol ${r.neck.sleeve}, ön ${r.neck.front}.`,
          `Her 2 sırada bir, dört işaretin iki yanında birer ilmek artır. Her artırma sırasında 8 ilmek eklenir. Bunu ${r.steps} kez yap (${r.rows} sıra, ${num(r.cm)} cm).`,
          r.plain ? `Kol evi derinliği için ${r.plain} sıra daha düz ör. Toplam ${y.depthRows} sıra olur.` : '', split, bodyStep, sleeveStep];
      } else {
        title = `Yakadan <em>${y.plain.cast} ilmek</em> başla`;
        const sp = (s) => (s.k === 0 ? 'her ilmekte bir artır' : s.more === 0 ? `her ${s.k} ilmekte bir artır` : s.a === 0 ? `her ${s.k + 1} ilmekte bir artır` : `${s.a} kez ${s.k} ilmekte bir, ${s.more} kez ${s.k + 1} ilmekte bir artır`);
        steps = [`${y.plain.cast} ilmek at. Yaka lastiği öreceksen şimdi ör.`, ...y.plain.rounds.map((x) => `${x.at}. sırada ${x.inc} ilmek artır: ${sp(x.spread)}. Toplam ${x.to} ilmek olur.`), `Roba ${y.depthRows} sıra olana kadar düz ör.`, split, bodyStep, sleeveStep];
      }
      return head(title, `Kol altına kadar ${num(v.depth)} cm, yani ${y.depthRows} sıra roba öreceksin.`, v.way === 'reglan' && r.over ? `Artırmalar robadan ${num(r.cm - v.depth)} cm uzun sürüyor. Yaka çevresini büyüt ya da roba boyunu uzat.` : '')
        + card('Sıra sıra', list(steps.filter(Boolean))) + card('Başlamadan', p('Sayılara düğme bandı dahil değil. Bandı birlikte öreceksen her iki öne de bant ilmeklerini ekle ve artırmalarda bu ilmekleri sayma.'));
    },
    blanket(v) {
      const motif = v.way === 'motif';
      if (motif && !v.motif) fail('Bir motifin kenarını cm olarak yaz.', 'motif');
      if (!motif && (!v.sts || !v.rows)) fail('10 cm’deki ilmek ve sıra sayını yaz.', v.sts ? 'rows' : 'sts');
      const r = K.blanket(v);
      const yarn = r.grams ? card('Ne kadar ip', p(`Yaklaşık <b>${num(r.grams, 0)} gram</b>${r.balls ? `, yani <b>${r.balls} yumak</b>` : ''}. Hesaba yüzde 10 fazlası eklendi. Kenar suyu ve püskül için ayrıca ip ayır.`) + p('İpin hepsini aynı anda ve aynı parti numarasından al. Sonradan alınan yumağın tonu tutmayabilir.')) : card('Ne kadar ip', p(motif ? 'İp miktarı için bir motifi mutfak terazisinde tart ve gramını yaz.' : 'İp miktarı için 10 x 10 cm örneğini mutfak terazisinde tart ve gramını yaz.'));
      return (motif ? head(`<em>${r.count} motif</em> yap`, `Eninde ${r.x}, boyunda ${r.y} motif. Battaniye ${num(r.w)} x ${num(r.h)} cm çıkar.`) : head(`<em>${r.n} ilmek</em> başla, ${r.rows} sıra ör`, `Battaniye yaklaşık ${num(r.w)} x ${num(r.h)} cm çıkar.`)) + yarn;
    },
    shaping(v) {
      if (v.cross >= v.width) fail('Omuzdan omuza ölçü, parçanın eninden küçük olmalı.', 'cross');
      const r = K.shaping(v);
      if (r.error) fail('Yaka bu kadar genişken omuza ilmek kalmıyor. Yaka genişliğini küçült.', 'neck');
      const cut = (g) => g.map((s) => (s.n > 1 ? `${s.n} kez ${s.v}` : `1 kez ${s.v}`)).join(', ');
      const pace = (x) => x.map((s) => `${s.n} kez, her ${s.every} sırada bir`).join('; sonra ');
      const armText = r.arm.side ? [`${r.back} ilmekle kol altına gel.`, `Her kenardan toplam ${r.arm.side} ilmek eksilt. Sırayla kes: ${cut(r.arm.steps)}. Her kesme o kenarın sıra başında, yani 2 sırada bir yapılır.`, `Ortada ${r.cross} ilmek kalır. Kol evi ${r.arm.rows} sıra olana kadar düz ör.`, `Her omuzda ${r.shoulder} ilmek kalır.`] : ['Parça zaten omuz genişliğinde. Kol evi için eksiltme gerekmiyor.'];
      const n = r.neck;
      const neckText = n.shape === 'v' ? [`V yaka, omuza ${n.rows} sıra kala başlar. Ön parçayı ortadan ikiye ayır.`, n.pace ? `Her yanda yaka kenarından ${n.each} ilmek eksilt: birer birer, ${pace(n.pace)}.` : 'Bu derinlik için eksiltme çok sık kalıyor. Yakayı derinleştir ya da daralt.', `Her omuzda ${r.shoulder} ilmek kalmalı.`]
        : [`Bisiklet yaka, omuza ${n.rows} sıra kala başlar.`, `Ortadaki ${n.middle} ilmeği kes. İki yanı ayrı ayrı ör.`, `Her yanda yaka kenarından ${n.each} ilmek daha eksilt: ${cut(n.steps)}. Her biri 2 sırada bir.`, n.used > n.rows ? 'Bu eksiltmeler seçtiğin yaka derinliğine sığmıyor. Yakayı biraz derinleştir.' : `Her omuzda ${r.shoulder} ilmek kalana kadar düz ör.`];
      const s = r.sleeve, c = r.cap;
      const sleeveText = [`Bilekte ${s.cuff} ilmek başla.`, s.inc ? (s.pace ? `Her iki kenarda ${s.inc} kez birer ilmek artır: ${pace(s.pace)}.` : 'Kol boyu bu kadar artırmaya yetmiyor. Bilek ölçüsünü büyüt.') : 'Artırma gerekmiyor.', `Toplam ${s.rows} sıra sonunda ${s.upper} ilmekle kol altına gelirsin.`,
        ...(c.fits ? [`Kol başı için iki kenardan ${c.first} ilmek kes.`, `Sonra her 2 sırada bir iki kenardan eksilt: ${[c.twos && `${c.twos} kez 2`, c.ones && `${c.ones} kez 1`].filter(Boolean).join(', ')}. Eksiltmeleri ${c.rows} sıraya yay.`, `Kalan ${c.last} ilmeği kes. Dikmeden önce kol başını kol evine tutup karşılaştır.`] : ['Kol başı bu ölçülerle düzgün çıkmıyor. Kol genişliğini ya da kol evi derinliğini kontrol et.'])];
      return head(`Kol evinde her kenardan <em>${r.arm.side} ilmek</em>`, r.arm.side ? `Sırayla: ${cut(r.arm.steps)}.` : '') + card('Kol evi (arka ve ön)', list(armText)) + card('Ön yaka', list(neckText)) + card('Kol', list(sleeveText));
    },
    yarn(v) {
      const r = K.yarnFromLabel(v.grams, v.metres), y = r.yarn;
      return head(`${esc(y.name)}: <em>${esc(y.needle)} mm şiş</em>`, `Tığ için ${esc(y.hook)} mm. İpinin 100 gramı ${num(r.per100, 0)} metre.`, r.near && `İpin iki kalınlığın sınırında. ${esc(r.near.needle)} mm şişi de dene.`, 'Bu bir başlangıç. Etikette şiş numarası yazıyorsa o geçerli.')
        + card('Nasıl denersin', p(`Bu kalınlıkta düz örgüde 10 cm’de ${esc(y.sts)} ilmek beklenir. Örneğin sert çıkarsa yarım numara büyüğüne, gevşek çıkarsa yarım numara küçüğüne geç.`));
    },
  };

  const read = (form) => {
    const v = {};
    for (const el of form.elements) {
      if (!el.name || el.disabled || el.closest('[hidden]')) continue;
      if (el.dataset.num === undefined) { v[el.name] = el.value; continue; }
      const text = el.value.trim().replace(',', '.'), label = el.closest('label').querySelector('span').textContent;
      if (!text) { if (el.required) fail(`${label}: bu alanı doldur.`, el.name); continue; }
      const n = Number(text);
      if (!Number.isFinite(n)) fail(`${label}: yalnızca sayı yaz.`, el.name);
      if (n < +el.dataset.min || n > +el.dataset.max) fail(`${label}: ${num(+el.dataset.min)} ile ${num(+el.dataset.max)} arasında olmalı.`, el.name);
      v[el.name] = n;
    }
    return v;
  };
  document.querySelectorAll('form[data-calc]').forEach((form) => {
    const out = form.parentElement.querySelector('[data-out]'), error = form.querySelector('.bform__error');
    form.querySelector('fieldset').disabled = false;
    // Not form.elements[name]: a field called "length" would return the number of fields.
    const byName = (name) => form.querySelector(`[name="${name}"]`);
    // [data-show="way=motif"] parts appear only for that choice.
    const sync = () => form.querySelectorAll('[data-show]').forEach((el) => { const [k, list] = el.dataset.show.split('='); el.hidden = !list.split('|').includes(byName(k).value); });
    const preset = (sel) => { const set = sel.selectedOptions[0].dataset.set; if (set) for (const [k, val] of Object.entries(JSON.parse(set))) if (byName(k)) byName(k).value = String(val).replace('.', ','); };
    const presets = () => form.querySelectorAll('[data-preset]').forEach((el) => { if (!el.closest('[hidden]')) preset(el); });
    form.addEventListener('input', (e) => {
      error.hidden = true; out.replaceChildren();
      sync();
      if (e.target.hasAttribute('data-preset')) preset(e.target); else if (e.target.hasAttribute('data-switch')) presets();
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      try { out.innerHTML = RUN[form.dataset.calc](read(form)); } catch (err) {
        if (!('field' in err)) throw err;
        error.textContent = err.message; error.hidden = false; byName(err.field)?.focus(); return;
      }
      out.focus({ preventScroll: true });
      out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    sync();
    presets();
  });
})();
