import React from "react";
import { AbsoluteFill, Sequence, staticFile, interpolate, useCurrentFrame, spring, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { Camera, ColorWipe, Flashes } from "./fx";

/* ════════════════════════════════════════════════════════════════════════════
   KIT DOPAMÍNICO de los reels de descubrimiento (sale del SYN-G63 v2, 2026-12-04).
   Todo lo que hace que un reel «no pare»: entradas con desenfoque, escenas que salen
   encogiéndose, doble cámara (whip + zoom), barridos de bloque, sellos con chispas,
   el personaje que salta de lugar con estela y la pista de sonidos automática.
   Uso: ver g63/SemaforoLeads.tsx (el molde) y la receta de la skill reel-descubrimiento.
   ════════════════════════════════════════════════════════════════════════════ */

const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const useT = () => useCurrentFrame() / FPS;
export const sp = (frame: number, at: number, cfg = { damping: 11, mass: 0.6, stiffness: 190 }) =>
  frame < f(at) ? 0 : spring({ frame: frame - f(at), fps: FPS, config: cfg });
export const abs = (left: number, top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left, top, ...extra });

const INK = "#16181C";

/* ───────── entradas ─────────
   fx: pop (crece) · left/right (barrido lateral con desenfoque) · up (sube) · drop (cae) · spin (gira) · zoom (llega
   desde grande). Variá: dos elementos seguidos nunca con el mismo fx. float: después de entrar flota apenas. */
