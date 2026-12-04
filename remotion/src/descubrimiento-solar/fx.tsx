import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, Easing } from "remotion";
import { FPS } from "./ui";

const F = (s: number) => Math.round(s * FPS);

/* ────────────────────────────────────────────────────────────
   Cámara global: empuje lento por escena, golpes de zoom en palabras
   clave, sacudidas en impactos y transición en cada corte.
   Va arriba de todas las escenas y usa el frame global.
   ──────────────────────────────────────────────────────────── */
export type WhipKind = "x" | "y" | "zoom" | "spin";

export const Camera: React.FC<{
  cuts: number[];
  punches?: number[];
  shakes?: number[];
  whip?: WhipKind;
  push?: number;
  children: React.ReactNode;
}> = ({ cuts, punches = [], shakes = [], whip = "x", push = 0.05, children }) => {
  const frame = useCurrentFrame();
  // empuje dentro de cada escena
  const sorted = [0, ...cuts].map(F);
  let sceneStart = 0;
  let sceneEnd = sorted[sorted.length - 1] + F(6);
  for (let i = 0; i < sorted.length; i++) {
    if (frame >= sorted[i]) {
      sceneStart = sorted[i];
      sceneEnd = sorted[i + 1] ?? sceneStart + F(6);
    }
  }
  const prog = Math.min(1, (frame - sceneStart) / Math.max(1, sceneEnd - sceneStart));
  let scale = 1 + push * prog;

  // golpes de zoom
  for (const p of punches) {
    const d = frame - F(p);
    if (d >= 0 && d < 18) scale += 0.09 * Math.exp(-d / 4) * Math.cos(d / 2.2);
  }

  // sacudidas
  let sx = 0;
  let sy = 0;
  let rot = 0;
  for (const s of shakes) {
    const d = frame - F(s);
    if (d >= 0 && d < 14) {
      const k = Math.exp(-d / 3.5) * 22;
      sx += (random(`sx${s}${d}`) - 0.5) * k;
      sy += (random(`sy${s}${d}`) - 0.5) * k;
      rot += (random(`sr${s}${d}`) - 0.5) * k * 0.08;
    }
  }

  // transición en cada corte
  let tx = 0;
  let ty = 0;
  let blur = 0;
  let wz = 0;
  let wr = 0;
  for (const c of cuts) {
    const d = frame - F(c);
    if (d >= -5 && d < 6) {
      const t = d < 0 ? (d + 5) / 5 : 1 - d / 6; // 0→1 al corte, 1→0 después
      const e = Easing.in(Easing.cubic)(t);
      const dir = d < 0 ? -1 : 1;
      blur += e * 26;
      if (whip === "x") tx += dir * e * 420 * (d < 0 ? 1 : -1) * -1;
      if (whip === "y") ty += dir * e * 520 * (d < 0 ? 1 : -1) * -1;
      if (whip === "zoom") wz += e * (d < 0 ? 0.5 : -0.3);
      if (whip === "spin") {
        wr += e * (d < 0 ? 14 : -14);
        wz += e * 0.25;
      }
    }
  }
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${sx + tx}px, ${sy + ty}px) scale(${scale + wz}) rotate(${rot + wr}deg)`,
        filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Destello de color en los cortes (2-3 frames). */
export const Flashes: React.FC<{ at: number[]; color?: string; max?: number }> = ({ at, color = "#fff", max = 0.85 }) => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const a of at) {
    const d = frame - F(a);
    if (d >= 0 && d < 5) o = Math.max(o, max * (1 - d / 5));
  }
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

/** Grano de película animado. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const frame = useCurrentFrame();
  const seed = frame % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.45 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Explosión de partículas (confeti / chispas) a un tiempo dado, en coordenadas de pantalla. */
export const Burst: React.FC<{
  at: number;
  x: number;
  y: number;
  colors: string[];
  count?: number;
  power?: number;
  shape?: "confetti" | "spark" | "coin";
}> = ({ at, x, y, colors, count = 28, power = 34, shape = "confetti" }) => {
  const frame = useCurrentFrame();
  const d = frame - F(at);
  if (d < 0 || d > 45) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = random(`a${at}${i}`) * Math.PI * 2;
        const v = power * (0.45 + random(`v${at}${i}`) * 0.8);
        const px = x + Math.cos(a) * v * d * 0.9;
        const py = y + Math.sin(a) * v * d * 0.9 + 0.9 * d * d;
        const o = interpolate(d, [0, 30, 45], [1, 1, 0]);
        const size = shape === "spark" ? 10 : shape === "coin" ? 34 : 18;
        const r = random(`r${at}${i}`) * 360 + d * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: shape === "spark" ? size * 3.2 : size,
              height: size * (shape === "confetti" ? 0.55 : 1),
              background: colors[i % colors.length],
              borderRadius: shape === "coin" ? "50%" : shape === "spark" ? 6 : 3,
              transform: `rotate(${shape === "spark" ? (a * 180) / Math.PI : r}deg)`,
              opacity: o,
              boxShadow: shape === "spark" ? `0 0 14px ${colors[i % colors.length]}` : undefined,
              border: shape === "coin" ? "4px solid #00000033" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Barras de glitch con separación RGB en los cortes (para el estilo terminal). */
export const Glitch: React.FC<{ at: number[]; colors?: [string, string] }> = ({ at, colors = ["#00FFA3", "#FF2E63"] }) => {
  const frame = useCurrentFrame();
  const active = at.find((a) => frame - F(a) >= -3 && frame - F(a) < 6);
  if (active === undefined) return null;
  const d = frame - F(active);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const y = random(`gy${active}${d}${i}`) * 1920;
        const h = 8 + random(`gh${active}${d}${i}`) * 90;
        const x = (random(`gx${active}${d}${i}`) - 0.5) * 260;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 1080,
              height: h,
              background: colors[i % 2],
              opacity: 0.55,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Barrido de bloques de color en cada corte (para el estilo collage). */
export const ColorWipe: React.FC<{ at: number[]; colors: string[] }> = ({ at, colors }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {at.map((a, k) => {
        const d = frame - F(a);
        if (d < -9 || d > 9) return null;
        return colors.map((c, i) => {
          const t = interpolate(d + i * 1.5, [-9, 0, 9], [-1, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const e = Easing.inOut(Easing.cubic)((t + 1) / 2) * 2 - 1;
          return (
            <div
              key={`${k}-${i}`}
              style={{
                position: "absolute",
                left: -400,
                top: -400,
                width: 1880,
                height: 2720,
                background: c,
                transform: `rotate(-12deg) translateX(${e * 2000}px)`,
              }}
            />
          );
        });
      })}
    </AbsoluteFill>
  );
};

/* ────────────────────────────────────────────────────────────
   Subtítulos cinéticos palabra por palabra, en tres estilos.
   ──────────────────────────────────────────────────────────── */
type W = { w: string; s: number; e: number };

const chunkWords = (all: W[], from: number, to: number, max: number) => {
  const ws = all.filter((x) => x.s >= from - 0.01 && x.s < to);
  const out: W[][] = [];
  let cur: W[] = [];
  ws.forEach((x, i) => {
    cur.push(x);
    const next = ws[i + 1];
    const pause = next ? next.s - x.e > 0.22 : true;
    if (cur.length >= max || pause || /[.,:?!]$/.test(x.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

export type CapStyle = "marker" | "mono" | "sticker";

export const KineticCaptions: React.FC<{
  words: W[];
  ranges: [number, number][];
  style: CapStyle;
  y: number;
  font: string;
  mono?: string;
  keywords?: string[];
  accent: string;
}> = ({ words, ranges, style, y, font, mono, keywords = [], accent }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks = React.useMemo(
    () => ranges.flatMap(([a, b]) => chunkWords(words, a, b, style === "sticker" ? 2 : 3)),
    [words, ranges, style],
  );
  const idx = chunks.findIndex((c, i) => {
    const end = chunks[i + 1] ? Math.min(chunks[i + 1][0].s, c[c.length - 1].e + 0.5) : c[c.length - 1].e + 0.5;
    return t >= c[0].s - 0.03 && t < end;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const local = frame - F(c[0].s);
  const enter = Math.min(1, local / 4);
  const clean = (s: string) => s.replace(/[.,:;]$/, "");
  const isKey = (s: string) => keywords.some((k) => clean(s).toLowerCase().includes(k));
  const tilt = style === "sticker" ? (idx % 2 ? 3 : -3) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: style === "mono" ? 18 : 14,
        transform: `scale(${0.85 + 0.15 * enter}) rotate(${tilt}deg)`,
        opacity: enter,
      }}
    >
      {c.map((x) => {
        const on = t >= x.s - 0.02;
        const now = t >= x.s - 0.02 && t < x.e + 0.05;
        const key = isKey(x.w);
        const pop = now ? 1.12 : 1;
        if (style === "marker") {
          return (
            <span
              key={x.s}
              style={{
                fontFamily: font,
                fontWeight: 900,
                fontSize: 66,
                letterSpacing: -1,
                color: "#0B0B0C",
                padding: "2px 14px",
                borderRadius: 10,
                background: now || key ? (key ? accent : "#FFE14D") : "transparent",
                opacity: on ? 1 : 0.18,
                transform: `scale(${pop}) rotate(${now ? -2 : 0}deg)`,
                display: "inline-block",
              }}
            >
              {clean(x.w)}
            </span>
          );
        }
        if (style === "mono") {
          return (
            <span
              key={x.s}
              style={{
                fontFamily: mono,
                fontWeight: 700,
                fontSize: 52,
                color: key ? accent : now ? "#fff" : "#9ca3af",
                textShadow: key || now ? `0 0 18px ${key ? accent : "#ffffff88"}` : undefined,
                opacity: on ? 1 : 0,
                display: "inline-block",
                textTransform: "uppercase",
              }}
            >
              {clean(x.w)}
            </span>
          );
        }
        return (
          <span
            key={x.s}
            style={{
              fontFamily: font,
              fontWeight: 900,
              fontSize: 96,
              letterSpacing: -2,
              textTransform: "uppercase",
              color: key ? accent : "#fff",
              WebkitTextStroke: "10px #0B0B0C",
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 #0B0B0C",
              opacity: on ? 1 : 0,
              transform: `scale(${on ? pop : 0.4}) translateY(${on ? 0 : 30}px)`,
              display: "inline-block",
            }}
          >
            {clean(x.w)}
          </span>
        );
      })}
    </div>
  );
};

/** Dedo/cursor que toca con onda expansiva. */
export const Tap: React.FC<{ at: number; x: number; y: number; color?: string }> = ({ at, x, y, color = "#FFE14D" }) => {
  const frame = useCurrentFrame();
  const d = frame - F(at);
  if (d < -12 || d > 22) return null;
  const arrive = interpolate(d, [-12, 0], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const press = d >= 0 && d < 5 ? 0.82 : 1;
  const ring = d >= 0 ? d / 18 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      {d >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: -90 * ring,
            top: -90 * ring,
            width: 180 * ring,
            height: 180 * ring,
            borderRadius: "50%",
            border: `8px solid ${color}`,
            opacity: 1 - ring,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: -10 + arrive * 160,
          top: -6 + arrive * 220,
          fontSize: 110,
          transform: `scale(${press}) rotate(-18deg)`,
          filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))",
          opacity: d > 16 ? 1 - (d - 16) / 6 : 1,
        }}
      >
        👆
      </div>
    </div>
  );
};

/** Barrido de luz diagonal sobre un elemento. */
export const Shine: React.FC<{ at: number; w: number; h: number; radius?: number }> = ({ at, w, h, radius = 30 }) => {
  const frame = useCurrentFrame();
  const d = frame - F(at);
  if (d < 0 || d > 16) return null;
  const x = interpolate(d, [0, 16], [-w * 0.6, w * 1.2]);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: -h,
          left: x,
          width: w * 0.28,
          height: h * 3,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)",
          transform: "rotate(20deg)",
        }}
      />
    </div>
  );
};

/* ────────────────────────────────────────────────────────────
   Píldora de subtítulo (estilo saasyass): 2-4 palabras en una caja,
   la palabra que suena invertida.
   ──────────────────────────────────────────────────────────── */
export type PillTheme = {
  bg: string;
  fg: string;
  dim: string;
  hiBg: string;
  hiFg: string;
  border?: string;
  shadow?: string;
  font: string;
  size?: number;
  radius?: number;
};

export const PillCaptions: React.FC<{ words: W[]; y: number; theme: PillTheme; keywords?: string[]; keyColor?: string; range?: [number, number] }> = ({
  words,
  y,
  range = [0, 9999],
  theme,
  keywords = [],
  keyColor,
}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks = React.useMemo(() => chunkWords(words, range[0], range[1], 4), [words, range]);
  const idx = chunks.findIndex((c, i) => {
    const end = chunks[i + 1] ? Math.min(chunks[i + 1][0].s, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.6;
    return t >= c[0].s - 0.03 && t < end;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const local = frame - F(c[0].s);
  const p = Math.min(1, local / 5);
  const clean = (s: string) => s.replace(/[.,:;]$/, "");
  const size = theme.size ?? 60;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          gap: size * 0.22,
          alignItems: "center",
          background: theme.bg,
          border: theme.border,
          borderRadius: theme.radius ?? 18,
          padding: `${size * 0.2}px ${size * 0.35}px`,
          boxShadow: theme.shadow,
          transform: `scale(${0.9 + 0.1 * p}) translateY(${(1 - p) * 12}px)`,
          maxWidth: 980,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {c.map((x, i) => {
          const nextS = c[i + 1] ? c[i + 1].s : x.e + 0.3;
          const now = t >= x.s - 0.03 && t < nextS - 0.03;
          const past = t >= x.s - 0.03;
          const key = keywords.some((k) => clean(x.w).toLowerCase().includes(k));
          return (
            <span
              key={x.s}
              style={{
                fontFamily: theme.font,
                fontWeight: 800,
                fontSize: size,
                letterSpacing: -0.5,
                lineHeight: 1.1,
                padding: `0 ${size * 0.14}px`,
                borderRadius: 8,
                background: now ? theme.hiBg : "transparent",
                color: now ? theme.hiFg : key && keyColor ? keyColor : past ? theme.fg : theme.dim,
              }}
            >
              {clean(x.w)}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Indicador fijo arriba: etapas unidas por una línea, la actual se llena. */
export const Tracker: React.FC<{
  steps: string[];
  starts: number[];
  y?: number;
  ink: string;
  fill: string;
  font: string;
  showFrom?: number;
}> = ({ steps, starts, y = 110, ink, fill, font, showFrom = 0 }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < showFrom) return null;
  const appear = Math.min(1, (frame - F(showFrom)) / 8);
  let cur = -1;
  starts.forEach((s, i) => {
    if (t >= s) cur = i;
  });
  const n = steps.length;
  const W = 940;
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: y, width: W, opacity: appear, transform: `translateY(${(1 - appear) * -30}px)` }}>
      <div style={{ position: "absolute", left: 18, right: 18, top: 16, height: 4, background: ink, opacity: 0.35 }} />
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 16,
          height: 4,
          background: ink,
          width: cur < 0 ? 0 : `${(Math.min(cur, n - 1) / (n - 1)) * (W - 36)}px`,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {steps.map((s, i) => {
          const on = i <= cur;
          const isCur = i === cur;
          const pulse = isCur ? 1 + Math.max(0, 0.25 - (frame - F(starts[i])) / 40) : 1;
          return (
            <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: i === 0 ? "flex-start" : i === n - 1 ? "flex-end" : "center", width: 160 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  border: `4px solid ${ink}`,
                  background: on ? fill : "transparent",
                  transform: `scale(${pulse})`,
                  marginLeft: i === 0 ? 0 : undefined,
                }}
              />
              <div style={{ fontFamily: font, fontWeight: 700, fontSize: 24, color: ink, marginTop: 10, letterSpacing: 1, textTransform: "uppercase", whiteSpace: "nowrap", opacity: on ? 1 : 0.55 }}>
                {s}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
