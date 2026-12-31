// Ellie Devlog — Hack-mas rescue MVP. Zero dependencies, Node 18+.
// Commits: GITHUB_REPO=owner/repo reads public commits via GitHub API;
// otherwise examples/sample-commits.json (fictional, demo-safe).
// Devlog: if ANTHROPIC_BASE_URL is set (Sprites Claude connector gateway),
// calls POST /v1/messages; otherwise a deterministic pt-BR template fallback,
// so the demo never dies on a login or billing hiccup.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = process.env.PORT || 8080;
const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-6";

async function loadCommits() {
  const repo = process.env.GITHUB_REPO;
  if (repo) {
    const r = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=15`, {
      headers: { "user-agent": "ellie-devlog" },
    });
    if (!r.ok) throw new Error(`GitHub API ${r.status}`);
    const data = await r.json();
    return {
      project: repo,
      period: "commits recentes",
      commits: data.map((c) => ({
        sha: c.sha.slice(0, 7),
        date: c.commit.author.date.slice(0, 10),
        message: c.commit.message.split("\n")[0],
      })),
    };
  }
  return JSON.parse(await readFile(new URL("./examples/sample-commits.json", import.meta.url), "utf8"));
}

const clean = (m) => m.replace(/^(feat|fix|balance|audio|chore|docs|refactor)(\(.+?\))?:\s*/i, "");
const bucket = (m) =>
  /^fix/i.test(m) ? "correcoes" : /^(balance|audio)/i.test(m) ? "ajustes" : "novidades";

function templateDevlog({ project, period, commits }) {
  const groups = { novidades: [], correcoes: [], ajustes: [] };
  for (const c of commits) groups[bucket(c.message)].push(clean(c.message));
  const section = (title, items) =>
    items.length ? `\n${title}:\n` + items.map((i) => `- ${i}`).join("\n") + "\n" : "";
  return (
    `Oi, testadores! Aqui é a Ellie Maria, de suéter natalino e focinho no teclado, com o devlog de ${project} (${period}).\n` +
    section("Novidades", groups.novidades) +
    section("Correções", groups.correcoes) +
    section("Ajustes e balanceamento", groups.ajustes) +
    `\nTestem a build nova e me contem o que quebrou — eu farejo bug melhor que ninguém.`
  );
}

async function claudeDevlog(data) {
  const base = process.env.ANTHROPIC_BASE_URL;
  if (!base) return null;
  const tpl = await readFile(new URL("./prompts/devlog-prompt.md", import.meta.url), "utf8");
  const prompt = tpl
    .replaceAll("{{PERIOD}}", data.period)
    .replaceAll("{{COMMITS}}", data.commits.map((c) => `- ${c.date} ${c.sha} ${c.message}`).join("\n"));
  const r = await fetch(`${base.replace(/\/$/, "")}/v1/messages`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY || "placeholder",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 1500, messages: [{ role: "user", content: prompt }] }),
  });
  if (!r.ok) throw new Error(`Claude gateway ${r.status}`);
  const j = await r.json();
  return j.content?.map((b) => b.text || "").join("").trim() || null;
}

let cache = null;
async function devlog() {
  // Cache de 10 min: recarregar a página não dispara outra chamada ao Claude.
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) return cache.value;
  const data = await loadCommits();
  let source = "template (fallback)";
  let text = null;
  for (let attempt = 0; attempt < 2 && !text; attempt++) {
    try {
      text = await claudeDevlog(data);
      if (text) source = "Claude via conector Sprites";
    } catch (e) {
      console.log("Claude falhou, usando fallback:", e.message);
    }
  }
  const value = { data, text: text || templateDevlog(data), source };
  if (text) cache = { at: Date.now(), value };
  return value;
}

let audioCache = null;
async function devlogAudio(text) {
  const hash = createHash("sha256").update(text).digest("hex");
  if (audioCache && audioCache.hash === hash) return audioCache.buffer;
  const spoken = text.replace(/[*_#>`]/g, " ")
    .replace(/Ellie Maria/g, "Éli Maria")
    .replace(/\bEllie\b/g, "Éli")
    .replace(/\s+/g, " ").trim();
  const file = join(tmpdir(), `ellie-devlog-${hash.slice(0, 16)}.mp3`);
  const bins = [process.env.EDGE_TTS_BIN, "edge-tts",
    join(process.env.HOME || "/home/sprite", ".local/bin/edge-tts"),
    "/home/sprite/.venv-edge/bin/edge-tts"].filter(Boolean);
  let lastErr = null;
  for (const bin of bins) {
    try {
      await new Promise((resolve, reject) => {
        execFile(bin,
          ["--voice", "pt-BR-FranciscaNeural", "--pitch=+10Hz", "--text", spoken, "--write-media", file],
          { timeout: 60000 }, (err) => (err ? reject(err) : resolve()));
      });
      lastErr = null;
      break;
    } catch (e) { lastErr = e; }
  }
  if (lastErr) throw lastErr;
  const buffer = await readFile(file);
  audioCache = { hash, buffer };
  return buffer;
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function page({ data, text, source }) {
  const lights = "🔴🟢🟡🔵🟣".repeat(6);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Ellie Devlog 🎄</title>
<style>
body{margin:0;font-family:"Comic Sans MS",cursive,sans-serif;background:repeating-linear-gradient(45deg,#7a0c0c 0 40px,#0c5a1e 40px 80px);color:#fff8dc;text-align:center;padding:16px}
.card{max-width:640px;margin:12px auto;background:#fff8dc;color:#3b1d0f;border:8px dashed #ff1493;border-radius:24px;padding:20px;box-shadow:0 0 40px gold}
h1{color:#b3001b;text-shadow:2px 2px #ffd700;margin:4px}
pre{white-space:pre-wrap;text-align:left;font-family:inherit;font-size:1.05rem;line-height:1.5}
button{background:#ff1493;color:#fff;border:4px solid gold;border-radius:999px;padding:14px 28px;font-size:1.1rem;cursor:pointer}
small{opacity:.75}.lights{font-size:1.3rem;letter-spacing:4px}
</style></head><body>
<div class="lights">${lights}</div>
<div class="card">
<div style="font-size:4rem">🐶🧶🎄</div>
<h1>Ellie Devlog</h1>
<p><b>${esc(data.project)}</b> · ${esc(data.period)} · gerado via ${esc(source)}</p>
<pre id="devlog">${esc(text)}</pre>
<button onclick="narrar()">▶️ Ouvir a Ellie narrar</button>
<p><small>Commits lidos do repo público — nenhum repo privado foi exposto.</small></p>
</div>
<div class="lights">${lights}</div>
<script>
async function narrar(){
  const btn=document.querySelector('button');
  btn.disabled=true; btn.textContent='🐾 Preparando a voz da Ellie…';
  try{
    const r=await fetch('/api/audio');
    if(!r.ok) throw new Error('audio '+r.status);
    const blob=await r.blob();
    const audio=new Audio(URL.createObjectURL(blob));
    audio.onended=()=>{btn.disabled=false;btn.textContent='▶️ Ouvir a Ellie narrar';};
    await audio.play();
  }catch(e){
    const texto=document.getElementById('devlog').innerText.replace(/[*_#>]/g,' ');
    const u=new SpeechSynthesisUtterance(texto);
    u.lang='pt-BR'; u.rate=0.98;
    u.onend=()=>{btn.disabled=false;btn.textContent='▶️ Ouvir a Ellie narrar';};
    speechSynthesis.speak(u);
  }
}
</script></body></html>`;
}

createServer(async (req, res) => {
  try {
    if (req.url === "/health") { res.end("ok"); return; }
    const d = await devlog();
    if (req.url === "/api/audio") {
      try {
        const mp3 = await devlogAudio(d.text);
        res.writeHead(200, { "content-type": "audio/mpeg", "cache-control": "public, max-age=600" });
        res.end(mp3);
      } catch (e) {
        console.log("edge-tts falhou, página usa voz do navegador:", e.message);
        res.writeHead(503, { "content-type": "text/plain; charset=utf-8" });
        res.end("voz indisponível");
      }
      return;
    }
    if (req.url === "/api/devlog") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(d, null, 2));
      return;
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(page(d));
  } catch (e) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("A Ellie tropeçou no pisca-pisca: " + e.message);
  }
}).listen(PORT, () => console.log(`Ellie Devlog em http://localhost:${PORT}`));