export type Fx = "pop" | "left" | "right" | "up" | "drop" | "spin" | "zoom";
export const Pop: React.FC<{ at: number; children: React.ReactNode; fx?: Fx; float?: boolean; style?: React.CSSProperties }> = ({
  at,
  children,
  fx = "pop",
  float = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = sp(frame, at);
  if (p <= 0) return <div style={{ ...style, visibility: "hidden" }}>{children}</div>;
  const q = 1 - p;
  let tx = 0;
  let ty = 0;
  let sc = 1;
  let rot = 0;
  let blur = 0;
  if (fx === "pop") {
    sc = 0.35 + 0.65 * p;
    ty = q * 30;
  } else if (fx === "left" || fx === "right") {
    const s = fx === "left" ? -1 : 1;
    tx = s * q * 760;
    rot = s * q * 8;
    blur = Math.abs(q) * 22;
  } else if (fx === "up") {
    ty = q * 520;
    blur = Math.abs(q) * 16;
  } else if (fx === "drop") {
    ty = -q * 560;
    rot = q * 10;
    blur = Math.abs(q) * 16;
  } else if (fx === "spin") {
    rot = -q * 220;
    sc = 0.25 + 0.75 * p;
  } else if (fx === "zoom") {
    sc = 1 + q * 1.8;
    blur = Math.abs(q) * 12;
  }
  const since = t - at;
  const fl = float && since > 0.35 ? Math.sin((t + at * 3) * 2.3) * 5 : 0;
  const fr = float && since > 0.35 ? Math.sin((t + at * 5) * 1.6) * 0.8 : 0;
  return (
    <div
      style={{
        ...style,
        opacity: Math.min(1, p * 2.6),
        transform: `${style?.transform ?? ""} translate(${tx}px, ${ty + fl}px) scale(${sc}) rotate(${rot + fr}deg)`,
        filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

/** Escena: entra en 3 cuadros y sale encogiéndose con desenfoque (el whip de DopaCamera hace el resto). */
export const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < f(from) - 1 || frame > f(to) + 1) return null;
  const inn = interpolate(frame, [f(from), f(from) + 3], [0, 1], clamp);
  const out = interpolate(frame, [f(to) - 5, f(to)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: Math.min(inn, 1 - out), transform: `scale(${1 - out * 0.12})`, filter: out > 0.05 ? `blur(${(out * 10).toFixed(1)}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

/* ───────── piezas de hoja con sombra dura ───────── */
export const Card: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties; pad?: number; ink?: string }> = ({ w, children, style, pad = 26, ink = INK }) => (
  <div style={{ width: w, background: "#fff", border: `4px solid ${ink}`, borderRadius: 22, padding: pad, boxShadow: `8px 8px 0 ${ink}`, boxSizing: "border-box", ...style }}>{children}</div>
);

export const Tag: React.FC<{ children: React.ReactNode; bg?: string; fg?: string; size?: number; style?: React.CSSProperties; ink?: string }> = ({ children, bg = INK, fg = "#fff", size = 26, style, ink = INK }) => (
  <div style={{ display: "inline-block", fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 1, color: fg, background: bg, padding: "6px 16px", borderRadius: 10, border: `3px solid ${ink}`, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

/** Sello que cae grande, rebota y suelta chispas. Poné su `at` en STAMPS para que suene. */
export const Stamp: React.FC<{ at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({ at, children, color = "#FF4D4D", size = 44, rot = -8, style }) => {
  const frame = useCurrentFrame();
  const p = sp(frame, at, { damping: 9, mass: 0.5, stiffness: 260 });
  if (p <= 0) return null;
  const d = frame - f(at);
  return (
    <div style={{ position: "absolute", ...style }}>
      <div
        style={{
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: size,
          color,
          border: `7px solid ${color}`,
          borderRadius: 14,
          padding: "6px 20px",
          background: "#ffffffee",
          whiteSpace: "nowrap",
          transform: `rotate(${rot}deg) scale(${2.4 - 1.4 * p})`,
          opacity: Math.min(1, p * 2),
          filter: p < 0.6 ? `blur(${((0.6 - p) * 14).toFixed(1)}px)` : undefined,
        }}
      >
        {children}
      </div>
      {d >= 2 && d < 16
        ? Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const r = 40 + (d - 2) * 16;
            return (
              <div
                key={i}
                style={abs(140 + Math.cos(a) * r * 1.6, 30 + Math.sin(a) * r * 0.8, { width: 22, height: 7, borderRadius: 4, background: color, opacity: 1 - (d - 2) / 14, transform: `rotate(${(a * 180) / Math.PI}deg)` })}
              />
            );
          })
        : null}
    </div>
  );
};

/** Contador que sube y late mientras cuenta. */
export const Count: React.FC<{ at: number; from?: number; to: number; dur?: number; style?: React.CSSProperties }> = ({ at, from = 0, to, dur = 0.6, style }) => {
  const t = useT();
  const v = Math.round(interpolate(t, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const bump = t >= at && t < at + dur + 0.25 ? 1 + 0.15 * Math.sin(((t - at) / (dur + 0.25)) * Math.PI) : 1;
  return <span style={{ display: "inline-block", transform: `scale(${bump})`, transformOrigin: "0 50%", ...style }}>{t < at ? "—" : v}</span>;
};

/** Dedo que toca con anillo. */
export const Tap: React.FC<{ at: number; x: number; y: number; ring?: string }> = ({ at, x, y, ring = "#FFD23F" }) => {
  const frame = useCurrentFrame();
  const d = frame - f(at);
  if (d < -8 || d > 26) return null;
  const inP = interpolate(d, [-8, 0], [0, 1], clamp);
  const r = d >= 0 ? d / 14 : 0;
  return (
    <div style={abs(x - 40, y - 10, { width: 80, height: 100, opacity: d > 20 ? 1 - (d - 20) / 6 : inP })}>
      {d >= 0 ? <div style={abs(40 - 30 * (1 + r), 10 - 30 * (1 + r), { width: 60 * (1 + r), height: 60 * (1 + r), borderRadius: "50%", border: `5px solid ${ring}`, opacity: Math.max(0, 1 - r) })} /> : null}
      <div style={{ fontSize: 76, transform: `translate(${(1 - inP) * 60}px, ${(1 - inP) * 60}px) rotate(-20deg)` }}>👆</div>
    </div>
  );
};

/* ───────── WhatsApp ───────── */
const WA = "#D9FDD3";
const WAHEAD = "#0B5C4E";

/** Burbuja de WhatsApp; las del bot muestran «escribiendo…» 0,45 s antes. Poné su `at` en BOTS para que suene. */
export const Bubble: React.FC<{ at: number; from: "lead" | "bot"; children: React.ReactNode; ink?: string }> = ({ at, from, children, ink = INK }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = sp(frame, at);
  if (from === "bot" && t >= at - 0.45 && t < at) {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: WA, border: `3px solid ${ink}`, borderRadius: 18, padding: "16px 20px", display: "flex", gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: ink, opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 9 - i * 0.8)) }} />
          ))}
        </div>
      </div>
    );
  }
  if (p <= 0) return null;
  return (
    <div style={{ display: "flex", justifyContent: from === "bot" ? "flex-end" : "flex-start", opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * (from === "bot" ? 120 : -120)}px) scale(${0.8 + 0.2 * p})` }}>
      <div style={{ maxWidth: 440, fontFamily: INTER, fontWeight: 600, fontSize: 32, lineHeight: 1.25, color: ink, background: from === "bot" ? WA : "#fff", border: `3px solid ${ink}`, borderRadius: 18, padding: "12px 18px" }}>{children}</div>
    </div>
  );
};

export const Chat: React.FC<{ title: string; w?: number; h?: number; children: React.ReactNode; dim?: number; ink?: string }> = ({ title, w = 600, h = 640, children, dim, ink = INK }) => {
  const t = useT();
  const d = dim !== undefined && t >= dim;
  return (
    <div style={{ width: w, height: h, background: "#EFE7DE", border: `5px solid ${ink}`, borderRadius: 30, overflow: "hidden", boxShadow: `8px 8px 0 ${ink}`, opacity: d ? 0.45 : 1, display: "flex", flexDirection: "column" }}>
      <div style={{ background: WAHEAD, color: "#fff", fontFamily: INTER, fontWeight: 800, fontSize: 30, padding: "16px 22px", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: "#fff", color: WAHEAD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>☀</div>
        {title}
      </div>
      <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column", gap: 14, justifyContent: "flex-end" }}>{children}</div>
    </div>
  );
};

/* ───────── el personaje que salta de lugar ─────────
   Lugares en coordenadas del diseño (1080 de ancho, zona segura): cx = centro, by = pies, s = escala, flip = mira a
   la derecha. R/L chicos a los costados, C primer plano desde abajo, CR/CL primer plano a un costado. El personaje
   mide 300×400 a escala 1. Regla: cambia de lugar en cada escena, y el contenido de la escena va del otro lado. */
export type Spot = { cx: number; by: number; s: number; flip: boolean };
export const SPOTS = {
  R: { cx: 875, by: 1350, s: 0.9, flip: false },
  L: { cx: 205, by: 1350, s: 0.9, flip: true },
  C: { cx: 540, by: 1660, s: 2.1, flip: false },
  CR: { cx: 890, by: 1690, s: 2.0, flip: false },
  CL: { cx: 190, by: 1690, s: 2.0, flip: true },
  OFF: { cx: 540, by: 2500, s: 2.1, flip: false },
} satisfies Record<string, Spot>;
export const CLOSEUPS: Spot[] = [SPOTS.C, SPOTS.CR, SPOTS.CL];
export const MOVE = 0.32;

const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
/** Dónde está el personaje en el segundo t, con salto en arco, giro al cambiar de lado y aplaste al caer. */
export const spotAt = (place: [number, Spot][], t: number) => {
  let i = 0;
  for (let k = 0; k < place.length; k++) if (t >= place[k][0]) i = k;
  const [t0, cur] = place[i];
  const prev = place[Math.max(0, i - 1)][1];
  const raw = Math.min(1, Math.max(0, (t - t0) / MOVE));
  const m = i === 0 ? 1 : Easing.inOut(Easing.cubic)(raw);
  const fxv = lerp(prev.flip ? -1 : 1, cur.flip ? -1 : 1, m);
  const after = (t - t0 - MOVE) * FPS;
  return {
    cx: lerp(prev.cx, cur.cx, m),
    by: lerp(prev.by, cur.by, m) - Math.sin(m * Math.PI) * 140,
    s: lerp(prev.s, cur.s, m),
    fx: Math.abs(fxv) < 0.15 ? (fxv < 0 ? -0.15 : 0.15) : fxv,
    moving: i > 0 && raw < 1,
    squash: i > 0 && raw >= 1 && after < 20 ? Math.exp(-after / 4) * Math.sin(after / 1.6) : 0,
  };
};

const CharAt: React.FC<{ place: [number, Spot][]; t: number; ghost?: number; children: React.ReactNode }> = ({ place, t, ghost, children }) => {
  const p = spotAt(place, t);
  const sq = p.squash * 0.09;
  return (
    <div
      style={abs(p.cx - 150, p.by - 400, {
        width: 300,
        height: 400,
        transformOrigin: "150px 400px",
        transform: `scale(${p.s * p.fx * (1 + sq)}, ${p.s * (1 - sq)})`,
        opacity: ghost ?? 1,
        filter: ghost !== undefined ? "blur(4px)" : undefined,
      })}
    >
      {children}
    </div>
  );
};

/** El personaje con estela mientras salta. `render` dibuja el personaje (ej. () => <Panel timeline={PTL} />). */
export const MovingChar: React.FC<{ place: [number, Spot][]; render: () => React.ReactNode }> = ({ place, render }) => {
  const t = useT();
  const p = spotAt(place, t);
  return (
    <>
      {p.moving
        ? [4, 3, 2, 1].map((k) => (
            <CharAt key={k} place={place} t={t - k * 0.035} ghost={0.1 + (4 - k) * 0.07}>
              {render()}
            </CharAt>
          ))
        : null}
      <CharAt place={place} t={t}>
        {render()}
      </CharAt>
    </>
  );
};

/* ───────── cámara, transiciones y fondo ───────── */
/** Doble cámara: whip horizontal en los cortes pares y zoom en los impares, con golpes y sacudidas. */
export const DopaCamera: React.FC<{ cuts: number[]; punches?: number[]; shakes?: number[]; push?: number; children: React.ReactNode }> = ({ cuts, punches = [], shakes = [], push = 0.04, children }) => (
  <Camera cuts={cuts.filter((_, i) => i % 2 === 0)} whip="x" punches={punches} shakes={shakes} push={push}>
    <Camera cuts={cuts.filter((_, i) => i % 2 === 1)} whip="zoom" push={0}>
      {children}
    </Camera>
  </Camera>
);

/** Barrido de color en los cambios de bloque + destellos blancos en los golpes fuertes (3-4 por video). */
export const BlockFx: React.FC<{ blocks: number[]; flashes?: number[]; colors: string[] }> = ({ blocks, flashes = [], colors }) => (
  <>
    <ColorWipe at={blocks} colors={colors} />
    <Flashes at={flashes} color="#fff" max={0.45} />
  </>
);

/** Fondo de puntos que se desliza solo (nunca hay un cuadro quieto del todo). */
export const MovingDots: React.FC<{ bg: string; dot: string }> = ({ bg, dot }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: bg, backgroundImage: `radial-gradient(${dot} 2.4px, transparent 2.4px)`, backgroundSize: "36px 36px", backgroundPosition: `${frame * 0.6}px ${frame * 1.1}px` }} />;
};

/* ───────── sonido ─────────
   Archivos en public/descubrimiento-solar/sfx/: whoosh-1..3, whoosh-block, swoosh-up, swoosh-fast, pop-1..3, click-1..3,
   tick, ding, sub-impact, riser, node-1..2, ring, coin, stamp, boing, typing, sparkle.
   Regla: un sonido por cada cosa que entra. autoSfx pone la capa automática; el resto va a mano por palabra. */
export type Sfx = [number, string, number];
export const autoSfx = (o: { cuts: number[]; place: [number, Spot][]; blocks?: number[]; bots?: number[]; stamps?: number[] }): Sfx[] => {
  const WH = ["whoosh-1", "whoosh-2", "whoosh-3"];
  return [
    ...o.cuts.map((c, i): Sfx => [c - 0.08, WH[i % 3], 0.32]),
    ...o.place.slice(1).map(([a]): Sfx => [a, "swoosh-fast", 0.4]),
    ...o.place.filter(([, s]) => CLOSEUPS.includes(s)).map(([a]): Sfx => [a + MOVE - 0.05, "boing", 0.22]),
    ...(o.blocks ?? []).map((b): Sfx => [b - 0.25, "swoosh-up", 0.35]),
    ...(o.bots ?? []).map((m): Sfx => [m - 0.45, "typing", 0.35]),
    ...(o.bots ?? []).map((m): Sfx => [m, "pop-3", 0.45]),
    ...(o.stamps ?? []).map((s): Sfx => [s, "stamp", 0.55]),
  ];
};

/** Voz + música + efectos. Después del render, pasá el limitador de la skill (paso 6) para que no sature. */
export const SoundTrack: React.FC<{ vo: string; fx: Sfx[]; dur: number; music?: string; musicVol?: number }> = ({ vo, fx, dur, music = "descubrimiento-solar/music-b.mp3", musicVol = 0.09 }) => (
  <>
    <Audio src={staticFile(vo)} />
    <Audio src={staticFile(music)} loop volume={(fr) => interpolate(fr, [0, 15, dur - 40, dur], [0, musicVol, musicVol, 0], clamp)} />
    {fx.map(([tt, n, v], i) => (
      <Sequence key={i} from={Math.max(0, f(tt))} durationInFrames={f(2.5)}>
        <Audio src={staticFile(`descubrimiento-solar/sfx/${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </>
);
