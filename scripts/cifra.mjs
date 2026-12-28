// AFF v238 · Cifrado de docs/datos en la Action. Sin dependencias (Node).
//   node scripts/cifra.mjs abrir   -> descifra lo publicado para que los scripts puedan fusionar con lo anterior
//   node scripts/cifra.mjs cerrar  -> cifra lo que ha cambiado, recupera lo que no y comprueba que nada queda legible
// La frase viene de AFF_FRASE. Los registros de la Action son publicos: aqui nunca se escriben datos ni la frase.
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import crypto from "node:crypto";
const DIR = process.env.AFF_DATOS || "docs/datos", TMP = path.join(process.env.RUNNER_TEMP || "/tmp", "aff-cifra");
const CLARO = new Set(["config.json", "anteriores.json", "estado.json"]), IT = 310000;
const fin = m => { console.error("::error::" + m); process.exit(1); };
const norm = s => String(s || "").normalize("NFKC").toLowerCase().replace(/[\s\-\u2010-\u2015]/g, "");
const FR = norm(process.env.AFF_FRASE);
if (FR.length < 20) fin("Falta el secreto AFF_FRASE o tiene menos de 20 caracteres. No se publica nada.");
const claves = {}, clave = (salt, it) => claves[salt + it] ||= crypto.pbkdf2Sync(FR, Buffer.from(salt, "base64"), it, 32, "sha256");
const lista = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? lista(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const rel = f => path.relative(DIR, f).split(path.sep).join("/");
const sobre = t => { try { const j = JSON.parse(t); return j && j.aff_cif === 1 && Object.keys(j).sort().join() === "aff_cif,data,it,iv,salt" ? j : null; } catch { return null; } };
function descifrar(j) {
  const b = Buffer.from(j.data, "base64"), d = crypto.createDecipheriv("aes-256-gcm", clave(j.salt, j.it), Buffer.from(j.iv, "base64"));
  d.setAuthTag(b.subarray(-16)); return zlib.gunzipSync(Buffer.concat([d.update(b.subarray(0, -16)), d.final()]));
}
function cifrar(buf, salt) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", clave(salt, IT), iv);
  const data = Buffer.concat([c.update(zlib.gzipSync(buf, { level: 9 })), c.final(), c.getAuthTag()]).toString("base64");
  return JSON.stringify({ aff_cif: 1, it: IT, salt, iv: iv.toString("base64"), data });
}
// «generado» cambia en cada ejecucion: si es lo unico distinto, no se reescribe el archivo
const huella = buf => { let t = buf.toString("utf8"); try { const j = JSON.parse(t); if (j && typeof j === "object" && !Array.isArray(j)) { delete j.generado; t = JSON.stringify(j); } } catch {} return crypto.createHash("sha256").update(t).digest("hex"); };

if (process.argv[2] === "abrir") {
  fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
  const est = { salt: null, f: {} }; let n = 0, mal = 0;
  for (const f of lista(DIR)) {
    const r = rel(f); if (CLARO.has(r)) continue;
    const t = fs.readFileSync(f, "utf8"), j = sobre(t); if (!j) continue;
    let b; try { b = descifrar(j); } catch { mal++; fs.rmSync(f); continue; }
    if (j.it === IT) est.salt ||= j.salt;
    est.f[r] = { h: huella(b), t }; fs.writeFileSync(f, b); n++;
  }
  fs.writeFileSync(path.join(TMP, "estado.json"), JSON.stringify(est), { mode: 0o600 });
  console.log(`Abiertos ${n} archivos`);
  if (mal) console.log(`::warning::${mal} archivos no se abren con esta frase: se descargan otra vez de Intervals y se cifran con la actual.`);
} else if (process.argv[2] === "cerrar") {
  const p = path.join(TMP, "estado.json"); if (!fs.existsSync(p)) fin("Falta el paso «abrir». No se publica nada.");
  const est = JSON.parse(fs.readFileSync(p, "utf8")), salt = est.salt || crypto.randomBytes(16).toString("base64"); let nue = 0, igu = 0;
  for (const f of lista(DIR)) {
    const r = rel(f); if (CLARO.has(r)) continue;
    if (!f.endsWith(".json")) { fs.rmSync(f); continue; } // restos de una escritura a medias
    const b = fs.readFileSync(f); if (sobre(b.toString("utf8"))) continue;
    const a = est.f[r]; if (a && a.h === huella(b) && sobre(a.t).salt === salt) { fs.writeFileSync(f, a.t); igu++; continue; }
    const s = cifrar(b, salt); if (!descifrar(sobre(s)).equals(b)) fin("La comprobacion del cifrado ha fallado. No se publica nada.");
    fs.writeFileSync(f, s); nue++;
  }
  const leg = lista(DIR).filter(f => !CLARO.has(rel(f)) && !sobre(fs.readFileSync(f, "utf8")));
  if (leg.length) fin(`${leg.length} archivos sin cifrar. No se publica nada.`);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`Cifrados ${nue}, sin cambios ${igu}`);
} else fin("Uso: cifra.mjs abrir | cerrar");
