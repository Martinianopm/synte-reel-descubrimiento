import React from "react";
import { useCurrentFrame } from "remotion";
import defaultWords from "./words.json";
import { C, FPS, SANS } from "./ui";

type W = { w: string; s: number; e: number };
export type Word = W;

/** Agrupa las palabras de la voz en bloques de hasta 3, cortando en pausas y puntuación. */
const chunk = (all: W[], from: number, to: number) => {
  const ws = all.filter((x) => x.s >= from - 0.01 && x.s < to);
  const out: W[][] = [];
  let cur: W[] = [];
  ws.forEach((x, i) => {
    cur.push(x);
    const next = ws[i + 1];
    const pause = next ? next.s - x.e > 0.25 : true;
    if (cur.length >= 3 || pause || /[.,:?]$/.test(x.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

/** Subtítulo debajo del celular, palabra clave en verde (como la referencia). */
export const Captions: React.FC<{ from: number; to: number; bottom?: number; words?: W[] }> = ({ from, to, bottom = 270, words = defaultWords as W[] }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks = React.useMemo(() => chunk(words, from, to), [words, from, to]);
  const active = chunks.find((c, i) => {
    const end = chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.4;
    return t >= c[0].s && t < end;
  });
  if (!active) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: 52,
        fontWeight: 700,
        color: C.ink,
        letterSpacing: -0.5,
      }}
    >
      {active.map((x, i) => {
        const isLast = i === active.length - 1 && active.length > 1;
        const shown = t >= x.s - 0.02;
        return (
          <span
            key={x.s}
            style={{
              color: isLast ? C.green : C.ink,
              opacity: shown ? 1 : 0.15,
              marginRight: 14,
              fontWeight: isLast ? 800 : 700,
            }}
          >
            {x.w.replace(/[.,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};
