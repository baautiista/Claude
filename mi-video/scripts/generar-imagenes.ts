/**
 * Genera ilustraciones con FLUX (fal.ai) para «Todo lo que a La Línea se le olvidó robar».
 *
 *   node --experimental-strip-types scripts/generar-imagenes.ts robar <lote>
 *
 * Lotes (src/robar/prompts.json): "personaje" (hoja de referencia), "conceptos" (seis fotogramas
 * para aprobar la dirección artística) y, después de aprobarla, "escenas".
 * Las imágenes del protagonista se generan con FLUX Kontext tomando la hoja de referencia
 * (public/robar/ia/personaje.png) para que sea siempre el mismo personaje.
 * La clave la inyecta el proxy (host fal.run); las imágenes vuelven en la respuesta (sync_mode).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const carpeta = process.argv[2] ?? "robar";
const lote = process.argv[3] ?? "conceptos";
const soloId = process.argv[4];
const salida = `public/${carpeta}/ia`;
mkdirSync(salida, { recursive: true });

type Pieza = { id: string; prompt: string; formato?: "9:16" | "16:9" | "1:1" | "21:9"; conPersonaje?: boolean };
const config = JSON.parse(readFileSync(`src/${carpeta}/prompts.json`, "utf8")) as { estilo: string; personaje: string; lotes: Record<string, Pieza[]> };

/** Llamada con curl (respeta el proxy del entorno, que inyecta la clave). */
const llamar = async (modelo: string, cuerpo: Record<string, unknown>) => {
  const tmp = `${salida}/.peticion.json`;
  writeFileSync(tmp, JSON.stringify({ ...cuerpo, sync_mode: true, num_images: 1, output_format: "png", safety_tolerance: "2" }));
  const texto = execFileSync("curl", ["-s", "-m", "400", "-X", "POST", `https://fal.run/${modelo}`, "-H", "Authorization: Key proxy-injected", "-H", "Content-Type: application/json", "--data-binary", `@${tmp}`, "-w", "\n%{http_code}"], { maxBuffer: 1 << 30 }).toString();
  unlinkSync(tmp);
  const corte = texto.lastIndexOf("\n");
  const codigo = texto.slice(corte + 1);
  const cuerpoR = texto.slice(0, corte);
  if (codigo !== "200") throw new Error(`${codigo} ${cuerpoR.slice(0, 300)}`);
  const json = JSON.parse(cuerpoR) as { images: { url: string }[] };
  return json.images[0].url;
};

const guardar = async (url: string, archivo: string) => {
  if (url.startsWith("data:")) {
    writeFileSync(archivo, Buffer.from(url.split(",")[1], "base64"));
  } else {
    execFileSync("curl", ["-s", "-m", "200", "-o", archivo, url]);
  }
};

const referencia = `${salida}/personaje.png`;
for (const p of config.lotes[lote] ?? []) {
  if (soloId && p.id !== soloId) continue;
  const prompt = `${p.prompt}\n\n${config.estilo}${p.conPersonaje ? `\n\nProtagonist (keep exactly the same design as the reference image): ${config.personaje}` : ""}`;
  const formato = p.formato ?? "9:16";
  console.log(`→ ${p.id}`);
  try {
    const url =
      p.conPersonaje && existsSync(referencia)
        ? await llamar("fal-ai/flux-pro/kontext/max", {
            prompt,
            image_url: `data:image/png;base64,${readFileSync(referencia).toString("base64")}`,
            aspect_ratio: formato,
            guidance_scale: 4,
          })
        : await llamar("fal-ai/flux-pro/v1.1-ultra", { prompt, aspect_ratio: formato, raw: false });
    await guardar(url, `${salida}/${p.id}.png`);
    console.log(`  ✓ ${salida}/${p.id}.png`);
  } catch (e) {
    console.log(`  ✗ ${p.id}: ${(e as Error).message}`);
  }
}
