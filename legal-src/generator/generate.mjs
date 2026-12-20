// Writes Chaput's legal documents with the Claude API.
// Turkish is written first from the brief + product facts; English is translated from the Turkish JSON.
// Output: legal-src/content/{tr,en}/<slug>.json, rendered by scripts/build-legal-pages.mjs.
//
//   node generate.mjs                 # every document, TR then EN
//   node generate.mjs --only=terms,refunds --lang=tr
//   node generate.mjs --force         # rewrite files that already exist
//
// Key: ANTHROPIC_API_KEY, or the file named by ANTHROPIC_KEY_FILE (default ~/chaput-dream-generator/.api-key).
// Spend is logged to content/usage.json; the run stops before a call once MAX_USD is reached.

import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docs as oldDocs } from "../documents.mjs";
import { plan, company } from "../plan.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "..");
const contentDir = path.join(src, "content");
const usagePath = path.join(contentDir, "usage.json");

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const only = args.only ? String(args.only).split(",") : null;
const langs = args.lang ? [String(args.lang)] : ["tr", "en"];
const MAX_USD = Number(args["max-usd"] ?? 30);
const MODEL = "claude-opus-5-5";
const PRICE = { in: 4 / 1e6, out: 20 / 1e6, cacheRead: 0.2 / 1e6, cacheWrite: 5 / 1e6 };

async function apiKey() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY.trim();
  const file = process.env.ANTHROPIC_KEY_FILE || path.join(os.homedir(), "chaput-dream-generator/.api-key");
  const raw = await fs.readFile(file, "utf8");
  return raw.replace(/^ANTHROPIC_API_KEY=/, "").replace(/["'\s]/g, "");
}

// Claude Code's own ANTHROPIC_BASE_URL may be set in this shell; always talk to the public API.
const client = new Anthropic({ apiKey: await apiKey(), baseURL: "https://api.anthropic.com", maxRetries: 3 });

const block = {
  type: "object",
  additionalProperties: false,
  required: ["type", "text", "items", "head", "rows"],
  properties: {
    type: { type: "string", enum: ["p", "ul", "ol", "table", "note"] },
    text: { type: "string", description: "p / note text; empty for lists and tables" },
    items: { type: "array", items: { type: "string" }, description: "ul / ol items; empty otherwise" },
    head: { type: "array", items: { type: "string" }, description: "table header cells; empty otherwise" },
    rows: { type: "array", items: { type: "array", items: { type: "string" } }, description: "table rows; empty otherwise" },
  },
};
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description", "summary", "highlights", "sections"],
  properties: {
    title: { type: "string" },
    description: { type: "string", description: "meta description, max 160 characters" },
    summary: { type: "string", description: "2-3 plain sentences: what this document is and who it is for" },
    highlights: { type: "array", items: { type: "string" }, description: "3-6 plain-language key points" },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "heading", "blocks"],
        properties: {
          id: { type: "string", description: "url anchor, lowercase ascii-kebab" },
          heading: { type: "string", description: "numbered heading, e.g. '3. Hesap ve yaş sınırı'" },
          blocks: { type: "array", items: block },
        },
      },
    },
  },
};

const stripHtml = (s) =>
  s.replace(/<h2>(.*?)<\/h2>/g, "\n## $1\n").replace(/<li>/g, "\n- ").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();

function oldText(slug) {
  const d = oldDocs.find((x) => x.slug === slug);
  if (!d) return "(bu belge daha önce yoktu)";
  return `# ${d.tr.title}\n${d.tr.summary}\n\n${d.tr.blocks.map(stripHtml).join("\n\n")}`;
}

