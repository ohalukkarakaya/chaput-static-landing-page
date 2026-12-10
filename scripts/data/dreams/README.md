# Dream dictionary data (rüya tabirleri)

Every file here is a JSON array of dream symbols. `scripts/build-dreams.mjs` turns them into
static pages (`/ruya-tabirleri/<slug>/` in Turkish, `/en/dream-meaning/<slug>/` in English),
the search index and the dream interpreter's index. Validate with:

    ~/.nvm/versions/node/v22.23.5/bin/node scripts/data/validate-dreams.mjs

## Why this exists

The dictionary brings young women who search for dream meanings to chaput.app. It has to be
genuinely good to read, so people stay, trust it and then look at Chaput. Chaput is a
women-led social network where every profile is a 3D tree and you tie one-line "chaputs" to a
friend's tree. The dictionary itself never mentions Chaput; the page template adds that.

## Entry schema

```json
{
  "id": "snake",
  "cat": "animals",
  "related": ["lizard", "worm", "dragon"],
  "tr": {
    "name": "Yılan",
    "title": "Rüyada yılan görmek",
    "short": "Rüyada yılan görmek çoğu zaman bir değişimin, kendini yenilemenin ve içindeki gücün işareti olarak yorumlanır.",
    "meaning": [
      "Yılan, rüya tabirlerinde en çok aranan sembollerden biri. Eski tabirlerde yılan ... (2-4 sentences, traditional reading, warm and positive)",
      "Kendi hayatına bakınca ... (2-4 sentences, what it may say about your mood or life right now; reflective, practical)"
    ],
    "variants": [
      ["Rüyada siyah yılan görmek", "1-2 sentences."],
      ["Rüyada yılan sokması", "1-2 sentences."],
      ["Rüyada yılan öldürmek", "1-2 sentences."],
      ["Rüyada evde yılan görmek", "1-2 sentences."]
    ],
    "match": ["yılan", "engerek", "kobra", "piton"]
  },
  "en": {
    "name": "Snake",
    "title": "Dreaming of snakes",
    "short": "Dreaming of a snake usually points to change, healing and a strength you haven't fully used yet.",
    "meaning": ["...", "..."],
    "variants": [["A black snake", "..."], ["Being bitten by a snake", "..."]],
    "match": ["snake", "serpent", "viper", "cobra", "python"]
  }
}
```

Field rules:

- `id`: lowercase English kebab-case, unique across ALL files (`snake`, `ex-partner`, `teeth-falling-out`). Check the other files before you add one.
- `cat`: the category key your brief gives you.
- `related`: 2-5 ids of close symbols (they may live in other files; use existing IDs).
- `tr.title`: exactly how Turks search it: "Rüyada X görmek" for things, the natural phrase for actions and situations ("Rüyada uçmak", "Rüyada dişin kırılması", "Rüyada eski sevgiliyi görmek", "Rüyada sınava girmek"). Must start with "Rüyada". The Turkish URL slug is made from this title.
- `en.title`: how English speakers search: "Dreaming of snakes", "Dreaming about your ex", "Dreams about teeth falling out", "Dreaming of flying". The English slug is made from `en.name`, so keep `en.name` short (1-3 words).
- `slug` (optional per language): set this to the existing slug before renaming a published Turkish title or English entry name so bookmarks keep working.
- `short`: one sentence, max ~25 words, directly answers "what does it mean". This is the snippet Google may show.
- `meaning`: give the interpretation and the details that support it. Use as many paragraphs as the scene needs.
- `variants`: Distinct scenes readers might remember. Real sub-searches people make (colour, size, number, who/where, doing what to it, it doing what to you). Each text 1-2 sentences, specific to that variant, never a repeat of `short`.
- `note` (optional): a specific clarification worth keeping, such as what seeing an ex can tell you about your own feelings. Skip generic good/bad verdicts.
- `match`: words the offline interpreter looks for in a user's typed dream. Lowercase. Turkish: the bare stem/noun in nominative ("yılan", "diş", "eski sevgili", "uç" is BAD because it is ambiguous; use full forms "uçmak", "uçuyordum", "uçtum", "uçuyor"). Suffixes are handled by the matcher (yılanı, yılanlar, yılandan all match "yılan"), but stems of 3 letters or fewer match only exactly, so list their inflected forms if needed ("at", "atı", "ata", "atlar"). Include synonyms and common spellings without Turkish letters is NOT needed (handled). English: singular and plural, verb forms ("fly", "flying", "flew").

