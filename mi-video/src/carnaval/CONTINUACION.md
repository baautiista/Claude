# Carnaval de la Concha Fina 2027 — Parte 1 (protagonistas)

Vídeo conjunto **Carnavalinense × InfoLinense**. Esta parte termina **exactamente** en
«Y nuestra Diosa del Carnaval de la Concha Fina 2027 será…», sobre un fondo dorado que sigue en movimiento.
No hay fundido, ni créditos, ni logos de cierre, ni final musical.

## Datos de corte

| Dato | Valor |
|---|---|
| Composición | `CarnavalProtagonistas` (`src/carnaval/Carnaval.tsx`) |
| Formato | 1080 × 1920, 30 fps |
| Duración | **1278 fotogramas = 42,600 s** |
| Último fotograma (índice) | **1277** (`FOTOGRAMA_FINAL`) → la parte 2 empieza en el **1278** |
| Fin de la última palabra («será…») | 41,57 s (fotograma 1247) |
| Fotograma de referencia | `out/carnaval/ultimo-fotograma-1277.png` |

## Música

- Archivo: `public/carnaval/musica.mp3` (61,99 s, instrumental carnavalero generado con ElevenLabs Music: caja, bombo y guitarras).
- Esta parte usa la música de **0,000 s a 42,600 s**, sin fundido. **La parte 2 debe continuar el mismo archivo desde 42,600 s.**
- Secciones del archivo:
  - 0–3,5 s apertura
  - 3,5–22,5 s groove de comparsa
  - 22,5–33 s plata (más ligero, brillos)
  - 33–38,5 s Diosa (emotivo)
  - **38,5–48 s redoble de caja en crescendo, sin resolver**
  - **48 s: estallido** (bombo + platillo)
  - 48–62 s groove de celebración

  La revelación cae de forma natural en **48,0 s de música = 5,4 s después del corte** (fotograma 1440 del vídeo completo).
- Volumen de la música al final de la parte 1: **0,72** (sobre 1). La parte 2 debe empezar con ese mismo volumen.
- Audio final sin normalizar ni comprimir, para que el empalme sea idéntico. Si se normaliza, hay que aplicar la misma ganancia fija a las dos partes, o hacerlo después de unirlas.

## Fondo dorado (continuidad visual)

El fondo final es `<FondoSuspense t={segundos} />`, exportado desde `Carnaval.tsx`, y solo depende del tiempo absoluto:

- zoom lento: `1 + (t − 38) × 0,012`
- rayos girando a `t × 1,6 × 12` grados
- máscaras y estrellas orbitando
- medallón de luz en (540, 850), radio ≈ 300: **es el hueco previsto para la Diosa**
- partículas que suben y confeti dorado

Para que el empalme no se note, la parte 2 debe renderizar `<FondoSuspense t={42.6 + frame / 30} />` desde su primer fotograma y, sobre él, revelar a la Diosa (por ejemplo, abriendo el medallón al llegar el estallido de los 48 s).

El texto «Y nuestra / Diosa del Carnaval / de la Concha Fina 2027 / SERÁ…» está en la zona inferior (desde y = 1230). En la parte 2 conviene mantenerlo unos fotogramas y retirarlo con una animación, no cortarlo en seco.

## Locución

- Voz: ElevenLabs, «Gabriel Blanco» (`RwzBDEn5f6FIgpAjH9YN`), `eleven_multilingual_v2`, velocidad 1,18.
- Texto literal del encargo en `src/carnaval/config.ts`; tiempos de cada palabra en `src/carnaval/locucion-tiempos.json`.
- Para la parte 2, generar la locución con la misma voz y los mismos ajustes (`AJUSTES_VOZ`) para que suene igual.

## Recursos

Capas de los diseños originales en `public/carnaval/` (a 1350 × 1688, con transparencias), logos de los dos medios y efectos de sonido en `public/carnaval/sfx/`.
