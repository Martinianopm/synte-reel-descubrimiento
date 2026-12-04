import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { C, SANS, f, Pop, CreamBg, StepHeader, StepProgress } from "./ui";
import { Captions, Word } from "./Captions";

export type SceneDef = [number, number, React.FC];
export type Fx = [number, string, number];

const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const sc = interpolate(frame, [0, 7], [1.06, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `scale(${sc})` }}>{children}</AbsoluteFill>;
};

/** Armazón de un video de descubrimiento: escenas + voz + música + efectos + subtítulos de los pasos. */
export const Shell: React.FC<{
  scenes: SceneDef[];
  fx: Fx[];
  vo: string;
  music: string;
  end: number;
  words: Word[];
  captions: [number, number];
}> = ({ scenes, fx, vo, music, end, words, captions }) => {
  const dur = f(end);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scenes.map(([a, b, Comp]) => (
        <Sequence key={a} from={f(a)} durationInFrames={f(b) - f(a)} premountFor={15}>
          <Punch>
            <Comp />
          </Punch>
        </Sequence>
      ))}
      <Captions from={captions[0]} to={captions[1]} bottom={250} words={words} />
      <Audio src={staticFile(vo)} />
      <Audio
        src={staticFile(music)}
        volume={(fr) =>
          interpolate(fr, [0, 15, dur - 30, dur], [0, 0.1, 0.1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        }
      />
      {fx.map(([t, n, v], i) => (
        <Sequence key={i} from={f(t)} durationInFrames={f(3)}>
          <Audio src={staticFile(`descubrimiento-solar/sfx/${n}.wav`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Escena de paso sin celular: encabezado PASO 0X, un visual libre al centro y barra de progreso. */
export const StepBoard: React.FC<{ step: number; title: string; dur: number; children: React.ReactNode; top?: number }> = ({
  step,
  title,
  dur,
  children,
  top = 420,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <CreamBg />
      <StepHeader step={step} title={title} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: SANS,
        }}
      >
        {children}
      </div>
      <StepProgress step={step} localProgress={Math.min(1, frame / dur)} />
    </>
  );
};

/** Sello en diagonal (CARO / GANGA / GRATIS). */
export const Stamp: React.FC<{ at: number; text: string; color?: string; rot?: number; size?: number }> = ({
  at,
  text,
  color = C.green,
  rot = -10,
  size = 54,
}) => (
  <Pop at={at} from={2.2} y={0}>
    <div
      style={{
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        color,
        border: `7px solid ${color}`,
        borderRadius: 16,
        padding: "4px 22px",
        transform: `rotate(${rot}deg)`,
        background: "#ffffffd9",
        letterSpacing: 2,
      }}
    >
      {text}
    </div>
  </Pop>
);

/** Flecha que se dibuja. */
export const Arrow: React.FC<{ at: number; w?: number; color?: string; vertical?: boolean }> = ({
  at,
  w = 160,
  color = C.ink,
  vertical = false,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - at, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg
      width={vertical ? 60 : w}
      height={vertical ? w : 60}
      style={{ overflow: "visible", transform: vertical ? "none" : undefined }}
    >
      {vertical ? (
        <>
          <line x1={30} y1={0} x2={30} y2={(w - 20) * t} stroke={color} strokeWidth={8} strokeLinecap="round" />
          {t > 0.9 ? <path d={`M 12 ${w - 30} L 30 ${w - 6} L 48 ${w - 30}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </>
      ) : (
        <>
          <line x1={0} y1={30} x2={(w - 20) * t} y2={30} stroke={color} strokeWidth={8} strokeLinecap="round" />
          {t > 0.9 ? <path d={`M ${w - 30} 12 L ${w - 6} 30 L ${w - 30} 48`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </>
      )}
    </svg>
  );
};

/** Contador animado. */
export const Count: React.FC<{ from: number; to: number; start: number; end: number; prefix?: string; suffix?: string }> = ({
  from,
  to,
  start,
  end,
  prefix = "",
  suffix = "",
}) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [start, end], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <span>
      {prefix}
      {v}
      {suffix}
    </span>
  );
};