async function readUsage() {
  try {
    return JSON.parse(await fs.readFile(usagePath, "utf8"));
  } catch {
    return { total_usd: 0, calls: [] };
  }
}
let usage;
async function record(slug, lang, u) {
  const usd =
    (u.input_tokens ?? 0) * PRICE.in +
    (u.output_tokens ?? 0) * PRICE.out +
    (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
    (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite;
  usage.total_usd = Math.round((usage.total_usd + usd) * 10000) / 10000;
  usage.calls.push({ at: new Date().toISOString(), slug, lang, usd: Math.round(usd * 10000) / 10000, ...u });
  await fs.writeFile(usagePath, JSON.stringify(usage, null, 2));
  return usd;
}

async function call({ system, user, effort, slug, lang }) {
  if (usage.total_usd >= MAX_USD) throw new Error(`budget reached ($${usage.total_usd} >= $${MAX_USD})`);
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 48000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort, format: { type: "json_schema", schema } },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: user }],
  });
  const msg = await stream.finalMessage();
  const usd = await record(slug, lang, {
    input_tokens: msg.usage.input_tokens,
    output_tokens: msg.usage.output_tokens,
    cache_read_input_tokens: msg.usage.cache_read_input_tokens ?? 0,
    cache_creation_input_tokens: msg.usage.cache_creation_input_tokens ?? 0,
  });
  if (msg.stop_reason === "refusal") throw new Error(`${slug}/${lang}: refused`);
  if (msg.stop_reason === "max_tokens") throw new Error(`${slug}/${lang}: hit max_tokens`);
  const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  if (args.debug) console.log("  stop:", msg.stop_reason, "blocks:", msg.content.map((b) => b.type).join(","), "iterations:", JSON.stringify(msg.usage.iterations ?? null));
  const json = JSON.parse(text);
  console.log(`  ${slug}/${lang}: ${json.sections.length} sections, ${msg.usage.output_tokens} out tokens, $${usd.toFixed(3)} (total $${usage.total_usd.toFixed(2)})`);
  return json;
}

const rules = await fs.readFile(path.join(src, "brief.md"), "utf8");
const facts = await fs.readFile(path.join(src, "facts.md"), "utf8");
const docList = plan.map((d) => `- ${d.slug}: ${d.tr} / ${d.en}`).join("\n");

const systemTr = `${rules}

# Şirket bilgileri (aynen kullan)
${Object.entries(company).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

# Yayınlanacak belge seti (birbirine "doc:slug" bağlantısıyla atıf yap, örn. [İade Politikası](doc:refunds))
${docList}

# Ürünün koddaki gerçek durumu (tek doğru kaynak; burada olmayan özelliği yazma)
${facts}`;

const systemEn = `You translate Chaput's Turkish legal documents into English for chaput.app/legal/en/.
Output the same JSON structure: same section count and order, same ids, same block types, same links (keep "doc:slug" targets as they are).
Write natural, plain legal English a 16-year-old can follow. Keep Turkish law names with an English gloss on first use (e.g. "Law No. 6698 on the Protection of Personal Data (KVKK)").
Keep company name, address, MERSIS, tax number and e-mail addresses exactly as written. Do not add, drop or soften any obligation.
Terms of national values, translate exactly like this: "Türk milleti" / "şanlı Türk milleti" = "the Turkish nation" / "the glorious Turkish nation"; "Ulu Önder, Başkomutan Veteran Mustafa Kemal Atatürk" = "the Great Leader, Commander-in-Chief Veteran Mustafa Kemal Atatürk" (always the full respectful form where the Turkish uses it); "şehit" = "martyr"; "gazi" = "veteran"; "Türk Silahlı Kuvvetleri" = "the Turkish Armed Forces"; keep "Türkiyeli" in quotes as a Turkish word with a short gloss.
Avoid AI tells: no "not X but Y" constructions, no em dashes, no filler.`;

// --with-review: the issues review.mjs found in the previous version go back to Claude
let reviews = {};
if (args["with-review"]) reviews = JSON.parse(await fs.readFile(path.join(contentDir, "review.json"), "utf8").catch(() => "{}"));
function reviewNotesSync(slug) {
  const r = reviews[slug];
  if (!r || !r.issues?.length) return "";
  const list = r.issues
    .filter((i) => i.severity !== "low")
    .map((i) => `- [${i.severity}/${i.kind}] ${i.where}: ${i.problem} → ${i.fix}`)
    .join("\n");
  if (!list) return "";
  const prev = JSON.stringify(JSON.parse(fsSync.readFileSync(path.join(contentDir, "tr", `${slug}.json`), "utf8")));
  return `\n\n## Önceki taslağın denetiminde bulunan sorunlar (hepsini düzelt; denetçi yanılıyorsa gerçek durum dosyası esastır)\n${list}\n\n## Önceki taslak (iyi kısımlarını koru)\n${prev}`;
}

