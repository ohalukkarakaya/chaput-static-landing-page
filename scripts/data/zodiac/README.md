# Zodiac data (burçlar)

Used by `scripts/build-zodiac.mjs` for `/burclar/...` (Turkish) and `/en/zodiac/...` (English).
Static facts (dates, element, modality, ruling planet, symbol) live in the builder, not here.
Sign ids: aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius, pisces.
Turkish names: Koç, Boğa, İkizler, Yengeç, Aslan, Başak, Terazi, Akrep, Yay, Oğlak, Kova, Balık.

The site belongs to Chaput, a women-led social network about friendship (every profile is a 3D
tree, you tie one-line "chaputs" to friends' trees). Readers are mostly young women. The pages
are entertainment; they never claim astrology predicts events. Friendship gets more weight than
romance. Never mention Chaput in this data.

## Writing style (most important)

Same bar as scripts/data/dreams/README.md: plain, natural Turkish, second person "sen", warm and
positive but believable, specific to the sign. No AI tells ("yolculuk", "kucakla", "aslında",
"sadece ... değil aynı zamanda", "journey", "embrace", "delve", "navigate", "unlock",
"it's not X, it's Y", em-dashes, exclamation marks, rhetorical questions, triads of adjectives).
No celebrity names, no invented facts, no health or money advice. English written fresh, not translated.

## signs.json

Array of 12 objects in zodiac order:

```json
{
  "id": "aries",
  "tr": {
    "short": "One sentence that sums up the sign (max 25 words).",
    "about": ["3 paragraphs, 50-80 words each: what the sign is like, how it shows in daily life, its quieter side"],
    "strengths": ["5 short items, 2-5 words each"],
    "challenges": ["4 short items, kind wording"],
    "friendship": ["2 paragraphs, 50-80 words: what this sign is like as a friend, how to be a good friend to them"],
    "love": "1 paragraph, 40-70 words, light and non-sexual",
    "work": "1 paragraph, 40-70 words",
    "rising": "1 paragraph, 40-70 words: what having this sign as your rising sign (yükselen) means",
    "moon": "1 paragraph, 40-70 words: this sign as your moon sign (ay burcu)",
    "decans": ["3 short paragraphs, 30-50 words each, for the 1st, 2nd and 3rd decan (dekan)"],
    "gift": "1 sentence: a small gift idea a friend of this sign would love",
    "faq": [["question people search", "2-3 sentence answer"], "... 4 items, e.g. 'Koç burcu kadını nasıldır?', 'Koç burcunun en iyi arkadaşı hangi burçtur?'"]
  },
  "en": { "same keys" }
}
```

## daily.json

Sentence pools for a client-side daily horoscope that changes every day (seeded by date and sign).
Each sentence must stand alone, fit any sign, and read naturally when 4 of them are picked at random.

```json
{
  "tr": {
    "fire": ["25 opening sentences in the voice of fire signs' energy"],
    "earth": ["25"], "air": ["25"], "water": ["25"],
    "friends": ["40 sentences about friends and people around you today"],
    "love": ["30 light sentences about the heart"],
    "work": ["30 sentences about school, work, plans"],
    "self": ["30 sentences about rest, mood, small joys"],
    "tip": ["40 short tips of the day, often a small social action: write to an old friend, compliment someone, etc."]
  },
  "en": { "same keys" }
}
```

## pairs.json

78 unordered pairs (each sign with every other sign and with itself), `a` before `b` in zodiac order.

```json
{
  "a": "aries", "b": "leo",
  "score": 9,
  "tr": {
    "short": "One sentence verdict (max 25 words).",
    "friendship": "1 paragraph, 50-80 words: these two as friends",
    "love": "1 paragraph, 40-70 words, light",
    "spark": "1-2 sentences: what they enjoy together",
    "watch": "1-2 sentences: where they may clash, kindly",
    "tip": "1 sentence: one practical tip for this pair"
  },
  "en": { "same keys" }
}
```

`score` is 1-10 following the common astrology view (same element and complementary elements
score high, square signs lower) but never below 4: every pair gets a hopeful angle.
