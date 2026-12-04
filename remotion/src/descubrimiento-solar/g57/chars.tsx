import React from "react";
import { useCurrentFrame, spring } from "remotion";
import words from "./words.json";
import lines from "./lines.json";

export const FPS = 30;
export const INK = "#151412";
export const PAPER = "#F1EBDD";
export const PAPER2 = "#FBF7EE";
export const YEL = "#FFD23F";
export const PINK = "#FF4F8B";
export const GREEN = "#1FA35A";
export const BLUE = "#2F6BFF";
export const GREY = "#B9B3A6";
export const ORANGE = "#FF7A1A";
export const SKIN = "#F2C29B";

type Wd = { w: string; s: number; e: number };
type Ln = { i: number; sp: string; text: string; start: number; end: number };
export const WORDS = words as Wd[];
export const LINES = lines as Ln[];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ]/g, "");

/** Segundo en que se dice `word` (n-ésima vez) dentro de la línea `li`. Si no la encuentra, el inicio de la línea. */
export const K = (li: number, word: string, nth = 0): number => {
  const L = LINES[li];
  const target = norm(word);
  const hits = WORDS.filter((x) => x.s >= L.start - 0.2 && x.s <= L.end + 0.1 && norm(x.w).includes(target));
  return hits[nth] ? hits[nth].s : hits.length ? hits[hits.length - 1].s : L.start;
};
export const LS = (li: number) => LINES[li].start;
export const LE = (li: number) => LINES[li].end;

/** Apertura de boca 0..1 para un personaje en el segundo t. */
export const talkOf = (sp: "P" | "D", t: number) => {
  const inLine = LINES.some((l) => l.sp === sp && t >= l.start - 0.05 && t <= l.end + 0.05);
  if (!inLine) return 0;
  const w = WORDS.find((x) => t >= x.s && t < x.e + 0.03);
  if (!w) return 0.05;
  return 0.3 + 0.7 * Math.abs(Math.sin(t * 23 + w.s * 7));
};

/* ─────────────── sistema de poses ─────────────── */
type Brows = "neutral" | "up" | "worried" | "skeptic" | "angry" | "think";
type Eyes = "normal" | "wide" | "half" | "happy" | "down" | "closed";
type Pose = {
  aL: number; // hombro izq (0 = abajo, + = hacia afuera/arriba)
  bL: number; // codo izq (relativo al brazo)
  aR: number;
  bR: number;
  tilt: number; // inclinación de la cabeza / del panel
  lean: number; // inclinación del cuerpo
  brows: Brows;
  eyes: Eyes;
  look: [number, number]; // dirección de la mirada
  prop?: "phone" | "thumb" | "finger";
  hop?: boolean;
};

const lerp = (a: number, b: number, m: number) => a + (b - a) * m;

/** Toma una línea de tiempo [segundo, pose] y devuelve la pose mezclada con resorte + el pulso del cambio */
const usePose = <T extends string>(timeline: [number, T][], table: Record<T, Pose>) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < timeline.length; i++) if (t >= timeline[i][0]) idx = i;
  const cur = table[timeline[idx][1]];
  const prev = table[timeline[Math.max(0, idx - 1)][1]];
  const since = frame - Math.round(timeline[idx][0] * FPS);
  const m = idx === 0 ? 1 : spring({ frame: since, fps: FPS, config: { damping: 11, mass: 0.55, stiffness: 230 } });
  const pose: Pose = {
    aL: lerp(prev.aL, cur.aL, m),
    bL: lerp(prev.bL, cur.bL, m),
    aR: lerp(prev.aR, cur.aR, m),
    bR: lerp(prev.bR, cur.bR, m),
    tilt: lerp(prev.tilt, cur.tilt, m),
    lean: lerp(prev.lean, cur.lean, m),
    brows: m > 0.5 ? cur.brows : prev.brows,
    eyes: m > 0.5 ? cur.eyes : prev.eyes,
    look: [lerp(prev.look[0], cur.look[0], m), lerp(prev.look[1], cur.look[1], m)],
    prop: m > 0.45 ? cur.prop : prev.prop,
    hop: cur.hop,
  };
  // squash & stretch al cambiar de pose
  const pulse = idx === 0 ? 0 : Math.exp(-since / 4) * Math.sin(since / 1.6) * (since >= 0 ? 1 : 0);
  const hopY = cur.hop && since >= 0 && since < 14 ? -Math.sin((since / 14) * Math.PI) * 34 : 0;
  return { pose, pulse, hopY, frame, t };
};

