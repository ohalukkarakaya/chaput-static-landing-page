// Share images (1200 × 630) for the member tests: assets/tools/og-<id>-testi.png.
// Only text and colour, no photos or logos. Needs Google Chrome.
// Run: node scripts/build-fan-quiz-images.mjs   (after changing names or colours in the data file)
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { root, esc, rich } from './tools/shared.mjs';
import { quizzes } from './data/fan-quizzes-tr.mjs';

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dir = await mkdtemp(join(tmpdir(), 'fan-quiz-og-'));
const font = (w, f) => `@font-face{font-family:Q;font-weight:${w};src:url("file://${root}/assets/fonts/${f}.otf")}`;
try {
  await Promise.all(quizzes.map(async (z) => {
    const html = join(dir, `${z.id}.html`);
    await writeFile(html, `<!doctype html><meta charset="utf-8"><style>${font(500, 'QanelasMedium')}${font(700, 'QanelasBold')}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${z.colors.bg};font-family:Q;color:#161412;display:flex;flex-direction:column;overflow:hidden}
h1{font-size:${z.group.length > 8 ? 124 : 150}px;line-height:.98;font-weight:500;letter-spacing:-.03em;padding:48px 60px 0;flex:1}h1 em{font-style:normal;color:${z.colors.accent};font-weight:700}
p{font-size:34px;font-weight:500;padding:0 64px 34px}ul{display:flex;flex:none;list-style:none;padding:0;height:130px}
li{flex:1 1 auto;display:flex;align-items:center;justify-content:center;font-size:${z.members.length > 6 ? 34 : 38}px;font-weight:700;color:#fff;padding:0 12px}</style>
<h1>${rich(z.h1)}</h1><p>${z.q.length} soruda öğren · chaput.app</p><ul>${z.members.map((m) => `<li style="background:${m.color}${m.dark ? ';color:#161412' : ''}">${esc(m.name)}</li>`).join('')}</ul>`);
    await promisify(execFile)(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', '--window-size=1200,630',
      '--virtual-time-budget=2000', `--user-data-dir=${join(dir, `p-${z.id}`)}`, `--screenshot=${join(root, 'assets', 'tools', `og-${z.id}-testi.png`)}`, `file://${html}`], { timeout: 50000 });
  }));
} finally { await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
console.log(`Wrote ${quizzes.length} share images.`);
