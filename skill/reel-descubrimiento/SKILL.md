---
name: reel-descubrimiento
description: >
  Produce reels orgánicos de descubrimiento (TOFU) para el Instagram de Synte (@synte.ai), editados 100% con IA, al
  estilo de @saasyass. Cubre todo el camino: tema y guion con código SYN-G, voces de ElevenLabs por kie (monólogo o
  diálogo entre el Dueño y el Panel), tiempos por palabra con Whisper, animación en Remotion con un mundo visual
  propio y ritmo dopamínico (personaje que salta de lugar, entradas, transiciones y un sonido por cada cosa que
  entra, con el kit dopa.tsx y el medidor ritmo.py), render en CREATIVOS/SYNTE/organico/ y registro en el cerebro. Usar SIEMPRE que pidan «otro video como el
  del embudo», «armá un reel de descubrimiento», «contenido orgánico para Synte», «un video tipo saasyass», «hacé uno
  como el G57», «video para meter seguidores al perfil», «reel con comentá PALABRA», o cuando pasen la idea o el
  guion de un video para el Instagram de Synte, aunque no digan «skill». No es para anuncios de clientes (eso es el
  paso D del proceso A→F) ni para videos con la cara de Adri a cámara.
---

# Reel de descubrimiento de Synte

Reels de 1 a 2:20 que enseñan un pedazo del sistema que Synte instala en empresas solares y cierran con «Comenta
PALABRA». El objetivo es que dueños de empresas solares de LATAM sigan el perfil y pidan el recurso. Referencia de
formato: @saasyass, cuyos 10 reels con más comentarios están analizados en `references/saasyass-top10.md`. Piezas
modelo: `CREATIVOS/SYNTE/organico/2026-12-01_embudo-solar/` (SYN-G57, diálogo de 2:19) para el guion en niveles y
`CREATIVOS/SYNTE/organico/2026-12-04_semaforo-leads/` (SYN-G63 v2, monólogo de 1:36) para el **ritmo**: es la vara
de dinamismo que aprobó Martiniano.

**Ningún reel se entrega quieto.** Lo que no se mueve no retiene, y la v1 del G63 se rechazó por eso.
`references/receta-dopamina.md` trae la receta con números, `dopa.tsx` el kit y `scripts/ritmo.py` el control.

Leé antes de arrancar:
- `references/reglas-synte.md`: las correcciones de Martiniano y los guardarraíles. Es lo que más pesa.
- `references/formatos.md`: estructuras de guion, ángulos solares sacados del top 10, mundos visuales ya usados y
  piezas de Remotion que se reusan.
- `references/receta-dopamina.md`: cómo se mueve todo (personaje, entradas, cortes, microanimaciones, sonido) y la
  vara que mide `ritmo.py`. Leela antes del paso 5.

## 1. Tema y estructura

Si el pedido no trae tema, proponé 3 de la tabla de ángulos de `formatos.md` que no estén hechos (buscá los códigos
en `OUTPUTS/SYNTE/2026-12-01-guiones-organico-tofu-descubrimiento.md`). Para cada uno, en una línea: gancho,
estructura, mundo visual y palabra del CTA. Lo que más comentarios junta en la referencia es **explicar un sistema
entero en niveles con un mapa fijo en pantalla**, así que ante la duda elegí eso.

Si Martiniano pasa un reel de referencia (link de IG o `.mp4`):

1. Bajalo a `CREATIVOS/_referencias/descubrimiento-ia/`.
2. Transcribilo con Whisper.
3. Armá dos hojas de contacto con ffmpeg:
   - **la estructura entera:** `fps=48/<duración>,scale=180:-1,tile=8x6`;
   - **el movimiento:** 2 o 3 ventanas de 8 s con `fps=6,scale=160:-1,tile=8x6`. Ahí se ve cada cuánto salta el
     personaje, cómo entran las cosas y cómo son los cortes.
4. Medí la referencia con `scripts/ritmo.py <ref.mp4>`. Ese número es la vara a igualar.
5. Dejá una `ficha.md` al lado con la estructura, la estética y qué se adapta.

