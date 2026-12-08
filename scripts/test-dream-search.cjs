// Run after build-dreams.mjs. Test the exact index shipped to the browser.
const assert = require('node:assert/strict');
const matcher = require('../assets/tools/dream-match.js');
for (const lang of ['tr', 'en']) {
  const entries = require('../assets/tools/dreams-' + lang + '.json');
  const index = matcher(entries, lang);
  let checked = 0;
  for (const e of entries) {
    for (const v of e.v) {
      const q = lang === 'tr' ? v[0].replace(/^Rüyada /, '') : v[0];
      assert(index.search(q).some(h => h.e === e && h.v?.[2] === v[2]), q);
      checked++;
    }
  }
  const narrative = lang === 'tr' ? 'akerdim ve arkadaşlarımla sohbet ediyordum' : 'I was a soldier and I was chatting with my friends';
  const textFromEx = lang === 'tr' ? 'eski sevgilimden mesaj aldım' : 'my ex texted me';
  assert.equal(index.interpret(textFromEx)[0]?.e.i, 'text-from-an-ex');
  assert.equal(index.search(textFromEx)[0]?.e.i, 'text-from-an-ex');
  const hits = index.interpret(narrative);
  assert.deepEqual(hits.map(h => h.e.i), ['soldier', 'conversation']);
  assert.match(hits[0].v[0], /asker olmak|being a soldier/i);
  assert.match(hits[1].v[0], /arkadaşlarla sohbet|chatting with friends/i);
  assert.deepEqual(index.interpret(lang === 'tr' ? 'Siyah bir kedi ve bir yılan gördüm' : 'A black cat and a snake').map(h => h.e.i), ['black-cat', 'snake']);
  for (const [q, id] of (lang==='tr'
    ? [['arkadaşlarımla muhabbet ediyordum','conversation'],['köpeğimi kaybettim','lost-pet'],['şifremi unuttum','computer'],['buzdolabı','kitchen-appliances'],['denizkızı','turning-into-an-animal'],['çello','musical-instrument']]
    : [['forgot my password','computer'],['lost my dog','lost-pet'],['headphones','phone'],['cello','musical-instrument']])) {
    assert.equal(index.search(q)[0]?.e.i, id, q);
  }
  assert(index.search(lang==='tr'?'avokado':'avocado')[0].related);
  assert.deepEqual(index.interpret('qzxqzx'), []);
  console.log(lang + ': ' + checked + ' linked scenes and narrative checks passed.');
}
