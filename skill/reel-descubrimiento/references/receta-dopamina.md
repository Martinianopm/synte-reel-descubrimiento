# Receta dopamínica

Sale del SYN-G63. La v1 la rechazaron por «poco dinámica» y la v2 la aprobaron como «muchísimo mejor» (Martiniano,
2026-12-04). La regla de fondo: **en un reel nunca hay un segundo quieto.** Cada idea trae un lugar nuevo para el
personaje, un elemento nuevo que entra de una forma nueva y un sonido nuevo.

Todo esto ya está armado en `HERRAMIENTAS/REMOTION/src/descubrimiento-solar/dopa.tsx`. **Partí de ese kit; no copies
código de otro video.** El molde completo que lo usa es `g63/SemaforoLeads.tsx`.

## Los números que hay que cumplir

`scripts/ritmo.py` los mide sobre el render y los compara con la vara.

| Medida | v1 rechazada | v2 aprobada | Referencia snapgram | Vara |
|---|---|---|---|---|
| Tiempo con movimiento | 42 % | 92 % | 88 % | ≥ 85 % |
| Cambios fuertes cada 10 s | 4,2 | 5,4 | 8,3 | ≥ 5 (ideal 8) |
| Tramos quietos > 1,5 s | 7 | 1 | 0 | 0 |

## 1. El personaje salta de lugar (`MovingChar` + `SPOTS`)

- **Cambia de lugar en cada escena**, o sea cada 3 a 6 s. Salta en arco con una estela de 4 fantasmas, se da vuelta
  al cambiar de lado y se aplasta un poco al caer.
- **Dónde va:**
  - **R y L, chico al costado.** Es el lugar por defecto: el contenido va del lado contrario y el personaje lo
    señala. En L mira a la derecha.
  - **C, CR y CL, primer plano desde abajo** (escala 2). Va en el gancho, en el giro («se arregla con…»), en el
    golpe («solo está mirando»), en el resultado (×2) y en el CTA. Son unos 5 o 6 por video, nunca dos seguidos. Con
    primer plano el contenido sube arriba de y ≈ 760.
  - **OFF al principio**, para que el personaje entre subiendo en el segundo 0.
- **Lugares seguidos:** alterná izquierda y derecha. Si una escena dura más de 6 s, metele un salto en el medio,
  sobre una palabra clave.
- **Pose:** cambia en cada palabra clave, cada 1 a 2 s (`PTL`). Las que festejan (`happy`, `open`, `count`) llevan
  salto.
- **Personaje:** siempre el nuestro (el Panel; para un diálogo, el Panel y el Dueño). De una referencia se toma el
  ritmo, nunca el personaje, aunque se lo cambie de color o de nombre.

## 2. Cada cosa entra distinta (`Pop fx`)

- Hay 7 entradas: `left`, `right`, `drop`, `up`, `spin`, `zoom` y `pop`. Las cinco primeras llevan desenfoque de
  movimiento. **Dos elementos seguidos nunca entran igual.**
- Sentidos según el papel del elemento:
  - la tarjeta principal llega de costado (`left` o `right`), del lado donde no está el personaje;
  - las etiquetas giran (`spin`);
  - los números grandes y los logros llegan desde grande (`zoom`);
  - lo que cae del cielo cae (`drop`): monedas, casas, sellos;
  - lo que «sale» sube (`up`).
- Las listas entran escalonadas: opciones cada 0,12 s, personas cada 0,02 a 0,06 s, casas cada 0,08 a 0,12 s.
- `float` viene prendido: después de entrar, el elemento flota apenas. Apagalo solo dentro de listas y grillas.

## 3. Cortes y bloques

- **`DopaCamera`:** whip horizontal en los cortes pares y zoom en los impares. Las escenas salen encogiéndose y con
  desenfoque (`Scene`).
- **`BlockFx`:** barrido de color en los 3 o 4 cambios de bloque (dolor → solución → explicación → caso → CTA), con
  los colores del mundo. También pone destellos blancos en los 3 o 4 golpes más fuertes.
- **Golpes de cámara (`punches`):** en cada número, sello, logro o pregunta nueva, entre 15 y 20 por minuto.
  **Sacudidas (`shakes`):** solo en los 4 o 5 golpes negativos o más fuertes.
- **Fondo:** siempre se mueve (`MovingDots` o el equivalente del mundo visual).
- **Barra fija arriba:** si el mundo tiene un indicador (semáforo, niveles, marcador), late cuando cambia de estado.

## 4. Microanimaciones dentro de las escenas largas

Ninguna escena se queda esperando la próxima palabra. Mientras la voz explica, algo tiene que moverse:
- relojes con las agujas girando;
- termómetros que bajan;
- «escribiendo…» antes de cada mensaje del bot (`Bubble`);
- ondas de una llamada;
- contadores que suben y laten (`Count`);
- personas que saltan;
- el sol de las casas girando;
- renglones que se llenan de a uno;
- tildes que rebotan.

Si `ritmo.py` marca un tramo quieto, ponele una de estas.

## 5. Un sonido por cada cosa que entra

**Capa automática (`autoSfx`):**
- un whoosh en cada corte;
- `swoosh-fast` en cada salto del personaje;
- `boing` al aterrizar en un primer plano;
- `swoosh-up` antes de cada bloque;
- `typing` y `pop-3` en cada mensaje del bot (`bots`);
- `stamp` en cada sello (`stamps`).

**A mano, por palabra:**
- `pop-1`, `pop-2` y `pop-3` en las entradas;
- `tick` en contadores y tildes;
- `coin` en puntos y plata;
- `ring` en llamadas;
- `sparkle` y `ding` en los logros;
- `sub-impact` en los golpes;
- `click-1`, `click-2` y `click-3` en las selecciones y los toques.

**Densidad:** 1,5 a 2 sonidos por segundo (el G63 tiene unos 160 en 96 s). Volumen entre 0,25 y 0,5, música a 0,09.

**Después del render**, el limitador del paso 6 de la skill, porque con tantos efectos juntos el pico llega a 0 dB.

## Revisar antes de renderizar

- **Tira con cuadros a mitad de un salto** (por ejemplo, 0,1 s después de un cambio de lugar), para ver la estela.
  Sumá también cuadros de cada primer plano.
- **En los primeros planos**, que el contenido quede arriba y no lo tape el personaje.
- **Después del render**, `ritmo.py`, y corregir todo tramo marcado «← corregir».