/** Brazo de dos tramos. side = -1 izquierda, +1 derecha */
const Arm: React.FC<{ x: number; y: number; a: number; b: number; side: 1 | -1; l1: number; l2: number; color: string; hand: string; w?: number; prop?: Pose["prop"] }> = ({ x, y, a, b, side, l1, l2, color, hand, w = 22, prop }) => {
  const r1 = (a * Math.PI) / 180;
  const ex = x + Math.sin(r1) * l1 * side;
  const ey = y + Math.cos(r1) * l1;
  const r2 = ((a + b) * Math.PI) / 180;
  const hx = ex + Math.sin(r2) * l2 * side;
  const hy = ey + Math.cos(r2) * l2;
  const d = `M ${x} ${y} L ${ex} ${ey} L ${hx} ${hy}`;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w - 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {prop === "phone" ? (
        <g transform={`translate(${hx} ${hy}) rotate(${-side * 10})`}>
          <rect x={-18} y={-30} width={36} height={58} rx={7} fill={INK} />
          <rect x={-13} y={-24} width={26} height={44} rx={4} fill={BLUE} />
        </g>
      ) : null}
      <circle cx={hx} cy={hy} r={w * 0.68} fill={hand} stroke={INK} strokeWidth={5} />
      {prop === "thumb" ? <rect x={hx - 5} y={hy - 30} width={11} height={22} rx={5} fill={hand} stroke={INK} strokeWidth={4} /> : null}
      {prop === "finger" ? <rect x={hx - 4} y={hy - 30} width={9} height={22} rx={4} fill={hand} stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};

const Brow: React.FC<{ x: number; y: number; kind: Brows; side: 1 | -1; w?: number; color?: string }> = ({ x, y, kind, side, w = 24, color = INK }) => {
  const rot = { neutral: 0, up: 0, worried: -16, skeptic: side > 0 ? -14 : 6, angry: 18, think: side > 0 ? -18 : 0 }[kind] * side;
  const dy = { neutral: 0, up: -10, worried: -4, skeptic: side > 0 ? -10 : 2, angry: 2, think: side > 0 ? -12 : 0 }[kind];
  return <rect x={x - w / 2} y={y + dy - 4} width={w} height={8} rx={4} fill={color} transform={`rotate(${rot} ${x} ${y + dy})`} />;
};

const Eye: React.FC<{ x: number; y: number; kind: Eyes; look: [number, number]; r: number; blink: number; white?: boolean }> = ({ x, y, kind, look, r, blink, white }) => {
  if (kind === "happy") return <path d={`M ${x - r} ${y + 2} Q ${x} ${y - r * 1.2} ${x + r} ${y + 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  if (kind === "closed" || blink < 0.3) return <path d={`M ${x - r} ${y} L ${x + r} ${y}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  const sy = kind === "half" ? 0.55 : kind === "wide" ? 1.25 : kind === "down" ? 0.8 : 1;
  const px = x + look[0] * r * 0.45;
  const py = y + look[1] * r * 0.45 + (kind === "down" ? r * 0.3 : 0);
  if (white)
    return (
      <g>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.12 * sy} fill="#fff" stroke={INK} strokeWidth={6} />
        <circle cx={px} cy={py} r={r * 0.42} fill={INK} />
        <circle cx={px - r * 0.14} cy={py - r * 0.16} r={r * 0.13} fill="#fff" />
        {kind === "half" ? <rect x={x - r - 3} y={y - r * 1.3} width={r * 2 + 6} height={r * 0.95} fill="#1D3B8B" /> : null}
      </g>
    );
  return <ellipse cx={px} cy={py} rx={r * 0.6} ry={r * 0.78 * sy} fill={INK} />;
};

const useBlink = (frame: number, seed: number) => {
  const p = (frame + seed) % 104;
  return p < 3 ? 0 : 1;
};

/** Recorte tipo sticker: borde blanco grueso + sombra suave */
export const Sticker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      filter:
        "drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 12px 14px rgba(0,0,0,0.22))",
    }}
  >
    {children}
  </div>
);

