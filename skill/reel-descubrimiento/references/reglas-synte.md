# Reglas para los reels de descubrimiento de Synte

Salen de las correcciones de Martiniano y Adri mientras se armaban SYN-G54 a G57 (2026-12-01 y 02) y de las reglas
del cerebro. Cada una tiene su porqué: si una situación nueva no encaja, decidí con el porqué.

## Contenido

- **Se adapta al embudo solar real, no al SaaS.** saasyass habla de demos y trials. Nosotros contamos lo que hacemos
  con los clientes, porque eso es lo que después vendemos:
  - anuncio → página de conversión con 4 preguntas (dolor, cuánto paga de luz, techo disponible, si acepta una
    visita), sin VSL;
  - agente de IA por WhatsApp que escribe ni bien se completa la página, pide la factura y, si no es baja, agenda;
  - recordatorios + videos de clientes + preguntas frecuentes antes de la auditoría;
  - auditoría solar (videollamada): primero el motivo, después el techo, la comparación con la distribuidora y
    recién ahí el número;
  - visita: se mide y se firma;
  - seguimientos con sus palabras y después reactivación;
  - CRM o panel: analiza objeciones y ángulos y retroalimenta los anuncios y a Meta.

  Antes de escribir un guion sobre el embudo, leé la página del cliente que sirve de molde en la WIKI (`WIKI/cliente-<nombre>.md`) y el último guion del
  SYN-G57 en `OUTPUTS/SYNTE/2026-12-01-guiones-organico-tofu-descubrimiento.md`.
- **Palabras:**
  - decir «auditoría solar», no «videollamada» (2026-12-02);
  - decir «página de conversión», nunca «quiz» ni «quiz funnel»;
  - la página filtra y pasa a WhatsApp; **la que agenda es la IA**, después de validar la factura;
  - el agente de IA le escribe a todos los que pasan (calientes y tibios); al caliente que no contesta lo llama un
    cold caller; al tibio la IA le hace un setteo con más fricción (más preguntas antes de agendar) (Martiniano, 2026-12-04);
  - las objeciones y las preguntas frecuentes **vuelven a los anuncios**: la página es solo para convertir.
- **Meta:** la mayoría de las empresas solares hace campañas a mensajes de WhatsApp, no formularios. A Meta se le
  avisa solo lo que vale (factura + agenda, instalación pagada), desde el CRM por API de Conversiones.
- **Guardarraíles (mandan siempre):**
  - el precio nunca va por chat;
  - el financiamiento nunca es proactivo;
  - no se revela el monto de corte de factura;
  - el % de ahorro va como piso o condicionado, nunca «factura cero»;
  - cortes de luz solo con baterías;
  - no hay escasez inventada.
- **Datos:** solo casos reales y con fuente. Los casos de clientes que se pueden usar (con sus cifras y frases)
  están en el cerebro: `WIKI/cliente-<nombre>.md` y `CLIENTES/<Cliente>/resultados.md`. Un número de ejemplo se marca
  «ILUSTRATIVO» en pantalla. Sin cifras de plata de clientes que no estén en el cerebro.
- **No se arma un video sobre un caso aislado:** el ángulo tiene que ser un dolor de la mayoría del ICP (dueño de
  empresa solar de LATAM).
- **CTA:** «Comenta PALABRA y te mando …». La palabra es una sola, en mayúsculas, y sirve para medir qué pieza trajo
  el comentario. Todos los CTA entregan la **Biblioteca de agentes de IA para empresas solares**: por cada video nuevo
  se le suma una Herramienta (la última es la 14, Las 6 jugadas del dueño de 20) en
  `OUTPUTS/SYNTE/2026-12-01-biblioteca-agentes-ia-solar.md`. Pasarla al Google Doc queda como pendiente de Martiniano.
- **Registro:** la voz es IA, no la de Adri, así que se usa **tuteo neutro** (sirve en MX, CL, PA y CO). Sin voseo.

## Forma

- **Duración:** monólogo de 50 a 75 s; diálogo de 1:50 a 2:20 (**máximo 2:20**, pedido de Martiniano).
- **Personajes propios**, nunca de una serie conocida:
  - el Dueño, instalador con casco;
  - el Panel, un panel solar con cara que hace de experto.

  Martiniano prefirió el panel antes que un sol.

  Son tipo sticker, con poses y expresiones que cambian en cada idea y boca sincronizada con la voz. Referencia de
  dinamismo: un anuncio de la Biblioteca de Meta (id 949534011354537).
- **Cada video tiene su propio mundo visual.** «Los 3 son iguales» fue la peor crítica. Antes de diseñar, mirá la
  tabla de mundos ya usados en `formatos.md` y elegí otro.
- **Que sea dopamínico:** que algo cambie cada 0,6 a 1,5 s, golpes de cámara en las palabras clave, sellos, contadores
  y confeti en los resultados. Cada animación se engancha a una palabra de la voz, nunca a un segundo a ojo.
- **El personaje no se queda quieto (Martiniano, 2026-12-04, G63 v2):** salta de lugar en cada idea con estela
  (izquierda chico, derecha chico, primer plano grande desde abajo), cambia de pose en cada palabra clave, los
  elementos entran con barridos/caídas/giros con desenfoque de movimiento, cada corte tiene whip o zoom, los cambios de
  bloque llevan barrido de color, y hay un sonido por cada cosa que entra (escribiendo, sello, monedas, timbre…).
  Kit: `dopa.tsx`; molde: `g63/SemaforoLeads.tsx`; receta con números: `receta-dopamina.md`; control: `scripts/ritmo.py`.
- **Zona segura de Instagram:** todo adentro de la guía `CREATIVOS/_referencias/instagram-reels-safe-zone-2025.webp`.
  Arriba queda libre la barra del perfil y abajo la leyenda y los botones. Si sobra espacio blanco abajo, bajá el
  contenido. Nada se sale de la pantalla (pasó con «reactivación»).
- **Las metáforas tienen que estar bien dibujadas:** la caña sale del barco, el sol no tapa, la flecha del nivel 6 al
  1 es una flecha de verdad. Revisá cada cuadro como si fueras Adri: «menos agua y más espacio blanco».

## Proceso

- **El guion va primero y se aprueba antes de producir.** Martiniano lo corrige dos o tres veces; producir antes es
  tirar créditos de kie.
- Las versiones viejas no se borran: cada render anterior va a `v1/`, `v2/`… dentro de la carpeta de la pieza.
- Después de cada render se arma una tira de cuadros para revisar antes de mostrar.
- **Publicar o programar (desde 2026-12-03):** Meta Business Suite → `business.facebook.com/latest/reels_composer`, «Synte IA y synte.ai» (FB + IG). La herramienta de Chrome sube hasta 10 MB: comprimir a `subida/SYN-G<nn>_ig.mp4` (ffmpeg, ~600 kbps). «Añadir vídeo» abre el selector nativo: antes, interceptar `HTMLInputElement.prototype.click` por JS para que el `input[type=file]` quede en el DOM y subir con `file_upload`. Subtítulos automáticos apagados. En «Programar», la hora se cambia con un clic real en horas/minutos y flechas (tipear no anda). Martiniano pidió uno por día; el horario usado es 16:30 (Buenos Aires).
