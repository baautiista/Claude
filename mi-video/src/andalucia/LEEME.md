# Cuando La Línea luchó por Andalucía — especial 4D

Cortometraje ilustrado (SVG + Remotion), 1080 × 1920, 30 fps, ≈ 1:35.
Composición: `CuandoLaLineaLuchoPorAndalucia` (carpeta *Especial-4D*). Portada: `Miniatura`.

## Archivos
- `config.ts` — guion literal por escenas, etiquetas de voz (eleven_v3) y pausas.
- `locucion-tiempos.json` — tiempos de cada palabra (toma acelerada ×1,1).
- `estilo.tsx` — paleta (verde #00843D, verde oscuro #06452E, blanco roto #F3EFE4, carbón, sepia, dorado), tipografías, tramas, papel y grano.
- `Bandera.tsx` — bandera de Andalucía ondeando (malla deformada) y paño de transición.
- `Gente.tsx` — figuras de los setenta y multitudes con banderas y pancartas.
- `Ciudad.tsx` — casas linenses, la Verja, Seat 600, coches, farolas.
- `escenas1-3.tsx` — las ocho escenas. `Andalucia.tsx` — montaje, subtítulos, himno y ambiente.

## Música
`public/andalucia/himno.mp3` (instrumental). El himno arranca en su segundo `INICIO_HIMNO`
(≈ 50,6 s) para que su gran final (134 s) caiga justo tras «También luchó por ella» y su
acorde final cierre el vídeo. Si cambia la locución, se recalcula solo.

## Recorte de El País (4-12-1979)
Si se guarda como `public/andalucia/el-pais-1979.jpg`, aparece automáticamente en la escena 6.

## Render
npx remotion render CuandoLaLineaLuchoPorAndalucia out/andalucia/bruto.mp4 --concurrency=4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
y después normalizar a −14 LUFS (ffmpeg loudnorm).