## Writing style (most important)

Write like a smart friend who knows the old dream books, not like a robot and not like a fortune teller.

- Plain, natural Turkish. Second person "sen". Present tense "-ır/-ir" or "-yor" is fine; no devrik (inverted) sentences, no poetic filler.
- Describe the scene and leave room for the reader’s own associations. For a frightening dream, distinguish the feeling on waking from any claim about what will happen. Attribute folk readings as interpretations. Avoid promising relief, illness, money or a reunion.
- Hedge like real dream books do: "... olarak yorumlanır", "... işareti sayılır", "derler", "bazı tabirlerde". Never promise events as facts.
- No religious quotes, no invented scholars or sources ("İbn-i Şirin'e göre" etc.), no hadith, no zodiac, no medical or legal advice. If a dream touches health or safety, keep it general and kind.
- No dating framing. Relationships, friends, family and the dreamer herself are fine.
- Banned AI tells, in both languages: "bilinçaltının derinliklerinde", "ruhunun", "yolculuk" (as metaphor), "kucakla", "unutma ki", "aslında", "sadece ... değil, aynı zamanda", "it's not X, it's Y", "journey", "embrace", "delve", "tapestry", "testament", "navigate", "unlock", "a reminder that", "Ultimately", em-dashes, exclamation marks, rhetorical questions, triads of adjectives, starting sentences with "Bu rüya" again and again.
- Every symbol must read as written for that symbol. If a sentence would fit any other symbol, rewrite it.
- English is written fresh for English readers, not translated word by word. Turkish-only symbols (e.g. "nazar boncuğu", "simit", "çay ocağı") get a short natural English explanation inside the text.
- Absurd and modern dreams (your teeth turning into glass, a talking cat, losing Instagram followers, a celebrity at your wedding) are welcome and get the same care: a light, funny-but-sensible reading.

## Example of the bar (Turkish meaning paragraph)

"Eski rüya tabirlerinde yılan, uzun süredir beklenen bir değişimin habercisi sayılır. Derisini değiştiren bir hayvan olduğu için yenilenmeyi, eski bir alışkanlığı bırakmayı ve toparlanmayı anlatır. Sakin duran ya da senden uzaklaşan bir yılan, üstündeki bir yükün hafiflemesi diye yorumlanır."

"Son günlerde kafanı kurcalayan bir konu varsa bu rüya onu ciddiye aldığını gösterebilir. Yılan seni korkutmadıysa o konuyu çözebilecek gücün olduğuna işaret eder. Korktuysan da bu genelde yaklaşan bir karar öncesindeki doğal gerginliktir."

## Secular, republican tone (hard rule from the site owner)

The site stands by Atatürk's principles and the secular Republic. Nothing may read as
religious instruction or sharia-minded:

- No religious rulings or vocabulary: günah, sevap, haram, helal, abdest, namaz kıl-, dua et-,
  tövbe, ahiret, cennet/cehennem as reward or punishment, "Allah", "inşallah", "maşallah",
  "hayırlıdır" in the religious sense ("iyiye yorulur" instead), şeytan as a moral warning,
  peygamber, ayet, hadis, imam/hoca advice, büyü/muska as real threats.
- Never tell women how to dress, behave or obey; never moralise about modesty, family honour or
  marriage duties. Women in the dreams are free, confident and in charge of their lives.
- Religious places and objects (cami, tespih, Kabe-like scenes) are described only as calm,
  cultural or architectural images: peace, belonging, a quiet moment. No worship instructions.
- Jinn, ghosts, evil eye and similar folk beliefs are folklore: light, a little playful, never
  frightening and never presented as real.
