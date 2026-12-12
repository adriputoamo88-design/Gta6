// Genera public/timing/guion.json a partir del audio y de data/guion.json.
// 1) Mide la duración exacta con ffprobe.
// 2) Detecta silencios con ffmpeg (silencedetect).
// 3) Asigna cada frase a un tramo: elige, en orden, los silencios que mejor encajan con el reparto
//    proporcional al número de palabras (programación dinámica). Si no hay silencios suficientes,
//    reparte el tiempo proporcionalmente a las palabras.
// Si existe data/cortes.json (puntos de corte revisados a mano), se usan esos en lugar del reparto automático.
// Uso: node scripts/timing.mjs        (requiere ffmpeg y ffprobe en el PATH)
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const guion = JSON.parse(readFileSync(join(root, "data", "guion.json"), "utf8"));
const audio = join(root, "public", guion.config.audio);

const dur = parseFloat(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", audio]).toString().trim()
);
const det = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", audio, "-af", "silencedetect=noise=-35dB:d=0.2", "-f", "null", "-"], { encoding: "utf8" });
const log = det.stderr || "";
const sil = [];
let cur = null;
for (const line of log.split(/\r?\n/)) {
  const s = line.match(/silence_start: ([\d.]+)/);
  const e = line.match(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/);
  if (s) cur = parseFloat(s[1]);
  if (e && cur !== null) { sil.push({ ini: cur, fin: parseFloat(e[1]), dur: parseFloat(e[2]) }); cur = null; }
}
// silencios internos (ni al principio ni al final)
const silencios = sil.filter((s) => s.ini > 0.15 && s.fin < dur - 0.15);

const escenas = guion.escenas;
const palabras = escenas.map((e) => e.texto.split(/\s+/).filter(Boolean).length);
const total = palabras.reduce((a, b) => a + b, 0);
const N = escenas.length;

// tiempo de voz: desde el primer sonido hasta el último
const habla0 = sil.length && sil[0].ini <= 0.15 ? sil[0].fin : 0;
const habla1 = sil.length && sil[sil.length - 1].fin >= dur - 0.15 ? sil[sil.length - 1].ini : dur;
const esperado = [];
let acc = 0;
for (let i = 0; i < N - 1; i++) { acc += palabras[i]; esperado.push(habla0 + (habla1 - habla0) * (acc / total)); }

let cortes = [];
const M = silencios.length;
// tramos de voz entre silencios
const bordes = [habla0, ...silencios.flatMap((x) => [x.ini, x.fin]), habla1];
const voz = [];
for (let k = 0; k < bordes.length; k += 2) voz.push(Math.max(0, bordes[k + 1] - bordes[k]));
const pref = [0]; for (const v of voz) pref.push(pref[pref.length - 1] + v);
const vozTotal = pref[pref.length - 1];
// duración esperada de cada frase: sus letras más un poco por cada palabra (las palabras cortas y sueltas,
// como «Una. Cinco. Veinte.», se dicen más despacio de lo que dirían sus letras)
const letras = escenas.map((e, i) => e.texto.replace(/[^\p{L}\p{N}]/gu, "").length + 2.5 * palabras[i]);
const letrasTot = letras.reduce((a, b) => a + b, 0);
// pausas que permite el texto: comas, dos puntos, puntos suspensivos y también los puntos de dentro de la frase («Una. Cinco. Veinte.»)
const pausasPosibles = escenas.map((e) => (e.texto.trim().slice(0, -1).match(/[,:;…?!.]/g) || []).length);
if (M >= N - 1 && N > 1) {
  // DP: la frase i ocupa los tramos de voz (a..b). Se elige el silencio final de cada frase
  // minimizando la diferencia entre su duración hablada y la esperada por número de letras,
  // y penalizando más pausas internas de las que permiten sus comas o dos puntos.
  const esper = letras.map((l) => vozTotal * l / letrasTot);
  const coste = (i, a, b) => {
    const habla = pref[b + 1] - pref[a];
    const err = (habla - esper[i]) / Math.max(1.0, esper[i]);
    const internas = b - a;
    // corte al final de la frase: entre frases la voz suele hacer una pausa más larga que dentro de una frase
    const corte = b < M ? 15 * Math.max(0, 0.42 - silencios[b].dur) : 0;
    // una pausa dentro de una frase sin comas ni puntos es poco probable: se penaliza bastante
    return err * err * 10 + Math.max(0, internas - pausasPosibles[i]) * 3 + corte;
  };
  const INF = 1e18;
  // dp[i][b]: frases 0..i colocadas y la frase i termina en el tramo de voz b (es decir, en el silencio b)
  const dp = Array.from({ length: N }, () => new Array(M + 1).fill(INF));
  const prev = Array.from({ length: N }, () => new Array(M + 1).fill(-1));
  for (let b = 0; b <= M; b++) dp[0][b] = coste(0, 0, b);
  for (let i = 1; i < N; i++) {
    for (let b = i; b <= M; b++) {
      for (let a = i; a <= b; a++) {
        const c = dp[i - 1][a - 1] + coste(i, a, b);
        if (c < dp[i][b]) { dp[i][b] = c; prev[i][b] = a - 1; }
      }
    }
  }
  const fines = new Array(N); let b = M;
  for (let i = N - 1; i >= 0; i--) { fines[i] = b; b = prev[i][b]; }
  cortes = fines.slice(0, N - 1).map((k) => (silencios[k].ini + silencios[k].fin) / 2);
} else {
  cortes = esperado; // reparto proporcional a las palabras
}