Adaptá la estructura y el ritmo, nunca el texto. Si Martiniano pide «como el original», se toma la estética general
(hoja blanca, stickers, barra fija), **pero el personaje es siempre el nuestro**: nunca se dibuja el de la
referencia, aunque sea de una serie conocida y se lo cambie de nombre o de color.

**Código:** el siguiente `SYN-G<nn>` libre. Buscá el más alto con
`grep -rhoE "SYN-G[0-9]+" OUTPUTS WIKI CREATIVOS/SYNTE | sort -t G -k2 -n | tail -1`.

## 2. Guion (para aprobar antes de producir)

Escribilo en tuteo neutro, con frases que se digan en voz alta. Mostralo como tabla `# · Quién · Texto · Qué se ve` y
pará: **no se gastan créditos de kie hasta que Martiniano diga que va.** Chequeá antes de mostrarlo:

- [ ] Gancho en los primeros 3 s: número contra número, escena que duele o pregunta con el resultado.
- [ ] Una sola idea grande. El mapa o los niveles se nombran al principio y se recorren en orden.
- [ ] Datos reales con fuente, o marcados ILUSTRATIVO. Nada que choque con los guardarraíles.
- [ ] Palabras de Synte: «auditoría solar», «página de conversión», la IA agenda.
- [ ] Largo: unas 150 palabras por minuto con la voz acelerada. Monólogo hasta 75 s; diálogo hasta 2:20.
- [ ] CTA: «Comenta PALABRA y te mando …» con un recurso concreto que se sume a la Biblioteca.

## 3. Voces

Carpeta de la pieza: `CREATIVOS/SYNTE/organico/AAAA-MM-DD_<slug>/`.

- **Diálogo:** `lineas.tsv` con `P<TAB>texto` (el Panel, voz Chris) o `D<TAB>texto` (el Dueño, voz Brian).
- **Monólogo:** `vo.txt` con `[confident]` al principio (voz Chris).

```bash
python .claude/skills/reel-descubrimiento/scripts/voces.py "CREATIVOS/SYNTE/organico/<carpeta>"
```

El script genera una línea por archivo (así un cambio regenera solo esa línea), recorta silencios, acelera 6-7%,
normaliza a -14 LUFS y escribe `vo.wav` + `lines.json`. Si cambia el texto de una línea, editá `lineas.tsv` y corré
`--rehacer 6,8`. Si pasa de 2:20, recortá el guion: no aceleres más.

## 4. Tiempos por palabra

```bash
python .claude/skills/reel-descubrimiento/scripts/alinear.py "CREATIVOS/SYNTE/organico/<carpeta>" "términos del tema"
```

Revisá lo que imprime: Whisper escribe mal números y palabras técnicas («400», «objesiones»). Corregilo con
`--fix "400=cuatrocientas,objesiones=objeciones"`, porque las animaciones buscan esas palabras.

## 5. Animación en Remotion

En `HERRAMIENTAS/REMOTION`:

1. Copiá `vo.wav` a `public/g<nn>/` y `words.json` (+ `lines.json`) a `src/descubrimiento-solar/g<nn>/`.
2. Creá el componente en `src/descubrimiento-solar/g<nn>/` y registralo en `src/Root.tsx` dentro del `Folder`
   «Synte» (1080×1920, 30 fps, duración = fin de la voz + 1,4 s).
3. **Arrancá del molde de ritmo, no de cero:** copiá la estructura de `g63/SemaforoLeads.tsx` (tiempos de escena
   → `SCENES` → `PLACE` → `PTL` → `FX` → componente) y cambiá el mundo y las escenas. Del kit `dopa.tsx` sale todo
   lo que mueve:
   - `Pop fx`, `Scene`, `Stamp`, `Count`, `Tap`, `Bubble` y `Chat`;
   - `MovingChar` + `SPOTS` (el personaje que salta);
   - `DopaCamera`, `BlockFx` y `MovingDots`;
   - `autoSfx` + `SoundTrack`.
4. Personajes:
   - **monólogo:** copia de `g63/chars.tsx` (el Panel, con `T("palabra", desde)` y boca por palabra);
   - **diálogo:** copia de `g57/chars.tsx` (`K(línea, "palabra")`).
