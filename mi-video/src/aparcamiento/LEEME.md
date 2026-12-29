# El nuevo aparcamiento de La Línea

Reportaje vertical 1080 × 1920, 30 fps, 2:19 (máximo 150 s).

## Vista previa y edición (Remotion Studio)

```bash
cd mi-video
npm install
npx remotion studio
```

En la carpeta **Aparcamiento** está el vídeo completo (`AparcamientoLaLinea`), la portada (`Miniatura`) y cada escena suelta (`Aparcamiento-escenas`).

- **Reproductor:** play/pausa, línea temporal, volumen y saltos fotograma a fotograma, incluidos en Studio.
- **Panel de props (derecha):** activar o desactivar subtítulos, cambiar la locución (`locucion`: ruta en `public/` o URL de un MP3), la música, la foto del estadio y todos los textos y cifras.
- **Exportar:** botón *Render* de Studio en el vídeo completo, en cada escena o en la portada.

## Exportar por línea de comandos

```bash
npx remotion render AparcamientoLaLinea out/aparcamiento/aparcamiento-la-linea.mp4 --codec=h264
npx remotion render Aparcamiento-4-sectores out/aparcamiento/escena-4.mp4
npx remotion still Miniatura out/aparcamiento/portada.jpg
python3 scripts/srt-corto.py aparcamiento out/aparcamiento/aparcamiento-la-linea.srt
```

En este entorno hay que añadir `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## Locución

Voz «Ismael» de ElevenLabs (acento andaluz, Málaga), texto literal del guion definitivo, sin acelerar.
Para regenerarla: `npm run locucion -- aparcamiento`. Si se carga un MP3 externo por props, los subtítulos siguen los tiempos de la locución generada.

## Mapas

Las capas de `public/aparcamiento/mapa/` salen por color del plano general del **Anexo IV de la Zona ORA** (firmado el 19/09/2025): no hay calles dibujadas a mano.

- `general-verde`: verde de barrios y playa.
- `general-zbe`: verde exclusiva.
- `general-azul`: azul ciudad.
- `general-frontera`: azul frontera.
- `general-verano`: tramo de playa con prioridad en verano.
- `general-disuasorio`: aparcamiento disuasorio.
- `general-sector`: zona verde sectorizada (polígono sur de Julián Besteiro, Bellavista y San Felipe, separado de la capa verde).
- `general-calles`, `general-edificios` y `general-mar`: la base del mapa.

Las calles rojas del noreste del plano no están reguladas y no se pintan.
