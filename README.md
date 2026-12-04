# Skill «reel-descubrimiento» (Synte)

La skill de Claude Code que hace los reels orgánicos de descubrimiento para el Instagram de Synte: guion con código
`SYN-G`, voces de ElevenLabs por kie, tiempos por palabra con Whisper, animación en Remotion con el ritmo dopamínico
del SYN-G63 (el Panel salta de lugar, cada cosa entra distinta y suena) y el medidor `ritmo.py`.

## Qué trae

```
skill/reel-descubrimiento/          la skill (SKILL.md, references/, scripts/)
remotion/src/descubrimiento-solar/  el código que usa la skill
  dopa.tsx                          kit dopamínico: Pop, Scene, MovingChar, DopaCamera, BlockFx, autoSfx, SoundTrack…
  fx.tsx · ui.tsx · kit.tsx · Captions.tsx
  g63/                              el molde: SemaforoLeads.tsx (SYN-G63) + chars.tsx (Panel, monólogo) + words.json
  g57/                              chars.tsx para diálogo (Panel y Dueño) + lines.json y words.json
remotion/public/
  descubrimiento-solar/sfx/         21 sonidos .wav (todos sintetizados, sin derechos de terceros)
  g63/vo.wav                        la voz del G63, para abrir el molde y verlo andar
remotion/sintetizar_sfx.py          el script que genera esos 21 sonidos
```

## Instalación (en la bóveda de Synte)

1. **Skill:** copiá `skill/reel-descubrimiento/` a `Synte/.claude/skills/reel-descubrimiento/`.
2. **Código:** copiá `remotion/src/descubrimiento-solar/` a `Synte/HERRAMIENTAS/REMOTION/src/descubrimiento-solar/`.
   Si ya tenés esa carpeta, compará antes de pisar: lo nuevo es `dopa.tsx` y `g63/`.
3. **Sonidos y voz:** copiá `remotion/public/` adentro de `Synte/HERRAMIENTAS/REMOTION/public/`. Si ya tenés sonidos
   con el mismo nombre (`click-1.wav`, `whoosh-2.wav`…), quedate con los tuyos.
4. **Música:** no viene. Poné un mp3 tuyo, sin derechos, en
   `HERRAMIENTAS/REMOTION/public/descubrimiento-solar/music-b.mp3` (o pasale otra ruta a `SoundTrack music="…"`).
5. **Registrar el molde** en `HERRAMIENTAS/REMOTION/src/Root.tsx`, dentro del `Folder` «Synte»:

   ```tsx
   import { SemaforoLeads, G63_DURATION } from "./descubrimiento-solar/g63/SemaforoLeads";
   // …
   <Composition id="SemaforoLeads" component={SemaforoLeads} fps={30} durationInFrames={G63_DURATION} width={1080} height={1920} />
   ```

   Con `npm run dev` en `HERRAMIENTAS/REMOTION` lo ves en el studio.

## Requisitos

- Remotion 4 con `@remotion/media` y `@remotion/google-fonts` (`npm i @remotion/media @remotion/google-fonts`).
- Python 3 con `numpy` y `openai-whisper` (`pip install numpy openai-whisper`). Whisper baja el modelo `small` la
  primera vez.
- `ffmpeg` en el PATH.
- La key de kie en `Synte/.env`, en una línea `kie_ai_api_key=…`. La usa `voces.py`; nunca la imprime ni la sube.
  **No subas el `.env` a ningún repo.**

## Cómo se usa

En Claude Code, abierto en la carpeta `Synte`: `/reel-descubrimiento` o «armá un reel de descubrimiento sobre …».
La skill propone el tema, muestra el guion para aprobar y no gasta créditos de kie hasta que digas que va. Las
reglas de contenido están en `skill/reel-descubrimiento/references/reglas-synte.md`, y la receta del ritmo en
`references/receta-dopamina.md`.

Para medir el ritmo de un render (o de una referencia):

```bash
python .claude/skills/reel-descubrimiento/scripts/ritmo.py video.mp4 --ref referencia.mp4
```

La vara: al menos 85 % del tiempo con movimiento, 5 o más cambios fuertes cada 10 s y ningún tramo quieto de más de
1,5 s.

## Qué no trae, a propósito

- **Credenciales:** ninguna. La key de kie se lee de tu `.env` local.
- **Datos de clientes:** las cifras y los nombres de los casos reales se cambiaron por la ruta del cerebro donde
  están (`WIKI/cliente-<nombre>.md` y `CLIENTES/<Cliente>/resultados.md`).
- **Música y sonidos de origen desconocido:** se cambiaron por sonidos sintetizados con el mismo nombre.
- **El SYN-G57** (el diálogo del embudo): queda solo su `chars.tsx`, que es lo que la skill reusa.