let metodo = M >= N - 1 ? "silencios" : "proporcional";
const fCortes = join(root, "data", "cortes.json");
if (existsSync(fCortes)) {
  const manual = JSON.parse(readFileSync(fCortes, "utf8")).cortes || [];
  const ok = manual.length === N - 1 && manual.every((c, i) => c > 0 && c < dur && (i === 0 || c > manual[i - 1]));
  if (ok) { cortes = manual; metodo = "silencios (cortes revisados en data/cortes.json)"; }
  else console.warn("data/cortes.json no encaja con el guion o el audio: se usa el reparto automático.");
}

const r3 = (x) => Math.round(x * 1000) / 1000;
const tramos = escenas.map((e, i) => ({
  id: e.id,
  inicio: r3(i === 0 ? 0 : cortes[i - 1]),
  fin: r3(i === N - 1 ? dur : cortes[i]),
}));
const salida = {
  audio: guion.config.audio,
  duracion: r3(dur),
  fps: 30,
  metodo,
  silencios: silencios.map((s) => ({ inicio: r3(s.ini), fin: r3(s.fin) })),
  tramos,
};
mkdirSync(join(root, "public", "timing"), { recursive: true });

// Nivel de la voz por fotograma (para mover la boca del personaje): PCM mono a 6 kHz -> RMS cada 1/30 s
const pcm = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", audio, "-ac", "1", "-ar", "6000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
const buf = pcm.stdout; const n16 = Math.floor(buf.length / 2); const hop = 200; // 6000 / 30
const rms = [];
for (let i = 0; i + hop <= n16; i += hop) {
  let acc2 = 0; for (let k = 0; k < hop; k++) { const v = buf.readInt16LE((i + k) * 2) / 32768; acc2 += v * v; }
  rms.push(Math.sqrt(acc2 / hop));
}
const ord = [...rms].sort((a, b) => a - b); const ref = ord[Math.floor(ord.length * 0.92)] || 1;
const boca = []; let prevB = 0;
for (const r of rms) { const m = Math.max(0, Math.min(1, (r / ref) * 1.15 - 0.12)); prevB = Math.max(m, prevB * 0.55); boca.push(Math.round(prevB * 100) / 100); }
writeFileSync(join(root, "public", "timing", "boca.json"), JSON.stringify({ fps: 30, valores: boca }) + "\n");
writeFileSync(join(root, "public", "timing", "guion.json"), JSON.stringify(salida, null, 2) + "\n");
console.log(`Duración: ${dur.toFixed(3)} s · ${M} silencios · ${N} escenas · método: ${salida.metodo}`);
for (const t of tramos) console.log(`${t.id}  ${t.inicio.toFixed(2)} → ${t.fin.toFixed(2)}`);