/* ─────────────── El Dueño ─────────────── */
type DP = "phone" | "worried" | "crossed" | "ask" | "listen" | "surprised" | "self" | "happy" | "thumbs" | "money" | "relaxed";
const DPOSES: Record<DP, Pose> = {
  relaxed: { aL: 12, bL: 6, aR: 12, bR: 6, tilt: 0, lean: 0, brows: "neutral", eyes: "normal", look: [0.6, 0] },
  phone: { aL: -15, bL: -105, aR: 14, bR: 8, tilt: 8, lean: 2, brows: "worried", eyes: "down", look: [-0.3, 1], prop: "phone" },
  worried: { aL: 150, bL: 55, aR: 150, bR: 55, tilt: -4, lean: 0, brows: "worried", eyes: "wide", look: [0, -0.2], hop: true },
  crossed: { aL: -30, bL: -118, aR: -30, bR: -118, tilt: -5, lean: -3, brows: "skeptic", eyes: "half", look: [0.8, 0] },
  ask: { aL: 12, bL: 6, aR: 70, bR: -75, tilt: -8, lean: 3, brows: "up", eyes: "normal", look: [0.9, -0.2], hop: true },
  listen: { aL: 12, bL: 6, aR: -22, bR: -142, tilt: 6, lean: 0, brows: "think", eyes: "normal", look: [0.7, -0.5] },
  surprised: { aL: 70, bL: 40, aR: 70, bR: 40, tilt: 0, lean: -4, brows: "up", eyes: "wide", look: [0.6, -0.4], hop: true },
  self: { aL: 12, bL: 6, aR: -12, bR: -150, tilt: -6, lean: 2, brows: "up", eyes: "normal", look: [0.8, 0], prop: "thumb" },
  money: { aL: 40, bL: -95, aR: 40, bR: -95, tilt: -6, lean: 3, brows: "up", eyes: "normal", look: [0.9, -0.2] },
  happy: { aL: 160, bL: -15, aR: 160, bR: -15, tilt: 0, lean: 0, brows: "up", eyes: "happy", look: [0, 0], hop: true },
  thumbs: { aL: 12, bL: 6, aR: 55, bR: -125, tilt: -6, lean: 2, brows: "up", eyes: "happy", look: [0.6, 0], prop: "thumb", hop: true },
};

const DTL: [number, DP][] = [
  [0, "phone"],
  [K(0, "tres"), "worried"],
  [LS(1) + 0.4, "crossed"],
  [K(2, "distribuidora"), "surprised"],
  [LS(3), "ask"],
  [LS(4) + 0.4, "listen"],
  [LS(5), "ask"],
  [LS(6) + 0.4, "crossed"],
  [K(6, "ano"), "surprised"],
  [LS(7), "self"],
  [K(8, "no"), "worried"],
  [K(8, "agente"), "listen"],
  [K(8, "agenda"), "surprised"],
  [K(8, "falta"), "worried"],
  [K(8, "antes", 1), "listen"],
  [K(8, "resueltas"), "thumbs"],
  [LS(9), "money"],
  [LS(10) + 0.4, "listen"],
  [K(10, "distribuidora"), "surprised"],
  [K(10, "numero"), "listen"],
  [LS(11), "ask"],
  [LS(12) + 0.4, "listen"],
  [K(12, "firma"), "happy"],
  [K(12, "no"), "crossed"],
  [K(12, "seguimientos"), "listen"],
  [LS(13), "ask"],
  [LS(14) + 0.4, "listen"],
  [K(14, "avisa"), "surprised"],
  [K(14, "objeciones", 1), "listen"],
  [LS(15), "worried"],
  [LS(16) + 0.4, "crossed"],
  [K(16, "medio"), "surprised"],
  [LS(17), "thumbs"],
  [K(17, "firma"), "happy"],
];

