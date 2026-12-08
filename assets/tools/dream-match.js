// The dictionary and the interpreter use the same local index. A hit retains
// its section anchor so a reader can open the particular scene they described.
function createDreamMatcher(entries, lang) {
  const tr = lang === 'tr';
  const fold = value => value.toLocaleLowerCase(lang).normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/['’]/g, '');
  const stop = new Set((tr
    ? 'ruyada ruyamda ruyam ruyamdayken ruyasinda ruya dun gormek gordum gorduk gordugumu gordugunu goruyordum gormusum ne anlama gelir tabiri tabirleri bir biri birini biriyle birisiyle ben benim biz bizim cok ile da de ama icin gibi ki birden kendimi kendini'
    : 'i im we you he she they it me my our your his her their the a an of about or in on at for to with as from was were had am is are saw seeing see saw that dream dreams dreamed dreamt dreaming meaning means what does mean did').split(' '));
  const auxiliary = tr ? /^(?:etmek|ediyor(?:dum|duk|sun|uz|lar)?|etti(?:m|k|ler)?|yapmak|yapiyor(?:dum|duk|sun|uz|lar)?|yapti(?:m|k|lar)?)$/ : /^$/;
  const tokenize = text => (fold(text).match(/[a-z0-9]+/g) || []).filter(w => !stop.has(w) && !auxiliary.test(w));
  const breaks = new Set(['ve','sonra','and','then']);
  const shortRoots = new Set(['ev','su','ay','el','at','es','ip','is','go','do']);
  const synonyms = tr ? {muhabbet:'sohbet', konus:'sohbet', dost:'arkadas'} : {pals:'friends', buddies:'friends'};
  const roleWords = new Set((tr ? 'olmak oldum oldugumu olarak olmustum' : 'being becoming became').split(' '));
  const roleSuffix = /(?:y?[dt][iu](?:m|k)|ym[iu]s[iu]m)$/;
  const nounSuffix = /^(?:(?:lar|ler))?(?:(?:[iu]?(?:miz|muz|niz|nuz|m|n)|s?[iu]))?(?:n?[dt][ae]n?|[yn]?[aeiu]|[yn]?[iu]n|y?l[ae])?$/;
  const verbSuffix = /(?:m[ae]k|[aiu]?yor(?:du|mus)?(?:um|im|sun|uz|duk|m|k|lar|larim)?|[dt][iu](?:m|k|n|lar|ler)?|m[iu]s(?:tim|tum|im|um)?|[ae]rken|[ae]n|[dt][iu][gk](?:i|u|im|um|ini|unu|imi|umu))$/;
  function stems(w) {
    const out = new Set();
    if (tr && /^(?:kirmizi|turuncu|lacivert|pembe|beyaz|siyah)$/.test(w)) return out;
    function add(s) {
      if ((s.length < 3 && !shortRoots.has(s)) || s === w) return;
      out.add(s);
      if (tr && /[bgdc]$/.test(s)) out.add(s.slice(0,-1) + ({b:'p',g:'k',d:'t',c:'c'})[s.at(-1)]);
    }
    if (tr) {
      for (let i=Math.max(2,w.length-12); i<w.length; i++) {
        if (nounSuffix.test(w.slice(i))) add(w.slice(0,i));
      }
      add(w.replace(roleSuffix,''));
      const verb = w.replace(verbSuffix,'');
      add(verb);
      // Final vowel narrows before -yor (bekliyor / bekle, başlıyor / başla).
      if (verb !== w && w.includes('yor')) { add(verb+'a'); add(verb+'e'); }
    } else {
      const irregular = {forgot:'forget',forgotten:'forget',went:'go',gone:'go',ran:'run',fell:'fall',flew:'fly',flown:'fly',
        swam:'swim',swum:'swim',drove:'drive',driven:'drive',lost:'lose',teeth:'tooth',
        children:'child',feet:'foot',men:'man',women:'woman',found:'find',took:'take',wore:'wear',spoke:'speak',met:'meet',ate:'eat',bought:'buy',caught:'catch',left:'leave'};
      if (irregular[w]) add(irregular[w]);
      if (w.endsWith('ies')) add(w.slice(0,-3)+'y');
      if (w.endsWith('s')) add(w.slice(0,-1));
      if (w.endsWith('es')) add(w.slice(0,-2));
      if (/(ing|ed)$/.test(w)) {
        const base = w.replace(/(ing|ed)$/,'');
        add(base); add(base+'e'); if (/(.)\1$/.test(base)) add(base.slice(0,-1));
      }
    }
    return out;
  }

  const exactTitles = new Map();
  const exactAliases = new Map();
  const titleKey = label => fold(label.trim()).replace(tr ? /^ruyada\s+/ : /^dreaming (?:of|about)\s+/, '').replace(/\s+/g,' ');
  const inverted = new Map(), lexicon = new Set(), roles = new Set();

  function register(e, label, kind, v) {
    if (kind==='name' || kind==='title' || kind==='variant' && label===v?.[0]) {
      const key = titleKey(label);
      if (!exactTitles.has(key)) exactTitles.set(key,[]);
      if (!exactTitles.get(key).some(h=>h.e===e && h.v===v)) exactTitles.get(key).push({e,v,related:false});
    }
    if (kind === 'alias') {
      const key = titleKey(label);
      // Ambiguous aliases still use the ordinary ranking.
      if (!exactAliases.has(key)) exactAliases.set(key, [{e,v,related:false}]);
      else if (exactAliases.get(key)?.[0].e !== e) exactAliases.set(key, null);
    }
    const tokens = tokenize(label).filter(t => !roleWords.has(t) && !breaks.has(t));
    if (!tokens.length) return;
    const role = tokenize(label).some(t => roleWords.has(t));
    if (role && tokens.length===1 && e.c==='people') roles.add(tokens[0]);
    const pattern = {e, label, kind, v, tokens, role};

    tokens.forEach(word => {
      lexicon.add(word);
      for (const key of [word,...stems(word)]) {
        if (!inverted.has(key)) inverted.set(key,new Set());
        inverted.get(key).add(pattern);
      }
    });
  }
  for (const e of entries) {
    register(e,e.t,'title'); register(e,e.n,'name');
    e.m.forEach(label => register(e,label,'alias'));
    e.v.forEach(v => {
      register(e,v[0],'variant',v);
      for (const alias of v[3] || []) {
        const broader = alias.startsWith('~');
        register(e, broader ? alias.slice(1) : alias, broader ? 'family' : 'variant', v);
      }
    });
  }
  // A distinctive word can have an authored scene even without its own article
  // (e.g. "guitar" in "Playing guitar"). Mark these as related readings.
  const sceneTerms = new Map();
  for (const e of entries) for (const v of e.v) {
    for (const t of tokenize(v[0])) {
      if (t.length < 4 || roleWords.has(t) || breaks.has(t)) continue;
      if (!sceneTerms.has(t)) sceneTerms.set(t, new Map());
      sceneTerms.get(t).set(e.i,{e,v});
    }
  }
  for (const [t, topics] of sceneTerms) {
    if (topics.size!==1) continue;
    const {e,v} = topics.values().next().value;
    register(e,t,'related',v);
  }
  const deletions = new Map();
  function edits(w) { return Array.from(w,(_,i)=>w.slice(0,i)+w.slice(i+1)); }
  for (const w of lexicon) {
    if (w.length < 5) continue;
    for (const cut of edits(w)) {
      if (!deletions.has(cut)) deletions.set(cut,new Set());
      deletions.get(cut).add(w);
    }
  }
  function options(word, prefix) {
    const keys = new Map([[word,1]]);
    const add = (k,score) => { if (inverted.has(k)) keys.set(k,Math.max(keys.get(k)||0,score)); };
    const roots = stems(word);
    for (const k of roots) add(k,0.89);
    for (const r of [word,...roots]) if (synonyms[r]) add(synonyms[r],0.92);
    const roleBase = tr && word.replace(roleSuffix,'');
    if (roleBase && roleBase!==word && !lexicon.has(roleBase) && roleBase.length>=4) {
      for (const r of deletions.get(roleBase)||[]) if (roles.has(r)) add(r,0.82);
    }
    function near(spelling, weight) {
      for (const w of deletions.get(spelling)||[]) add(w,weight);
      for (const cut of edits(spelling)) {
        if (lexicon.has(cut)) add(cut,weight);
        for (const w of deletions.get(cut)||[]) {
          if (w.length !== spelling.length) continue;
          const diff = [...spelling].map((c,i)=>c!==w[i]?i:-1).filter(i=>i>=0);
          const swap = diff.length===2 && diff[1]===diff[0]+1 &&
            spelling[diff[0]]===w[diff[1]] && spelling[diff[1]]===w[diff[0]];
          if (diff.length===1 || swap) add(w,weight);
        }
      }
    }
    if (!lexicon.has(word) && ![...roots].some(r=>lexicon.has(r)) && word.length>=5) {
      near(word,0.73);
      if (tr) for (const root of roots) {
        if (root.length>=5 && word.length-root.length>=3) near(root,0.7);
      }
    }
    if (prefix && word.length>=2) for (const w of lexicon) if (w.startsWith(word) && w!==word) add(w,0.54);
    return keys;
  }
  // Score complete phrases. A longer partial scene must never displace a specific
  // match for the same words. Separate clauses still get their own readings.
  function lookup(text, browsing) {
    const key = titleKey(text);
    const exact = exactTitles.get(key) || exactAliases.get(key);
    if (exact) return [...exact].sort((a,b)=>Number(!!a.v)-Number(!!b.v)).slice(0,8);
    const words = tokenize(tr ? text : text.replace(/\band I (were|are|went|had)\b/gi, '$1'));
    if (!words.length) return [];
    const positions = new Map(), candidates = new Set();
    words.forEach((word,pos) => {
      if (roleWords.has(word) || breaks.has(word)) return;
      for (const [k,weight] of options(word,browsing && pos===words.length-1)) {
        if (!inverted.has(k)) continue;
        if (!positions.has(k)) positions.set(k,[]);
        positions.get(k).push({pos,weight});
        for (const p of inverted.get(k)) candidates.add(p);
      }
    });
    const englishRole = /\b(?:i was|we were|as|became|being|become)\s+(?:(?:an?|the)\s+)?([a-z]+)/g;
    const roleTargets = new Set(tr ? [] : [...fold(text).matchAll(englishRole)].map(m=>m[1]));
    const hits = [];
    for (const p of candidates) {
      const span = [];
      for (const token of p.tokens) {
        let best;
        const consider = (k,quality) => {
          for (const opt of positions.get(k)||[]) {
            if (span.some(part=>part.pos===opt.pos)) continue;
            const weight=opt.weight*quality;
            if (!best || weight>best.weight) best={pos:opt.pos,weight};
          }
        };
        consider(token,1);
        if (!best || best.weight<0.88) for (const stem of stems(token)) {
          // A bare noun ending in a vowel need not have a case ending:
          // 'dev' (giant) is not 'deve' (camel), nor 'bir' (one) 'bira' (beer).
          if (tr && p.tokens.length===1 && stem.length<=3 && /[aeiu]$/.test(token)) continue;
          consider(stem,0.86);
        }
        if (!best) break;
        span.push(best);
      }
      if (span.length!==p.tokens.length) continue;
      const indexes=span.map(s=>s.pos), start=Math.min(...indexes), end=Math.max(...indexes);
      if (end-start > p.tokens.length+3) continue;
      if (words.slice(start+1,end).some(w=>breaks.has(w)) && !tokenize(p.label).some(w=>breaks.has(w))) continue;
      const role = words.slice(start,end+3).some(w=>roleWords.has(w)) ||
        (tr ? roleSuffix.test(words[end]) : roleTargets.has(words[end]) || words.slice(Math.max(0,start-1),start).some(w=>roleWords.has(w)));
      if (p.role && !role) continue;
      if ((p.kind==='related' || p.kind==='family') && span.some(s=>s.weight<0.82)) continue;
      const exact=fold(p.label)===fold(text.trim());
      const score=span.reduce((s,opt)=>s+opt.weight,0)*5 + (p.role?2:0) +
        (exact && p.kind!=='related'?3:0) - (p.kind==='related'?3.5:p.kind==='family'?1.5:0) + (p.kind==='variant'?0:p.kind==='alias'?0.15:0.65) - (end-start+1-span.length)*0.12;
      hits.push({e:p.e,v:p.v,score,start,end,indexes,related:p.kind==='related' || p.kind==='family'});
    }
    hits.sort((a,b)=>b.score-a.score || a.e.n.length-b.e.n.length);
    const picked=[], ids=new Set(), consumed=new Set();
    for (const h of hits) {
      if (ids.has(h.e.i) || (!browsing && h.indexes.some(i=>consumed.has(i)))) continue;
      picked.push(h); ids.add(h.e.i); h.indexes.forEach(i=>consumed.add(i));
      if (picked.length===8) break;
    }
    return browsing ? picked : picked.sort((a,b)=>a.start-b.start);
  }
  return {search: text=>lookup(text,true), interpret:text=>lookup(text,false)};
}
if (typeof module !== 'undefined' && module.exports) module.exports = createDreamMatcher;
