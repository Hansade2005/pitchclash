// Records every World Tour talk-scene line with Kokoro (hosted, keyless endpoint) into public/assets/voice/*.mp3.
// Usage: node tools/voices/build_voices.mjs   (skips lines already recorded; edited lines get new file names)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const S = await import(path.join(root, 'public/js/story.js'));
const { COUNTRIES } = await import(path.join(root, 'public/js/data.js'));
const OUT = path.join(root, 'public/assets/voice'); fs.mkdirSync(OUT, { recursive: true });
const scenes = S.allScenes(COUNTRIES.map(c => c.id), COUNTRIES.map(c => c.name));
const want = new Set(); let made = 0, total = 0;
for (const sc of scenes) for (let i = 0; i < sc.lines.length; i++) {
  const file = S.lineFile(sc, i), dst = path.join(OUT, file); want.add(file); total++;
  if (fs.existsSync(dst)) continue;
  const { voice, speed } = S.voiceOf(sc, sc.lines[i]), text = sc.lines[i].text.replace(/"/g, '');
  const q = new URLSearchParams({ text, voice, lang: voice[0], format: 'wav', speed: String(speed) });
  let buf = null;
  for (let t = 0; t < 4 && !buf; t++) {
    try { const r = await fetch('https://tts.voice-generator.com/tts?' + q); const ct = r.headers.get('content-type') || ''; const b = Buffer.from(await r.arrayBuffer()); if (ct.startsWith('audio/')) buf = b; else console.log('  retry', file, b.toString().slice(0, 120)); }
    catch (e) { console.log('  retry', file, e.message); }
    if (!buf) await new Promise(r => setTimeout(r, 2000 * (t + 1)));
  }
  if (!buf) { console.log('FAILED', file); continue; }
  const tmp = dst + '.wav'; fs.writeFileSync(tmp, buf);
  // radio-ready: trim silence, gentle compression, mono 48 kbps mp3
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,acompressor=threshold=-18dB:ratio=3,loudnorm=I=-16:TP=-1.5', '-ac', '1', '-ar', '24000', '-b:a', '48k', dst]);
  fs.unlinkSync(tmp); made++; process.stdout.write(`\r  recorded ${made}  (${file})        `);
}
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.mp3') && !want.has(f)) fs.unlinkSync(path.join(OUT, f));   // drop lines that no longer exist
console.log(`\n${total} lines, ${made} newly recorded`);
