# Quizás el problema no sea Gibraltar — InfoLinense · Opinión

Vídeo de opinión ilustrado y animado (SVG + Remotion), 1080 × 1920, 30 fps, ≈ 1:24.
Versión de ritmo rápido: voz joven de creador de contenido («Gabriel Blanco», ElevenLabs multilingual v2 a velocidad nativa 1,12, ≈ 186 ppm), solo la pregunta final se ralentiza ligeramente; música a ~120 BPM con percusión; tipografía cinética, zooms de golpe y destellos sincronizados con las palabras clave.
Composiciones (carpeta *Opinion-animada*): `QuizasElProblemaNoEsGibraltar` (con subtítulos),
`QuizasElProblemaNoEsGibraltarSinSubtitulos` y la portada `Miniatura`.

## Datos
- Única cifra: **11.000 trabajadores españoles** que cruzan cada día (dato facilitado por la redacción;
  sustituye a 15.000). No se han añadido más estadísticas.
- Madrid (Gran Vía, edificio Metrópolis) y Barcelona (Paseo de Gracia, Casa Batlló) se rotulan como
  **SITUACIÓN HIPOTÉTICA**; el rótulo de «última hora» también se marca como hipotético.
- Los políticos y tertulianos son genéricos (no representan a personas reales) y el plató no reproduce
  titulares reales.

## Archivos
- `config.ts` — guion literal de la locución por escenas y ajustes de voz.
- `estilo.tsx`, `personajes.tsx`, `decorados.tsx` — sistema visual, personajes y escenarios
  (el mapa aéreo de La Línea y Gibraltar usa coordenadas reales simplificadas).
- `escenas1-3.tsx` — las siete escenas. `Verguenza.tsx` — montaje, subtítulos y mezcla.
- `public/verguenza/` — locución, música (ElevenLabs, plan por tramos), efectos y fuentes.

## Exportar
npx remotion render QuizasElProblemaNoEsGibraltar out/verguenza/bruto-subs.mp4 --concurrency=4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
python3 scripts/srt.py verguenza salida.srt
Normalizar el audio a −14 LUFS con ffmpeg (loudnorm).