// --amend=file.md: add the instructions in that file to the current Turkish text instead of rewriting it
async function amendTr(d) {
  const cur = JSON.parse(await fs.readFile(path.join(contentDir, "tr", `${d.slug}.json`), "utf8"));
  const note = await fs.readFile(path.resolve(src, String(args.amend)), "utf8");
  const user = `Belge: **${d.tr}** (slug: ${d.slug})\n\n## Yapılacak ekleme\n${note}\n\n## Mevcut belge (JSON)\n${JSON.stringify(cur)}`;
  const doc = await call({ system: systemTr, user, effort: "high", slug: d.slug, lang: "tr" });
  if (doc.sections.length < cur.sections.length) throw new Error(`amend dropped sections (${doc.sections.length} < ${cur.sections.length})`);
  return doc;
}

async function writeTr(d) {
  if (args.amend) return amendTr(d);
  const user = `Belge: **${d.tr}** (slug: ${d.slug})

## Bu belgede ne olmalı
${d.brief}

## Eski sürüm (Mayıs 2026). Yalnızca referans: eksik, yer yer yanlış ve güncel değil. Doğru olanı koru, yanlışı düzelt, eksikleri tamamla.
${oldText(d.slug)}${reviewNotesSync(d.slug)}`;
  // an occasional reply stops early with a short document; retry once before giving up
  const min = d.minSections ?? 5;
  for (let attempt = 1; ; attempt++) {
    const doc = await call({ system: systemTr, user, effort: "high", slug: d.slug, lang: "tr" });
    if (doc.sections.length >= min) return doc;
    if (attempt >= 2) throw new Error(`only ${doc.sections.length} sections after 2 attempts`);
    console.log(`  ${d.slug}/tr: only ${doc.sections.length} sections, retrying`);
  }
}

async function writeEn(d, tr) {
  const user = `Translate this document (title in English: "${d.en}"):\n\n${JSON.stringify(tr)}`;
  return call({ system: systemEn, user, effort: "low", slug: d.slug, lang: "en" });
}

const exists = (p) => fs.access(p).then(() => true, () => false);

async function run(d) {
  const trPath = path.join(contentDir, "tr", `${d.slug}.json`);
  const enPath = path.join(contentDir, "en", `${d.slug}.json`);
  let tr = (await exists(trPath)) ? JSON.parse(await fs.readFile(trPath, "utf8")) : null;
  if (langs.includes("tr") && (!tr || args.force)) {
    tr = await writeTr(d);
    await fs.writeFile(trPath, JSON.stringify(tr, null, 2));
  }
  if (langs.includes("en") && tr && (!(await exists(enPath)) || args.force)) {
    const en = await writeEn(d, tr);
    if (en.sections.length !== tr.sections.length) console.log(`  ${d.slug}/en: WARNING ${en.sections.length} sections vs ${tr.sections.length} in tr`);
    await fs.writeFile(enPath, JSON.stringify(en, null, 2));
  }
}

await fs.mkdir(path.join(contentDir, "tr"), { recursive: true });
await fs.mkdir(path.join(contentDir, "en"), { recursive: true });
usage = await readUsage();
const todo = plan.filter((d) => !only || only.includes(d.slug));
console.log(`${todo.length} documents, model ${MODEL}, cap $${MAX_USD}, spent so far $${usage.total_usd}`);

// three at a time; the first call writes the cache for the shared system prompt
const queue = [...todo];
const failures = [];
async function worker() {
  while (queue.length) {
    const d = queue.shift();
    try {
      await run(d);
    } catch (e) {
      failures.push(`${d.slug}: ${e.message}`);
      console.error(`  ${d.slug} FAILED: ${e.message}`);
    }
  }
}
const first = queue.shift();
if (first) await run(first).catch((e) => failures.push(`${first.slug}: ${e.message}`));
await Promise.all([worker(), worker(), worker()]);
console.log(`done. total spent $${usage.total_usd.toFixed(2)}${failures.length ? `\nfailures:\n${failures.join("\n")}` : ""}`);