5. Cada animación entra en el segundo de una palabra, no a ojo. Seguí `references/receta-dopamina.md`:
   - el personaje cambia de lugar en cada escena;
   - 5 o 6 primeros planos;
   - dos entradas seguidas nunca iguales;
   - una microanimación en cada escena larga;
   - un sonido por cada cosa que entra.
6. Envolvé todo en el marco de zona segura (`SAFE` en el G63). La barra fija y el personaje van fuera de la cámara,
   para que los whips no los sacudan.
7. Mundo visual **distinto** de los ya usados (tabla en `formatos.md`). Sobre fondo claro, tinta negra y un acento;
   el verde de Synte (`#10B981`) solo si el mundo lo pide.
8. Otras piezas, si el mundo las pide: `fx.tsx` (Burst, Glitch, Tracker, KineticCaptions), `kit.tsx` y `ui.tsx`.

Antes del render completo: `npx tsc --noEmit` y una tira de revisión:

```bash
python .claude/skills/reel-descubrimiento/scripts/tira.py <Composicion> "<scratchpad>/tira.png" 8 --duracion <seg>
```

Sumá a la tira cuadros 0,1 s después de un salto del personaje (para ver la estela) y uno de cada primer plano.
Mirá la tira como la miraría Adri:
- ¿se sale algo de la zona segura?;
- ¿hay texto que tape a un personaje, o un primer plano que tape el contenido?;
- ¿las metáforas están bien dibujadas?;
- ¿sobra espacio vacío abajo?

Corregí y recién ahí renderizá.

## 6. Render y entrega

Si ya hay un render, movelo a `v<N>/` con su `lineas.tsv`, `lines.json` y `words.json` antes de pisarlo. Renderizá en
segundo plano: un diálogo de 2 min tarda varios minutos.

```bash
cd HERRAMIENTAS/REMOTION && npx remotion render <Composicion> "../../CREATIVOS/SYNTE/organico/<carpeta>/SYN-G<nn>_<slug>.mp4" --log=error
```

Después del render:

1. **Limitador**, porque con tantos efectos el pico llega a 0 dB. Copia del video sin recodificar y audio limitado a
   -1 dB, sin subir el volumen (`level=false`):
   ```bash
   ffmpeg -y -i SYN-G<nn>_<slug>.mp4 -c:v copy -af "volume=0.9,alimiter=limit=0.85:attack=2:release=60:level=false" -c:a aac -b:a 192k tmp.mp4 && mv tmp.mp4 SYN-G<nn>_<slug>.mp4
   ```
2. **Ritmo.** Corré `python .claude/skills/reel-descubrimiento/scripts/ritmo.py <video.mp4>`. Si dice FALTA RITMO o
   marca un tramo «← corregir», poné una microanimación o un salto en ese segundo y volvé a renderizar antes de
   mostrarlo.
3. **Copia para subir**, de menos de 10 MB:
   `ffmpeg -i <video> -c:v libx264 -b:v 600k -maxrate 700k -bufsize 1400k -preset slow -c:a aac -b:a 96k -movflags +faststart subida/SYN-G<nn>_ig.mp4`.
4. **Leyenda** en `caption.txt`.

Mostrale a Martiniano la tira final, el resultado de `ritmo.py` y la ruta del `.mp4`. Las correcciones suelen ser dos
o tres rondas: aplicá cada ronda entera y re-renderizá.

## 7. Registro en el cerebro

- **Guion:** a `OUTPUTS/SYNTE/2026-12-01-guiones-organico-tofu-descubrimiento.md`, en una sección
  `## SYN-G<nn> — <título>`. Lleva referencia, formato, voces, composición, ruta del video, entrega del CTA, tabla del
  guion y las decisiones de Martiniano con fecha.
- **Biblioteca:** sumá la Herramienta nueva en `OUTPUTS/SYNTE/2026-12-01-biblioteca-agentes-ia-solar.md` y recordá
  que falta pasarla al Google Doc.
- **Changelog:** entrada nueva arriba en `WIKI/changelog.md`, con Procesado, Cambios y Conexiones nuevas.
- **Memoria:** si Martiniano corrigió algo que vale para todos los reels, sumalo a `references/reglas-synte.md` de
  esta skill y a `OUTPUTS/memoria.md`.