export const Duenio: React.FC = () => {
  const { pose: p, pulse, hopY, frame, t } = usePose(DTL, DPOSES);
  const talk = talkOf("D", t);
  const bl = useBlink(frame, 11);
  const bob = Math.sin(t * 2.2) * 4 + talk * 3;
  const sx = 1 + pulse * 0.06;
  const sy = 1 - pulse * 0.07;
  return (
    <Sticker>
      <svg width={300} height={390} viewBox="0 0 300 390" style={{ overflow: "visible" }}>
        <g transform={`translate(0 ${bob + hopY}) translate(150 372) scale(${sx} ${sy}) rotate(${p.lean}) translate(-150 -372)`}>
          {/* piernas y botas */}
          <rect x={108} y={282} width={34} height={80} rx={10} fill="#2E3A59" stroke={INK} strokeWidth={6} />
          <rect x={160} y={282} width={34} height={80} rx={10} fill="#2E3A59" stroke={INK} strokeWidth={6} />
          <rect x={96} y={352} width={54} height={22} rx={9} fill={INK} />
          <rect x={156} y={352} width={54} height={22} rx={9} fill={INK} />
          {/* brazo izquierdo detrás */}
          <Arm x={90} y={198} a={p.aL} b={p.bL} side={-1} l1={54} l2={48} color={ORANGE} hand={SKIN} prop={p.prop === "phone" ? "phone" : undefined} />
          {/* cuerpo con chaleco */}
          <rect x={78} y={170} width={146} height={128} rx={42} fill={ORANGE} stroke={INK} strokeWidth={6} />
          <rect x={84} y={222} width={134} height={14} fill={YEL} stroke={INK} strokeWidth={4} />
          <rect x={84} y={252} width={134} height={14} fill={YEL} stroke={INK} strokeWidth={4} />
          <rect x={146} y={176} width={10} height={118} fill="#E2620E" />
          {/* brazo derecho */}
          <Arm x={212} y={198} a={p.aR} b={p.bR} side={1} l1={54} l2={48} color={ORANGE} hand={SKIN} prop={p.prop === "thumb" || p.prop === "finger" ? p.prop : undefined} />
          {/* cabeza */}
          <g transform={`rotate(${p.tilt} 152 160)`}>
            <circle cx={152} cy={118} r={58} fill={SKIN} stroke={INK} strokeWidth={6} />
            <circle cx={96} cy={124} r={12} fill={SKIN} stroke={INK} strokeWidth={5} />
            {/* casco */}
            <path d="M 92 100 Q 96 40 152 38 Q 210 40 214 100 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={80} y={94} width={148} height={16} rx={8} fill={YEL} stroke={INK} strokeWidth={6} />
            <rect x={146} y={40} width={12} height={54} rx={5} fill="#FFE68A" stroke={INK} strokeWidth={4} />
            <Brow x={154} y={126} kind={p.brows} side={-1} />
            <Brow x={190} y={124} kind={p.brows} side={1} />
            <Eye x={154} y={142} kind={p.eyes} look={p.look} r={9} blink={bl} />
            <Eye x={190} y={142} kind={p.eyes} look={p.look} r={9} blink={bl} />
            {/* cachetes */}
            {p.eyes === "happy" ? (
              <>
                <ellipse cx={134} cy={164} rx={10} ry={6} fill={PINK} opacity={0.6} />
                <ellipse cx={208} cy={164} rx={10} ry={6} fill={PINK} opacity={0.6} />
              </>
            ) : null}
            {/* bigote + boca */}
            <path d="M 150 158 Q 172 148 196 158 Q 186 168 172 162 Q 160 168 150 158 Z" fill="#6B3F1D" stroke={INK} strokeWidth={4} />
            {talk > 0.06 ? (
              <>
                <ellipse cx={173} cy={176} rx={10 + talk * 5} ry={3 + talk * 11} fill={INK} />
                {talk > 0.45 ? <ellipse cx={173} cy={181 + talk * 2} rx={6} ry={3 + talk * 3} fill={PINK} /> : null}
              </>
            ) : p.eyes === "wide" ? (
              <ellipse cx={173} cy={177} rx={8} ry={9} fill={INK} />
            ) : p.eyes === "happy" ? (
              <path d="M 158 172 Q 173 188 188 172" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            ) : p.brows === "worried" ? (
              <path d="M 160 180 Q 173 170 186 180" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            ) : (
              <path d="M 162 176 L 184 176" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            )}
          </g>
        </g>
      </svg>
    </Sticker>
  );
};

