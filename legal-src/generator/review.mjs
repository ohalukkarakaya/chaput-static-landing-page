// Checks the Turkish documents against facts.md, brief.md and each document's brief; report only.
// Output: legal-src/content/review.json. generate.mjs --with-review feeds the issues back when rewriting.
//   env -u ANTHROPIC_BASE_URL node review.mjs [--only=slug,slug]

import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { plan, company } from "../plan.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const only = args.only ? args.only.split(",") : null;
const PRICE = { in: 4 / 1e6, out: 20 / 1e6, cacheRead: 0.2 / 1e6, cacheWrite: 5 / 1e6 };

const keyFile = process.env.ANTHROPIC_KEY_FILE || path.join(os.homedir(), "chaput-dream-generator/.api-key");
const apiKey = process.env.ANTHROPIC_API_KEY || (await fs.readFile(keyFile, "utf8")).replace(/^ANTHROPIC_API_KEY=/, "").replace(/["'\s]/g, "");
const client = new Anthropic({ apiKey, baseURL: "https://api.anthropic.com", maxRetries: 3 });

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["verdict", "issues"],
  properties: {
    verdict: { type: "string", enum: ["ok", "fix"] },
    issues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["severity", "kind", "where", "problem", "fix"],
        properties: {
          severity: { type: "string", enum: ["high", "medium", "low"] },
          kind: { type: "string", enum: ["invented", "contradiction", "missing", "legal-risk", "cross-doc", "tone"] },
          where: { type: "string" },
          problem: { type: "string" },
          fix: { type: "string" },
        },
      },
    },
  },
};

const rules = await fs.readFile(path.join(src, "brief.md"), "utf8");
const facts = await fs.readFile(path.join(src, "facts.md"), "utf8");
const system = `Sen Chaput'un yasal belgelerini yayından önce denetleyen kıdemli bir Türk teknoloji hukukçususun. Metni yeniden yazma; yalnızca sorunları bul.
Bul: (invented) gerçek durumda olmayan özellik, SDK, süre, rakam, süreç; (contradiction) gerçek durumla veya kendi içinde çelişki; (missing) belgenin brifinde istenip yazılmamış konu; (legal-risk) KVKK, 6502, Mesafeli Sözleşmeler Yönetmeliği, 5651, mağaza kurallarına aykırı veya geçersiz olabilecek madde; (cross-doc) belge setindeki diğer belgelerle çelişme ihtimali olan ifade; (tone) yasaklı konumlandırma (anonim, sohbet, flört vb.), dinî dil, ahlâk dersi.
Sadece gerçek sorunları yaz; zevk meselesi ve küçük üslup tercihleri yazma. Sorun yoksa verdict "ok" ve boş liste. "fix" yalnızca high veya medium sorun varsa.

# Yazım kuralları
${rules}

# Şirket künyesi (doğrudur; uydurma sayma)
${Object.entries(company).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

# Not
Hukuki sebeplerin seçimi yazım kurallarındaki "Hukuki sebep stratejisi"ne göre yapılır; bunu ürünle çelişki sayma. O strateji içinde kalan ama hukuken zayıf ya da riskli bir ifade görürsen legal-risk olarak yaz.

# Ürünün gerçek durumu
${facts}`;

const usagePath = path.join(src, "content/usage.json");
const usage = JSON.parse(await fs.readFile(usagePath, "utf8").catch(() => '{"total_usd":0,"calls":[]}'));
const reviewPath = path.join(src, "content/review.json");
const review = JSON.parse(await fs.readFile(reviewPath, "utf8").catch(() => "{}"));

async function check(d) {
  const doc = JSON.parse(await fs.readFile(path.join(src, "content/tr", `${d.slug}.json`), "utf8"));
  const msg = await client.messages
    .stream({
      model: "claude-opus-5-5",
      max_tokens: 32000,
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: `Belge: ${d.tr} (${d.slug})\n\n## Bu belgenin brifi\n${d.brief}\n\n## Metin (JSON)\n${JSON.stringify(doc)}` }],
    })
    .finalMessage();
  const u = msg.usage;
  const usd = u.input_tokens * PRICE.in + u.output_tokens * PRICE.out + (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead + (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite;
  usage.total_usd = Math.round((usage.total_usd + usd) * 10000) / 10000;
  usage.calls.push({ at: new Date().toISOString(), slug: d.slug, lang: "review", usd: Math.round(usd * 10000) / 10000 });
  const result = JSON.parse(msg.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
  review[d.slug] = result;
  await fs.writeFile(reviewPath, JSON.stringify(review, null, 2));
  await fs.writeFile(usagePath, JSON.stringify(usage, null, 2));
  const n = (s) => result.issues.filter((i) => i.severity === s).length;
  console.log(`  ${d.slug}: ${result.verdict} (high ${n("high")}, medium ${n("medium")}, low ${n("low")}) $${usd.toFixed(3)}`);
}

const queue = plan.filter((d) => !only || only.includes(d.slug));
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    while (queue.length) {
      const d = queue.shift();
      await check(d).catch((e) => console.error(`  ${d.slug} FAILED: ${e.message}`));
    }
  }),
);
console.log(`review done. total spent $${usage.total_usd.toFixed(2)}`);
