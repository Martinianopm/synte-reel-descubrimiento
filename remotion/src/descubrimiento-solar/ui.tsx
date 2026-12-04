import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const { fontFamily: SANS } = loadMontserrat("normal", {
  weights: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin", "latin-ext"],
});
export const { fontFamily: SERIF } = loadSerif("italic", { subsets: ["latin", "latin-ext"] });

export const C = {
  cream: "#F3F1EC",
  ink: "#0B0B0C",
  gray: "#6B6B6B",
  green: "#10B981",
  greenLight: "#34D399",
  dark: "#050505",
};

export const FPS = 30;
export const f = (sec: number) => Math.round(sec * FPS);

/** Spring 0→1 que arranca en `at` (frames relativos a la escena). */
export const usePop = (at: number, damping = 13, mass = 0.7) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass, stiffness: 180 } });
};

export const Pop: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: number;
  y?: number;
  rot?: number;
}> = ({ at, children, style, from = 0.6, y = 40, rot = 0 }) => {
  const p = usePop(at);
  const frame = useCurrentFrame();
  const visible = frame >= at;
  return (
    <div
      style={{
        opacity: visible ? Math.min(1, p * 1.6) : 0,
        transform: `translateY(${(1 - p) * y}px) scale(${from + (1 - from) * p}) rotate(${(1 - p) * rot}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Fondo crema con trama de puntos verde abajo, como la referencia (que la usa en rojo). */
export const CreamBg: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: C.cream, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 760,
        backgroundImage: `radial-gradient(${C.green} 2.2px, transparent 2.6px)`,
        backgroundSize: "18px 18px",
        opacity: 0.22,
        WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
        maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 420,
        backgroundImage: `radial-gradient(#00000022 1.6px, transparent 2px)`,
        backgroundSize: "16px 16px",
        WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
        maskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
      }}
    />
  </div>
);

export const DarkBg: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: C.dark, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse 90% 45% at 50% 0%, ${C.green}55, transparent 70%), radial-gradient(ellipse 80% 40% at 50% 100%, ${C.green}33, transparent 70%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `radial-gradient(#ffffff14 1.6px, transparent 2px)`,
        backgroundSize: "18px 18px",
      }}
    />
  </div>
);

/** Celular de frente con sombra rayada desplazada (detalle de la referencia). */
export const Phone: React.FC<{
  children: React.ReactNode;
  at?: number;
  width?: number;
  height?: number;
  dark?: boolean;
  tilt?: number;
}> = ({ children, at = 0, width = 600, height = 1150, dark = false, tilt = 0 }) => {
  const p = usePop(at, 15, 0.9);
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 22) * 6;
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transform: `translateY(${(1 - p) * 500 + float}px) rotate(${tilt + (1 - p) * 8}deg)`,
        opacity: frame >= at ? 1 : 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: "translate(26px, 26px)",
          borderRadius: 86,
          backgroundImage: `repeating-linear-gradient(135deg, ${C.ink} 0 3px, transparent 3px 9px)`,
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 86,
          background: "#111",
          padding: 18,
          boxShadow: "0 30px 80px rgba(0,0,0,0.35), inset 0 0 0 3px #2a2a2a",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 70,
            overflow: "hidden",
            background: dark ? "#0d0d0f" : "#fff",
            fontFamily: SANS,
          }}
        >
          <div
            style={{
              height: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 46px",
              fontSize: 24,
              fontWeight: 700,
              color: dark ? "#fff" : "#000",
            }}
          >
            <span>10:06</span>
            <div style={{ width: 150, height: 40, borderRadius: 30, background: "#000" }} />
            <span>5G ▮</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

/** Ilustración de un techo con paneles (miniatura de anuncio). */
export const SolarThumb: React.FC<{ hue?: number; w?: number; h?: number; variant?: number }> = ({
  hue = 205,
  w = 240,
  h = 240,
  variant = 0,
}) => {
  const sky = `linear-gradient(180deg, hsl(${hue} 80% 62%), hsl(${hue + 15} 70% 85%))`;
  return (
    <div style={{ position: "relative", width: w, height: h, background: sky, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: w * 0.22,
          height: w * 0.22,
          borderRadius: "50%",
          background: "#FFD54A",
          boxShadow: "0 0 40px #FFD54A",
          right: variant % 2 ? w * 0.62 : w * 0.12,
          top: h * 0.1,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -w * 0.1,
          right: -w * 0.1,
          bottom: 0,
          height: h * 0.55,
          background: variant === 2 ? "#8d6e63" : "#a1887f",
          clipPath: "polygon(0 45%, 50% 0, 100% 45%, 100% 100%, 0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: w * 0.18,
          width: w * 0.64,
          bottom: h * 0.12,
          height: h * 0.3,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 3,
          transform: "perspective(300px) rotateX(28deg)",
        }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              background: "linear-gradient(135deg,#1e3a8a,#0f172a)",
              border: "2px solid #cbd5e1",
            }}
          />
        ))}
      </div>
    </div>
  );
};

/** Barra de progreso de pasos (01/04). */
export const StepProgress: React.FC<{ step: number; localProgress: number }> = ({ step, localProgress }) => (
  <div style={{ position: "absolute", left: 90, right: 90, bottom: 150, fontFamily: SANS }}>
    <div style={{ fontSize: 34, fontWeight: 800, color: C.green, marginBottom: 14 }}>
      0{step}
      <span style={{ color: C.ink, fontSize: 24 }}> / 04</span>
    </div>
    <div style={{ display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((i) => {
        const fill = i < step ? 1 : i === step ? localProgress : 0;
        return (
          <div key={i} style={{ flex: 1, height: 12, borderRadius: 6, background: "#00000022", overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: C.green }} />
          </div>
        );
      })}
    </div>
  </div>
);

export const StepHeader: React.FC<{ step: number; title: string }> = ({ step, title }) => {
  const p = usePop(0);
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: SANS,
        transform: `translateY(${(1 - p) * -40}px)`,
        opacity: p,
      }}
    >
      <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: i === step ? 46 : 14,
              height: 14,
              borderRadius: 7,
              background: i === step ? C.green : "#0000002a",
            }}
          />
        ))}
      </div>
      <div style={{ fontSize: 78, fontWeight: 900, color: C.green, letterSpacing: -1, lineHeight: 1 }}>
        PASO 0{step}
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.ink, marginTop: 12, letterSpacing: -0.5 }}>{title}</div>
    </div>
  );
};

/** Círculo dibujado a mano alrededor de algo. */
export const HandCircle: React.FC<{ at: number; w: number; h: number; color?: string }> = ({
  at,
  w,
  h,
  color = C.green,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - at, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const len = Math.PI * (w + h) * 0.62;
  return (
    <svg width={w + 40} height={h + 40} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
      <ellipse
        cx={(w + 40) / 2}
        cy={(h + 40) / 2}
        rx={w / 2 + 6}
        ry={h / 2 + 4}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t)}
        transform={`rotate(-4 ${(w + 40) / 2} ${(h + 40) / 2})`}
      />
    </svg>
  );
};