/* ─────────────── El Panel ─────────────── */
type PP = "idle" | "point" | "count" | "stop" | "no" | "open" | "shrug" | "happy" | "worried" | "pointUp";
const PPOSES: Record<PP, Pose> = {
  idle: { aL: 22, bL: 12, aR: 22, bR: 12, tilt: 0, lean: 0, brows: "neutral", eyes: "normal", look: [-0.8, 0] },
  worried: { aL: -10, bL: -70, aR: -10, bR: -70, tilt: 4, lean: 0, brows: "worried", eyes: "normal", look: [-0.9, 0.2] },
  point: { aL: 112, bL: -6, aR: 22, bR: 12, tilt: -4, lean: -4, brows: "up", eyes: "normal", look: [-0.9, -0.6], prop: "finger" },
  pointUp: { aL: 150, bL: -10, aR: 22, bR: 12, tilt: -6, lean: -3, brows: "up", eyes: "normal", look: [-0.5, -1], prop: "finger" },
  count: { aL: 22, bL: 12, aR: 155, bR: 8, tilt: 5, lean: 2, brows: "up", eyes: "normal", look: [-0.7, -0.2], prop: "finger", hop: true },
  stop: { aL: 85, bL: -25, aR: 22, bR: 12, tilt: -3, lean: -3, brows: "angry", eyes: "half", look: [-1, 0] },
  no: { aL: 22, bL: 12, aR: 140, bR: -15, tilt: 0, lean: 0, brows: "angry", eyes: "half", look: [-1, 0], prop: "finger" },
  open: { aL: 105, bL: -25, aR: 105, bR: -25, tilt: 0, lean: 0, brows: "up", eyes: "wide", look: [-0.6, -0.3], hop: true },
  shrug: { aL: 65, bL: -85, aR: 65, bR: -85, tilt: 6, lean: 0, brows: "skeptic", eyes: "normal", look: [-0.9, 0] },
  happy: { aL: 165, bL: -10, aR: 165, bR: -10, tilt: 0, lean: 0, brows: "up", eyes: "happy", look: [0, 0], hop: true },
};

const PTL: [number, PP][] = [
  [0, "worried"],
  [LS(1), "no"],
  [K(1, "canilla"), "shrug"],
  [LS(2), "count"],
  [K(2, "momento"), "pointUp"],
  [K(2, "distribuidora"), "open"],
  [LS(3), "idle"],
  [LS(4), "point"],
  [K(4, "instagram"), "no"],
  [K(4, "pagina"), "point"],
  [LS(5), "idle"],
  [LS(6), "count"],
  [K(6, "filtra"), "point"],
  [LS(7), "idle"],
  [K(8, "no"), "stop"],
  [K(8, "agente"), "point"],
  [K(8, "falta"), "count"],
  [K(8, "antes", 1), "point"],
  [K(8, "resueltas"), "happy"],
  [LS(9), "idle"],
  [LS(10), "count"],
  [K(10, "agendo"), "pointUp"],
  [K(10, "revisas"), "point"],
  [K(10, "caro"), "open"],
  [K(10, "numero"), "count"],
  [K(10, "visita"), "happy"],
  [LS(11), "idle"],
  [LS(12), "point"],
  [K(12, "firma"), "happy"],
  [K(12, "no", 0), "no"],
  [K(12, "seguimientos"), "count"],
  [K(12, "reactivacion"), "point"],
  [LS(13), "idle"],
  [LS(14), "count"],
  [K(14, "grabada"), "point"],
  [K(14, "avisa"), "pointUp"],
  [K(14, "objeciones", 1), "point"],
  [K(14, "vuelve"), "open"],
  [LS(15), "idle"],
  [LS(16), "shrug"],
  [K(16, "escuchabas"), "point"],
  [LS(17), "count"],
  [K(17, "firma"), "happy"],
];

