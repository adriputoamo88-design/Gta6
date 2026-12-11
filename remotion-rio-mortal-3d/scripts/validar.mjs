// Comprueba que el proyecto está listo para renderizar. Uso: npm run validar
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errores = [];
const leer = (p) => {
  try { return JSON.parse(readFileSync(join(root, p), "utf8")); } catch (e) { errores.push(`No se puede leer ${p}: ${e.message}`); return null; }
};

const guion = leer("data/guion.json");
const registro = leer("data/animaciones.json");
const timing = leer("public/timing/guion.json");
const fuente = readFileSync(join(root, "src", "Animaciones.tsx"), "utf8");

if (guion && registro && timing) {
  const escenas = guion.escenas || [];
  if (!escenas.length) errores.push("data/guion.json no tiene escenas.");
  const ids = new Set();
  const mapa = (fuente.match(/export const ANIMACIONES[^{]*\{([\s\S]*?)\};/) || [])[1] || "";
  for (const e of escenas) {
    if (ids.has(e.id)) errores.push(`Escena repetida: ${e.id}`);
    ids.add(e.id);
    if (!e.animacion) { errores.push(`La escena ${e.id} no tiene animación.`); continue; }
    if (!(e.animacion in registro)) errores.push(`La animación «${e.animacion}» (${e.id}) no está registrada en data/animaciones.json.`);
    if (!new RegExp(`export const ${e.animacion}\\b`).test(fuente)) errores.push(`La animación «${e.animacion}» (${e.id}) no está definida en src/Animaciones.tsx.`);
    if (!new RegExp(`\\b${e.animacion}\\b`).test(mapa)) errores.push(`La animación «${e.animacion}» (${e.id}) no está en el mapa ANIMACIONES de src/Animaciones.tsx.`);
    if (!timing.tramos.find((t) => t.id === e.id)) errores.push(`La escena ${e.id} no tiene tramo en public/timing/guion.json.`);
  }
  // tramos: en orden, sin solaparse y cubriendo el audio
  const tr = timing.tramos;
  for (let i = 0; i < tr.length; i++) {
    const t = tr[i];
    if (!(t.fin > t.inicio)) errores.push(`Tramo ${t.id}: el final (${t.fin}) debe ser mayor que el inicio (${t.inicio}).`);
    if (i > 0 && t.inicio < tr[i - 1].fin - 1e-6) errores.push(`Los tramos ${tr[i - 1].id} y ${t.id} se solapan.`);
    if (!ids.has(t.id)) errores.push(`El tramo ${t.id} no corresponde a ninguna escena.`);
  }
  if (tr.length && Math.abs(tr[0].inicio) > 1e-6) errores.push("El primer tramo debe empezar en 0.");
  if (tr.length && Math.abs(tr[tr.length - 1].fin - timing.duracion) > 0.01) errores.push("El último tramo debe terminar al final del audio.");
  // archivos de public/
  const archivos = [guion.config.audio, guion.config.musica, guion.config.fuente, timing.audio, "timing/boca.json", ...Object.values(guion.config.efectos || {})];
  for (const e of escenas) for (const k of ["imagen", "video", "sonido"]) if (e[k]) archivos.push(e[k]);
  for (const a of archivos) {
    if (!a) continue;
    if (/[\sÀ-ſ]/.test(a)) errores.push(`El archivo «${a}» tiene espacios o tildes en el nombre.`);
    if (!existsSync(join(root, "public", a))) errores.push(`Falta el archivo public/${a}`);
  }
}

if (errores.length) {
  console.error("ERRORES:\n- " + errores.join("\n- "));
  process.exit(1);
}
console.log("OK");