export const Panel: React.FC = () => {
  const { pose: p, pulse, hopY, frame, t } = usePose(PTL, PPOSES);
  const talk = talkOf("P", t);
  const bl = useBlink(frame, 47);
  const bob = Math.sin(t * 2.4 + 1) * 5 + talk * 3;
  const glint = ((frame % 150) / 150) * 520 - 160;
  const wag = p.prop === "finger" && p.aR > 120 ? Math.sin(t * 14) * 10 : 0;
  const sx = 1 + pulse * 0.07;
  const sy = 1 - pulse * 0.08;
  return (
    <Sticker>
      <svg width={300} height={400} viewBox="0 0 300 400" style={{ overflow: "visible" }}>
        <defs>
          <clipPath id="panelClip">
            <rect x={52} y={40} width={200} height={250} rx={14} />
          </clipPath>
        </defs>
        <g transform={`translate(0 ${bob + hopY}) translate(152 372) scale(${sx} ${sy}) rotate(${p.lean}) translate(-152 -372)`}>
          {/* patas */}
          <path d="M 118 288 L 110 362" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d="M 186 288 L 194 362" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <ellipse cx={102} cy={367} rx={24} ry={10} fill={INK} />
          <ellipse cx={202} cy={367} rx={24} ry={10} fill={INK} />
          {/* brazos (tras el marco) */}
          <Arm x={52} y={176} a={p.aL} b={p.bL} side={-1} l1={48} l2={42} color={INK} hand={PAPER2} w={14} prop={p.prop === "finger" && p.aL > 90 ? "finger" : undefined} />
          <Arm x={252} y={176} a={p.aR + wag} b={p.bR} side={1} l1={48} l2={42} color={INK} hand={PAPER2} w={14} prop={p.prop === "finger" && p.aR > 90 ? "finger" : undefined} />
          <g transform={`rotate(${p.tilt} 152 170)`}>
            {/* marco y celdas */}
            <rect x={42} y={30} width={220} height={270} rx={18} fill="#D5DCE6" stroke={INK} strokeWidth={7} />
            <rect x={52} y={40} width={200} height={250} rx={14} fill="#1D3B8B" />
            <g clipPath="url(#panelClip)">
              {Array.from({ length: 5 }).map((_, i) => (
                <line key={`v${i}`} x1={52 + (i + 1) * 40} y1={40} x2={52 + (i + 1) * 40} y2={290} stroke="#6E8FD6" strokeWidth={3} />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <line key={`h${i}`} x1={52} y1={40 + (i + 1) * 36} x2={252} y2={40 + (i + 1) * 36} stroke="#6E8FD6" strokeWidth={3} />
              ))}
              <rect x={glint} y={-40} width={46} height={420} fill="#ffffff" opacity={0.28} transform={`rotate(24 ${glint} 160)`} />
            </g>
            {/* cara */}
            <Brow x={116} y={96} kind={p.brows} side={-1} w={40} color="#fff" />
            <Brow x={188} y={96} kind={p.brows} side={1} w={40} color="#fff" />
            <Eye x={116} y={142} kind={p.eyes} look={p.look} r={30} blink={bl} white />
            <Eye x={188} y={142} kind={p.eyes} look={p.look} r={30} blink={bl} white />
            <ellipse cx={90} cy={196} rx={14} ry={8} fill={PINK} opacity={0.75} />
            <ellipse cx={214} cy={196} rx={14} ry={8} fill={PINK} opacity={0.75} />
            {talk > 0.06 ? (
              <>
                <ellipse cx={152} cy={216} rx={22 + talk * 6} ry={4 + talk * 20} fill={INK} stroke="#fff" strokeWidth={3} />
                {talk > 0.4 ? <ellipse cx={152} cy={224 + talk * 6} rx={11} ry={4 + talk * 5} fill={PINK} /> : null}
              </>
            ) : p.eyes === "happy" || p.brows === "up" ? (
              <path d="M 126 208 Q 152 238 178 208" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
            ) : p.brows === "worried" ? (
              <path d="M 132 222 Q 152 206 172 222" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
            ) : (
              <path d="M 134 214 L 170 214" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            )}
          </g>
        </g>
      </svg>
    </Sticker>
  );
};
