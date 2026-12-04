import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { Grain, Burst, PillCaptions } from "../fx";
import { f, clamp, useT, sp, abs, Fx, Pop, Scene, Card, Tag, Stamp, Count, Tap, Bubble, Chat, Spot, SPOTS, MovingChar, DopaCamera, BlockFx, MovingDots, Sfx, autoSfx, SoundTrack } from "../dopa";
import { Panel, PP, T, LAST, WORDS } from "./chars";

/* SYN-G63 v2 · El semáforo de leads (4 preguntas que filtran).
   Hoja blanca con stickers; barra fija arriba con semáforo; el Panel (personaje propio) salta de lugar en cada idea
   con estela, alterna primer plano desde abajo y plano chico al costado. Entradas variadas, whip/zoom en cada corte,
   barridos de color en los cambios de bloque. Todo se engancha a una palabra con T("palabra", desde). */

const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin", "latin-ext"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin", "latin-ext"] });

const INK = "#16181C";
const BG = "#F6F7F9";
const LINE = "#E3E6EB";
const YEL = "#FFD23F";
const GREEN = "#22C55E";
const AMBER = "#FFB020";
const RED = "#FF4D4D";
const BLUE = "#2F6BFF";
const ICE = "#8EC5FF";
const GREY = "#9AA1AB";

const END = LAST + 1.4;
export const G63_DURATION = f(END);

/* ───────── tiempos de escena ───────── */
const S2 = T("si");
const S3 = T("pierdes");
const S4 = T("se", T("esperando"));
const Q1 = T("1");
const Q2 = T("2");
const Q3 = T("3");
const Q4 = T("4");
const S9 = T("ahora");
const S10 = T("a", T("colores"));
const S11 = T("a", T("dia"));
const S12 = T("imagina");
const S13 = T("le", T("3", T("imagina")));
const S14 = T("el", T("6"));
const S15 = T("asi");
const CTA = T("comenta");
const QS = [Q1, Q2, Q3, Q4];
const CUTS = [S2, S3, S4, Q1, Q2, Q3, Q4, S9, S10, S11, S12, S13, S14, S15, CTA];
const BLOCKS = [S4, S9, S12, CTA];

/* ───────── piezas ───────── */
const Person: React.FC<{ color: string; size?: number; dim?: boolean }> = ({ color, size = 64, dim }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ opacity: dim ? 0.28 : 1 }}>
    <circle cx={32} cy={20} r={13} fill={color} stroke={INK} strokeWidth={4} />
    <path d="M 8 60 Q 8 36 32 36 Q 56 36 56 60 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

const House: React.FC<{ size?: number; panels?: boolean; sun?: boolean }> = ({ size = 160, panels = true, sun }) => {
  const t = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 160 160">
      {sun ? (
        <g transform={`rotate(${t * 40} 128 30)`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={128} y1={4} x2={128} y2={0} stroke={INK} strokeWidth={4} transform={`rotate(${i * 45} 128 30)`} />
          ))}
          <circle cx={128} cy={30} r={20} fill={YEL} stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <path d="M 18 78 L 80 28 L 142 78" fill="#FF8A5B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={30} y={76} width={100} height={70} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={68} y={104} width={24} height={42} fill={INK} />
      {panels ? (
        <g transform="rotate(-39 80 50)">
          <rect x={52} y={40} width={58} height={22} fill={BLUE} stroke={INK} strokeWidth={4} />
          <line x1={71} y1={40} x2={71} y2={62} stroke="#9DB8FF" strokeWidth={3} />
          <line x1={90} y1={40} x2={90} y2={62} stroke="#9DB8FF" strokeWidth={3} />
        </g>
      ) : null}
    </svg>
  );
};

const Building: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg width={size} height={size} viewBox="0 0 160 160">
    <rect x={36} y={14} width={88} height={136} fill="#D9DEE6" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((r) =>
      [0, 1].map((c) => <rect key={`${r}${c}`} x={52 + c * 34} y={30 + r * 28} width={22} height={16} fill="#fff" stroke={INK} strokeWidth={3} />),
    )}
    <rect x={68} y={124} width={24} height={26} fill={INK} />
  </svg>
);

const Doc: React.FC<{ label?: string; w?: number; color?: string }> = ({ label = "COTIZACIÓN", w = 150, color = "#fff" }) => (
  <div style={{ width: w, height: w * 1.25, background: color, border: `4px solid ${INK}`, borderRadius: 10, boxShadow: `5px 5px 0 ${INK}`, padding: 12, boxSizing: "border-box" }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: w * 0.1, color: INK }}>{label}</div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ height: 8, marginTop: 12, width: `${90 - i * 14}%`, background: LINE, borderRadius: 4 }} />
    ))}
  </div>
);

const Bag: React.FC<{ label: string; size?: number; on?: boolean }> = ({ label, size = 150, on }) => (
  <svg width={size} height={size} viewBox="0 0 150 150">
    <path d="M 55 30 L 95 30 L 84 50 L 66 50 Z" fill={on ? YEL : "#F3D98A"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 66 50 Q 18 80 30 128 Q 75 146 120 128 Q 132 80 84 50 Z" fill={on ? YEL : "#F3D98A"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <text x={75} y={110} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={label.length > 2 ? 34 : 42} fill={INK}>
      {label}
    </text>
  </svg>
);

/** Reloj despertador con agujas que giran rápido mientras corren las horas. */
const Clock: React.FC<{ from: number; to: number; size?: number }> = ({ from, to, size = 200 }) => {
  const t = useT();
  const k = interpolate(t, [from, to], [0, 1], clamp);
  const shake = t >= from && t <= to + 0.3 ? Math.sin(t * 60) * 4 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ transform: `rotate(${shake}deg)` }}>
      <circle cx={52} cy={40} r={24} fill={RED} stroke={INK} strokeWidth={6} />
      <circle cx={148} cy={40} r={24} fill={RED} stroke={INK} strokeWidth={6} />
      <circle cx={100} cy={110} r={78} fill="#fff" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={100} y1={42} x2={100} y2={52} stroke={INK} strokeWidth={4} transform={`rotate(${i * 30} 100 110)`} />
      ))}
      <line x1={100} y1={110} x2={100} y2={62} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${k * 360 * 14} 100 110)`} />
      <line x1={100} y1={110} x2={100} y2={78} stroke={RED} strokeWidth={8} strokeLinecap="round" transform={`rotate(${k * 360} 100 110)`} />
      <circle cx={100} cy={110} r={8} fill={INK} />
    </svg>
  );
};

/** Semáforo vertical (sticker) */
const Light: React.FC<{ on: "r" | "y" | "g" | "all" | "none"; size?: number }> = ({ on, size = 1 }) => {
  const lamp = (c: string, k: "r" | "y" | "g") => {
    const lit = on === k || on === "all";
    return <div style={{ width: 70 * size, height: 70 * size, borderRadius: "50%", border: `5px solid ${INK}`, background: lit ? c : "#3A3F47", boxShadow: lit ? `0 0 ${30 * size}px ${c}` : "none" }} />;
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 * size, padding: 16 * size, background: INK, borderRadius: 26 * size, boxShadow: `8px 8px 0 #00000033` }}>
      {lamp(RED, "r")}
      {lamp(AMBER, "y")}
      {lamp(GREEN, "g")}
    </div>
  );
};

/** La página de conversión: un arco con 4 renglones (cada uno entra en fillAt[i]) y una puerta, con semáforo. */
const Gate: React.FC<{ fillAt?: number[]; light: "r" | "y" | "g" | "all" | "none"; scale?: number; label?: string }> = ({ fillAt = [], light, scale = 1, label = "PÁGINA" }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width: 340, transform: `scale(${scale})`, transformOrigin: "0 0", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 10, padding: "10px 14px", background: INK, borderRadius: 22, marginBottom: -6, zIndex: 2 }}>
        {(["r", "y", "g"] as const).map((k) => {
          const c = k === "r" ? RED : k === "y" ? AMBER : GREEN;
          const lit = light === k || light === "all";
          return <div key={k} style={{ width: 38, height: 38, borderRadius: "50%", border: `4px solid #000`, background: lit ? c : "#3A3F47", boxShadow: lit ? `0 0 20px ${c}` : "none" }} />;
        })}
      </div>
      <div style={{ width: 340, height: 400, background: "#fff", border: `7px solid ${BLUE}`, borderRadius: "170px 170px 16px 16px", boxShadow: `8px 8px 0 ${INK}`, position: "relative", boxSizing: "border-box" }}>
        <div style={abs(0, 70, { width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: INK })}>{label}</div>
        {[0, 1, 2, 3].map((i) => {
          const p = fillAt[i] !== undefined ? sp(frame, fillAt[i], { damping: 9, mass: 0.5, stiffness: 260 }) : 0;
          const on = p > 0.02;
          return (
            <div
              key={i}
              style={abs(46, 110 + i * 44, {
                width: 234,
                height: 32,
                borderRadius: 8,
                border: `3px solid ${on ? INK : LINE}`,
                background: on ? "#EAF1FF" : "#fff",
                fontFamily: INTER,
                fontWeight: 800,
                fontSize: 18,
                color: INK,
                display: "flex",
                alignItems: "center",
                paddingLeft: 10,
                boxSizing: "border-box",
                transform: `scale(${on ? 0.6 + 0.4 * p : 1})`,
              })}
            >
              {on ? ["MOTIVO", "LUZ", "TECHO", "VISITA"][i] : ""}
              {on ? <span style={{ marginLeft: "auto", marginRight: 8, color: GREEN }}>✓</span> : null}
            </div>
          );
        })}
        <div style={abs(120, 300, { width: 86, height: 86, background: INK, borderRadius: "43px 43px 0 0" })} />
      </div>
    </div>
  );
};

/* ───────── barra fija arriba ───────── */
const LIGHT_CHANGES = [S4, T("colores"), S10, S11, S12, S13];
const lightAt = (t: number): "r" | "y" | "g" | "all" | "none" => {
  if (t < S4) return "r";
  if (t < T("colores")) return "y";
  if (t < S10) return "all";
  if (t < S11) return "g";
  if (t < S12) return "y";
  if (t < S13) return "r";
  return "g";
};

const TopBar: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const inBar = sp(frame, 0.02);
  const chipsIn = sp(frame, S4);
  const light = lightAt(t);
  const last = LIGHT_CHANGES.filter((c) => t >= c).pop();
  const pulse = last !== undefined && t - last < 0.4 ? 1 + 0.25 * Math.sin(((t - last) / 0.4) * Math.PI) : 1;
  return (
    <>
      <div style={abs(40, 20, { transform: `translateY(${(1 - inBar) * -140}px)` })}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 38, color: INK, background: "#fff", border: `4px solid ${INK}`, borderRadius: 16, padding: "10px 22px", boxShadow: `6px 6px 0 ${INK}` }}>
          <span style={{ background: YEL, padding: "0 8px", borderRadius: 6 }}>4 preguntas</span> que filtran clientes
        </div>
      </div>
      <div style={abs(860, 18, { display: "flex", gap: 8, padding: "10px 12px", background: INK, borderRadius: 18, transform: `translateY(${(1 - inBar) * -140}px) scale(${pulse})` })}>
        {(["r", "y", "g"] as const).map((k) => {
          const c = k === "r" ? RED : k === "y" ? AMBER : GREEN;
          const lit = light === k || light === "all";
          return <div key={k} style={{ width: 40, height: 40, borderRadius: "50%", border: "4px solid #000", background: lit ? c : "#3A3F47", boxShadow: lit ? `0 0 18px ${c}` : "none" }} />;
        })}
      </div>
      <div style={abs(40, 112, { display: "flex", gap: 12, opacity: Math.min(1, chipsIn * 2), transform: `translateY(${(1 - chipsIn) * -20}px)` })}>
        {["MOTIVO", "LUZ", "TECHO", "VISITA"].map((n, i) => {
          const on = t >= QS[i];
          const b = on ? sp(frame, QS[i], { damping: 7, mass: 0.5, stiffness: 260 }) : 1;
          return (
            <div
              key={n}
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 22,
                padding: "6px 14px",
                borderRadius: 10,
                border: `3px solid ${on ? INK : "#C8CDD4"}`,
                background: on ? YEL : "#fff",
                color: on ? INK : GREY,
                transform: `scale(${on ? 0.6 + 0.4 * b : 1})`,
              }}
            >
              {i + 1} · {n}
            </div>
          );
        })}
      </div>
    </>
  );
};

/* ───────── el Panel que salta de lugar ───────── */
const { R, L, C, CR, OFF } = SPOTS;
const PLACE: [number, Spot][] = [
  [-1, OFF],
  [0, C],
  [S2, L],
  [T("cotizas"), R],
  [S3, CR],
  [S4, C],
  [Q1, R],
  [Q2, L],
  [Q3, R],
  [Q4, L],
  [T("no", T("dice")), C],
  [S9, R],
  [S10, CR],
  [S11, R],
  [S13, L],
  [S14, C],
  [S15, R],
  [CTA, CR],
];

/* ───────── escenas ───────── */
const S01: React.FC = () => (
  <>
    <Pop at={0.1} fx="drop" style={abs(50, 190)}>
      <Gate light="r" scale={1.05} />
    </Pop>
    <Pop at={T("dificil")} fx="spin" style={abs(70, 660)}>
      <Tag bg={RED} size={44}>+ DIFÍCIL</Tag>
    </Pop>
    <Pop at={T("instalar")} fx="right" style={abs(520, 210)}>
      <Card w={500} style={{ textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
          <House size={160} />
          <Pop at={T("doble")} fx="zoom" float={false}>
            <House size={160} />
          </Pop>
        </div>
        <Pop at={T("doble")} fx="zoom" float={false}>
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 110, color: INK, lineHeight: 1 }}>×2</div>
        </Pop>
        <Tag bg={GREEN} fg={INK} style={{ marginTop: 10 }}>INSTALACIONES</Tag>
      </Card>
    </Pop>
    <Burst at={T("doble")} x={770} y={420} colors={[YEL, GREEN, BLUE, RED]} count={36} />
    <Burst at={T("doble")} x={770} y={420} colors={[YEL]} count={10} shape="coin" power={26} />
  </>
);

const S02: React.FC = () => (
  <>
    <Pop at={T("anuncio")} fx="drop" style={abs(40, 200)}>
      <Card w={290} pad={16} style={{ textAlign: "center" }}>
        <Tag size={20}>ANUNCIO</Tag>
        <House size={180} sun />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: INK }}>Paneles solares</div>
      </Card>
    </Pop>
    <Pop at={T("whatsapp")} fx="left" style={abs(250, 560)}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 90, color: GREEN, transform: "rotate(-30deg)" }}>➜</div>
    </Pop>
    <Pop at={T("whatsapp") + 0.08} fx="right" style={abs(360, 200)}>
      <Chat title="WhatsApp · tu empresa" w={670} h={760}>
        <Bubble at={T("quiere")} from="lead">
          <b>Lupe:</b> Hola! Quiero instalar este mes
        </Bubble>
        <Bubble at={T("precio")} from="lead">
          <b>Beto:</b> precio?
        </Bubble>
        <Bubble at={T("cotizas")} from="bot">
          📄 Cotización para Lupe
        </Bubble>
        <Bubble at={T("cotizas") + 0.3} from="bot">
          📄 Cotización para Beto
        </Bubble>
      </Chat>
    </Pop>
    <Stamp at={T("igual")} style={abs(40, 1010)} size={58} rot={-6}>
      A LOS DOS IGUAL
    </Stamp>
  </>
);

const S03: React.FC = () => {
  const t = useT();
  const n = Math.round(interpolate(t, [T("armando"), T("curiosos") + 0.3], [1, 9], clamp));
  const cold = interpolate(t, [T("enfria"), T("enfria") + 0.6], [0, 1], clamp);
  return (
    <>
      <div style={abs(40, 330, { width: 420, height: 560 })}>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} style={abs(20 + (i % 3) * 10, 280 - i * 30, { transform: `rotate(${((i * 37) % 13) - 6}deg)` })}>
            <Pop at={T("armando") + i * 0.12} fx="drop" float={false}>
              <Doc w={240} />
            </Pop>
          </div>
        ))}
      </div>
      <Pop at={T("horas")} fx="spin" style={abs(300, 190)}>
        <Clock from={T("horas")} to={T("curiosos") + 0.6} size={190} />
      </Pop>
      <Pop at={T("horas") + 0.1} fx="left" style={abs(40, 200)}>
        <Tag bg={RED} size={32}>HORAS</Tag>
      </Pop>
      <Pop at={T("curiosos")} fx="zoom" style={abs(60, 940)}>
        <Tag bg={YEL} fg={INK} size={46}>PARA CURIOSOS</Tag>
      </Pop>
      <Pop at={T("comprar")} fx="right" style={abs(560, 230)}>
        <Card w={440} style={{ textAlign: "center", background: cold > 0.5 ? "#E6F2FF" : "#fff" }}>
          <Tag bg={GREEN} fg={INK} size={24}>CLIENTE BUENO</Tag>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 20, marginTop: 14 }}>
            <div style={{ position: "relative" }}>
              <Person color={cold > 0.5 ? ICE : GREEN} size={160} />
              {cold > 0.5 ? <div style={abs(-10, -10, { width: 180, height: 180, borderRadius: 24, border: `5px solid ${ICE}`, background: `${ICE}55`, transform: `scale(${0.6 + 0.4 * cold})` })} /> : null}
            </div>
            <div style={{ width: 34, height: 190, border: `5px solid ${INK}`, borderRadius: 17, background: "#fff", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${90 - cold * 70}%`, background: cold > 0.5 ? BLUE : RED }} />
            </div>
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: cold > 0.5 ? BLUE : INK, marginTop: 10 }}>{cold > 0.5 ? "❄ se enfría…" : "quiere comprar"}</div>
        </Card>
      </Pop>
      <Pop at={T("esperando")} fx="up" style={abs(560, 760)}>
        <Tag size={32}>⏳ 3 DÍAS ESPERANDO</Tag>
      </Pop>
    </>
  );
};

const S04: React.FC = () => {
  const c = T("cuatro");
  return (
    <>
      <Pop at={S4 + 0.05} fx="drop" style={abs(50, 190)}>
        <Gate fillAt={[c, c + 0.15, c + 0.3, c + 0.45]} light="y" label="PÁGINA DE CONVERSIÓN" scale={1.1} />
      </Pop>
      <Pop at={T("pagina")} fx="left" style={abs(520, 560)}>
        <Tag bg={BLUE} size={36} style={{ transform: "rotate(-4deg)" }}>PÁGINA DE CONVERSIÓN</Tag>
      </Pop>
      <Pop at={c} fx="spin" style={abs(560, 210)}>
        <Tag bg={YEL} fg={INK} size={44}>4 PREGUNTAS</Tag>
      </Pop>
      <Pop at={T("antes")} fx="left" style={abs(560, 330)}>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 100, color: INK }}>→</div>
      </Pop>
      <Pop at={T("whatsapp", T("antes"))} fx="zoom" style={abs(730, 320)}>
        <div style={{ width: 190, height: 190, borderRadius: 44, background: GREEN, border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 32, color: "#fff" }}>
          WhatsApp
        </div>
      </Pop>
    </>
  );
};

const QCard: React.FC<{ n: number; q: string; at: number; opts: string[]; pick?: number; pickAt?: number; x: number; fx: Fx }> = ({ n, q, at, opts, pick, pickAt, x, fx }) => {
  const t = useT();
  return (
    <Pop at={at + 0.05} fx={fx} style={abs(x, 200)}>
      <Card w={680} pad={30}>
        <Tag bg={BLUE} size={24}>PREGUNTA {n}</Tag>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 52, color: INK, lineHeight: 1.12, marginTop: 16 }}>{q}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
          {opts.map((o, i) => {
            const on = pick === i && pickAt !== undefined && t >= pickAt;
            return (
              <Pop key={o} at={at + 0.35 + i * 0.12} fx={fx === "left" ? "left" : "right"} float={false}>
                <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: INK, padding: "14px 20px", borderRadius: 14, border: `4px solid ${on ? BLUE : LINE}`, background: on ? "#EAF1FF" : "#fff", display: "flex", alignItems: "center", gap: 14, transform: on ? "scale(1.04)" : undefined }}>
                  <div style={{ width: 26, height: 26, borderRadius: 13, border: `4px solid ${on ? BLUE : GREY}`, background: on ? BLUE : "#fff" }} />
                  {o}
                </div>
              </Pop>
            );
          })}
        </div>
      </Card>
    </Pop>
  );
};

const SQ1: React.FC = () => (
  <>
    <QCard n={1} at={Q1} x={40} fx="left" q="¿Qué te motivó a pensar en paneles solares?" opts={["Pago mucho de luz", "Quiero ahorrar en mi negocio", "Solo estoy viendo"]} pick={0} pickAt={T("paneles")} />
    <Tap at={T("paneles")} x={460} y={600} />
    <Pop at={T("sin", Q1)} fx="up" style={abs(40, 920)}>
      <Card w={650} pad={22} style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Tag bg={GREY} size={30}>SIN MOTIVO</Tag>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44 }}>=</div>
        <Pop at={T("compra")} fx="zoom" float={false}>
          <Tag bg={RED} size={30}>SIN COMPRA</Tag>
        </Pop>
      </Card>
    </Pop>
  </>
);

const SQ2: React.FC = () => {
  const t = useT();
  return (
    <>
      <QCard n={2} at={Q2} x={360} fx="right" q="¿Cuánto pagas de luz?" opts={["Poco", "Normal", "Mucho"]} pick={2} pickAt={T("contestes")} />
      <Tap at={T("contestes")} x={760} y={640} />
      <div style={abs(380, 860, { display: "flex", gap: 20 })}>
        {["$", "$$", "$$$"].map((l, i) => (
          <Pop key={l} at={T("rango") + i * 0.14} fx="drop">
            <Bag label={l} on={i === 2 && t >= T("contestes")} size={200} />
          </Pop>
        ))}
      </div>
      <Pop at={T("rango")} fx="spin" style={abs(40, 420)}>
        <Tag bg={YEL} fg={INK} size={32} style={{ transform: "rotate(-8deg)" }}>CON RANGOS</Tag>
      </Pop>
    </>
  );
};

const SQ3: React.FC = () => (
  <>
    <QCard n={3} at={Q3} x={40} fx="left" q="¿Tienes un techo propio con sol?" opts={["Sí, mi casa", "Alquilo"]} pick={0} pickAt={T("sol")} />
    <Pop at={T("techo", Q3)} fx="up" style={abs(30, 690)}>
      <div style={{ position: "relative" }}>
        <House size={330} sun />
        <Stamp at={T("sol")} color={GREEN} size={50} style={abs(80, 250)} rot={-6}>
          ✓ SÍ
        </Stamp>
      </div>
    </Pop>
    <Pop at={T("alquila")} fx="drop" style={abs(370, 690)}>
      <div style={{ position: "relative" }}>
        <Building size={330} />
        <Stamp at={T("compra", T("alquila"))} color={RED} size={40} style={abs(0, 250)} rot={-8}>
          HOY NO COMPRA
        </Stamp>
      </div>
    </Pop>
  </>
);

const SQ4: React.FC = () => (
  <>
    <QCard n={4} at={Q4} x={360} fx="right" q="¿Aceptarías una visita técnica para medir tu techo?" opts={["Sí, cuando quieran", "No, solo quiero ver"]} pick={1} pickAt={T("no", Q4)} />
    <Pop at={T("visita", Q4)} fx="left" style={abs(40, 260)}>
      <Tag bg={GREEN} fg={INK} size={32} style={{ transform: "rotate(-6deg)" }}>📐 MEDIR</Tag>
    </Pop>
    <Stamp at={T("mirando")} style={abs(300, 720)} rot={-6} size={64}>
      SOLO ESTÁ MIRANDO
    </Stamp>
  </>
);

const S09: React.FC = () => {
  const rows: [string, number, number][] = [
    ["Motivo", 25, T("cada", S9)],
    ["Luz", 30, T("respuesta")],
    ["Techo", 20, T("suma")],
    ["Visita", 25, T("puntos")],
  ];
  const t = useT();
  const total = rows.filter(([, , at]) => t >= at).reduce((a, [, p]) => a + p, 0);
  return (
    <>
      <Pop at={S9 + 0.05} fx="left" style={abs(40, 200)}>
        <Card w={660}>
          <Tag size={24}>PUNTOS POR RESPUESTA</Tag>
          {rows.map(([n, p, at]) => (
            <Pop key={n} at={at} fx="left" float={false}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: INTER, fontWeight: 800, fontSize: 42, color: INK, padding: "10px 4px", borderBottom: `3px dashed ${LINE}` }}>
                <span>{n}</span>
                <span style={{ color: GREEN }}>+{p}</span>
              </div>
            </Pop>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: INTER, fontWeight: 900, fontSize: 52, color: INK, paddingTop: 10 }}>
            <span>Total</span>
            <span style={{ color: total >= 100 ? GREEN : INK }}>{total}</span>
          </div>
        </Card>
      </Pop>
      <Burst at={T("puntos")} x={560} y={600} colors={[YEL]} count={12} shape="coin" power={22} />
      <div style={abs(40, 830, { display: "flex", flexDirection: "column", gap: 16 })}>
        {([
          [GREEN, "VERDES"],
          [AMBER, "AMARILLOS"],
          [RED, "ROJOS"],
        ] as const).map(([c, n], i) => (
          <Pop key={n} at={T("tres", S9) + i * 0.18} fx="left" float={false}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: `${c}33`, border: `4px solid ${c}`, borderRadius: 40, padding: "8px 22px", width: 640, boxSizing: "border-box" }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: INK, width: 200 }}>{n}</div>
              {[0, 1, 2].map((k) => (
                <Pop key={k} at={T("colores") + i * 0.1 + k * 0.06} fx="pop" float={false}>
                  <Person color={c} size={78} />
                </Pop>
              ))}
            </div>
          </Pop>
        ))}
      </div>
    </>
  );
};

const S10C: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const ring = t >= T("cold") ? Math.sin(frame * 1.3) * 7 : 0;
  return (
    <>
      <Pop at={S10} fx="drop" style={abs(40, 196)}>
        <Tag bg={GREEN} fg={INK} size={32}>● VERDES</Tag>
      </Pop>
      <Pop at={T("agente", S10)} fx="left" style={abs(40, 270)}>
        <Chat title="Agente IA" w={640} h={760} dim={T("contestan")}>
          <Bubble at={T("escribe", S10)} from="bot">
            ¡Hola Ana! Vi tus respuestas. ¿Me mandas una foto de tu factura de luz?
          </Bubble>
          <Bubble at={T("factura", S10)} from="lead">
            📄 factura.jpg
          </Bubble>
          <Bubble at={T("agenda", S10)} from="bot">
            Listo: tu auditoría solar es el jueves a las 10:00 ✓
          </Bubble>
        </Chat>
      </Pop>
      <Stamp at={T("auditoria", S10)} color={GREEN} style={abs(330, 200)} rot={6} size={42}>
        AUDITORÍA SOLAR ✓
      </Stamp>
      <Pop at={T("contestan")} fx="up" style={abs(60, 1060)}>
        <Tag bg={GREY} size={34}>✓✓ SIN RESPUESTA</Tag>
      </Pop>
      <Pop at={T("cold")} fx="right" style={abs(640, 380, { transform: `rotate(${ring}deg)` })}>
        <div style={{ width: 380, background: INK, borderRadius: 34, padding: 26, textAlign: "center", boxShadow: `8px 8px 0 #00000044`, boxSizing: "border-box" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: GREY }}>LLAMANDO…</div>
          <div style={{ position: "relative", width: 110, height: 110, margin: "16px auto" }}>
            {[0, 1].map((k) => {
              const r = (t * 1.4 + k * 0.5) % 1;
              return <div key={k} style={abs(55 - 55 * (1 + r), 55 - 55 * (1 + r), { width: 110 * (1 + r), height: 110 * (1 + r), borderRadius: "50%", border: `4px solid ${GREEN}`, opacity: 1 - r })} />;
            })}
            <div style={{ position: "absolute", inset: 0, borderRadius: 55, background: GREEN, border: "5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 52, color: "#fff" }}>A</div>
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "#fff" }}>Ana</div>
          <Tag bg={YEL} fg={INK} size={24} style={{ marginTop: 14 }}>COLD CALLER</Tag>
        </div>
      </Pop>
      <Pop at={T("dia", S10)} fx="spin" style={abs(680, 300)}>
        <Tag bg={RED} size={32} style={{ transform: "rotate(-8deg)" }}>MISMO DÍA</Tag>
      </Pop>
    </>
  );
};

const QRow: React.FC<{ q: string; at: number; doneAt: number }> = ({ q, at, doneAt }) => {
  const frame = useCurrentFrame();
  const done = frame >= f(doneAt);
  const ck = sp(frame, doneAt, { damping: 8, mass: 0.5, stiffness: 260 });
  return (
    <Pop at={at} fx="left" float={false}>
      <div style={{ width: 640, fontFamily: INTER, fontWeight: 800, fontSize: 34, color: INK, background: "#fff", border: `4px solid ${INK}`, borderRadius: 16, padding: "12px 18px", display: "flex", alignItems: "center", gap: 14, boxSizing: "border-box" }}>
        <div style={{ width: 38, height: 38, borderRadius: 8, border: `4px solid ${INK}`, background: done ? GREEN : "#fff", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, transform: `scale(${done ? 0.6 + 0.4 * ck : 1})` }}>{done ? "✓" : ""}</div>
        {q}
      </div>
    </Pop>
  );
};

const S11C: React.FC = () => {
  const qs: [string, number][] = [
    ["¿Para cuándo lo quieres?", T("preguntas", S11)],
    ["¿Qué te frena hoy?", T("solo", S11)],
    ["¿Me pasas tu factura?", T("verdad", S11)],
  ];
  return (
    <>
      <Pop at={S11} fx="drop" style={abs(40, 196)}>
        <Tag bg={AMBER} fg={INK} size={32}>● AMARILLOS</Tag>
      </Pop>
      <Pop at={T("escribe", S11)} fx="left" style={abs(40, 270)}>
        <Chat title="Agente IA" w={640} h={300}>
          <Bubble at={T("escribe", S11) + 0.45} from="bot">
            ¡Hola Jorge! Antes de agendar, te hago unas preguntas.
          </Bubble>
        </Chat>
      </Pop>
      <Pop at={T("auditoria", S11)} fx="drop" style={abs(720, 250)}>
        <div style={{ position: "relative", width: 260, height: 260 }}>
          <svg width={240} height={220} viewBox="0 0 240 220">
            <rect x={30} y={90} width={180} height={120} fill={RED} stroke={INK} strokeWidth={6} />
            <rect x={20} y={60} width={200} height={40} fill={RED} stroke={INK} strokeWidth={6} />
            <rect x={108} y={60} width={24} height={150} fill={YEL} stroke={INK} strokeWidth={4} />
            <text x={120} y={170} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={20} fill="#fff">
              AUDITORÍA
            </text>
          </svg>
          <Stamp at={T("regala")} size={32} style={abs(-50, 100)} rot={-12}>
            NO SE REGALA
          </Stamp>
        </div>
      </Pop>
      <div style={abs(40, 610, { display: "flex", flexDirection: "column", gap: 12 })}>
        {qs.map(([q, at], i) => (
          <QRow key={q} q={q} at={at} doneAt={qs[i + 1]?.[1] ?? T("califican")} />
        ))}
      </div>
      <Pop at={T("califican")} fx="up" style={abs(40, 1000, { display: "flex", alignItems: "center", gap: 12 })}>
        <Person color={AMBER} size={70} dim />
        <Person color={GREEN} size={96} />
        <Person color={AMBER} size={70} dim />
        <Tag bg={GREEN} fg={INK} size={26}>CALIFICA → AUDITORÍA ✓</Tag>
      </Pop>
      <Burst at={T("califican")} x={150} y={1040} colors={[GREEN, YEL]} count={18} shape="spark" />
    </>
  );
};

/* tablero ANTES / AHORA: fijo durante el caso */
const Board: React.FC = () => {
  const rows: [string, number, number, number, number][] = [
    ["Mensajes", 100, T("100"), 60, T("60")],
    ["Cotizaciones", 100, T("100", T("cotiza")), 20, T("20", S13)],
    ["Ventas", 3, T("3", S12), 6, T("6")],
  ];
  return (
    <Card w={1000} pad={22}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Tag size={22}>EMPRESA SOLAR</Tag>
        <Tag bg={YEL} fg={INK} size={22}>ILUSTRATIVO</Tag>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", fontFamily: INTER, fontWeight: 800, fontSize: 40, color: INK, marginTop: 10, rowGap: 6 }}>
        <span />
        <span style={{ fontFamily: MONO, fontSize: 24, color: RED }}>ANTES</span>
        <span style={{ fontFamily: MONO, fontSize: 24, color: GREEN }}>AHORA</span>
        {rows.map(([n, a, aAt, b, bAt]) => (
          <React.Fragment key={n}>
            <span>{n}</span>
            <Count at={aAt} to={a} />
            <Count at={bAt} to={b} style={{ color: GREEN }} />
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
};

const S12C: React.FC = () => {
  const t = useT();
  return (
    <>
      <Pop at={S12} fx="drop" float={false} style={abs(40, 190)}>
        <Board />
      </Pop>
      <div style={abs(40, 690, { width: 660, height: 600 })}>
        {t < T("cotiza") ? (
          <div style={abs(0, 0, { display: "flex", flexWrap: "wrap", gap: 10, width: 640 })}>
            {Array.from({ length: 12 }).map((_, i) => (
              <Pop key={i} at={T("recibe") + i * 0.05} fx="drop" float={false}>
                <div style={{ width: 140, height: 96, background: "#fff", border: `4px solid ${INK}`, borderRadius: 8, position: "relative", overflow: "hidden" }}>
                  <div style={abs(0, 0, { width: 0, height: 0, borderLeft: "66px solid transparent", borderRight: "66px solid transparent", borderTop: `46px solid ${LINE}` })} />
                </div>
              </Pop>
            ))}
            <Tag size={30} style={{ marginTop: 6 }}>100 MENSAJES / MES</Tag>
          </div>
        ) : t < T("habla") ? (
          <div style={abs(0, 0, { display: "flex", gap: 10 })}>
            {[0, 1, 2, 3].map((i) => (
              <Pop key={i} at={T("cotiza") + i * 0.1} fx="right" float={false}>
                <Doc w={150} />
              </Pop>
            ))}
          </div>
        ) : t < T("cierra", S12) ? (
          <div style={abs(0, 0, { display: "flex", flexWrap: "wrap", gap: 6, width: 640 })}>
            {Array.from({ length: 30 }).map((_, i) => (
              <Pop key={i} at={T("habla") + i * 0.02} fx="pop" float={false}>
                <Person color={AMBER} size={56} />
              </Pop>
            ))}
          </div>
        ) : (
          <div style={abs(0, 0, { display: "flex", gap: 10 })}>
            {[0, 1, 2].map((i) => (
              <Pop key={i} at={T("cierra", S12) + i * 0.12} fx="drop">
                <House size={210} />
              </Pop>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

const S13C: React.FC = () => {
  const t = useT();
  const c = T("cuatro", S13);
  return (
    <>
      <div style={abs(40, 190)}>
        <Board />
      </div>
      <div style={abs(400, 690, { width: 640, height: 600 })}>
        {t < T("ahora", S13) ? (
          <Pop at={S13 + 0.05} fx="drop" style={abs(120, 0)}>
            <Gate fillAt={[c, c + 0.12, c + 0.24, c + 0.36]} light="g" scale={0.95} />
          </Pop>
        ) : t < T("20", S13) ? (
          <div style={abs(0, 0, { display: "flex", flexWrap: "wrap", gap: 6, width: 620 })}>
            {Array.from({ length: 30 }).map((_, i) => (
              <Pop key={i} at={T("60") + i * 0.02} fx="pop" float={false}>
                <Person color={GREY} size={56} />
              </Pop>
            ))}
          </div>
        ) : t < T("cierra", S13) ? (
          <div style={abs(0, 0, { display: "flex", flexWrap: "wrap", gap: 6, width: 620 })}>
            {Array.from({ length: 30 }).map((_, i) => (
              <Pop key={i} at={i % 3 === 0 ? T("20", S13) + (i / 3) * 0.04 : 0} fx="pop" float={false}>
                <div style={{ transform: i % 3 === 0 && t > T("verde", S13) ? `translateY(${-Math.abs(Math.sin((t - T("verde", S13)) * 7 + i)) * 14}px)` : undefined }}>
                  <Person color={i % 3 === 0 ? GREEN : GREY} size={i % 3 === 0 ? 60 : 56} dim={i % 3 !== 0} />
                </div>
              </Pop>
            ))}
          </div>
        ) : (
          <div style={abs(0, 0, { display: "flex", flexWrap: "wrap", gap: 4, width: 640 })}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Pop key={i} at={T("cierra", S13) + i * 0.08} fx="drop">
                <House size={200} />
              </Pop>
            ))}
          </div>
        )}
      </div>
      <Pop at={T("agenda", S13)} fx="spin" style={abs(420, 1100)}>
        <Tag bg={GREEN} fg={INK} size={30}>📅 LA IA LOS AGENDA</Tag>
      </Pop>
      <Burst at={T("6")} x={720} y={820} colors={[YEL, GREEN, BLUE]} count={34} />
      <Burst at={T("6")} x={720} y={820} colors={[YEL]} count={10} shape="coin" power={24} />
    </>
  );
};

const S14C: React.FC = () => (
  <>
    <Pop at={T("doble", S14)} fx="zoom" style={abs(40, 190)}>
      <Card w={520} style={{ textAlign: "center", transform: "rotate(-5deg)" }}>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 160, color: INK, lineHeight: 1 }}>×2</div>
        <Tag bg={GREEN} fg={INK} size={34}>INSTALACIONES</Tag>
      </Card>
    </Pop>
    <Pop at={T("quinta")} fx="zoom" style={abs(520, 360)}>
      <Card w={520} style={{ textAlign: "center", transform: "rotate(5deg)" }}>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 120, color: BLUE, lineHeight: 1 }}>1/5</div>
        <Tag size={28}>DE LAS COTIZACIONES</Tag>
      </Card>
    </Pop>
    <Burst at={T("doble", S14)} x={300} y={360} colors={[YEL, GREEN, BLUE, RED]} count={44} />
    <Burst at={T("doble", S14)} x={300} y={360} colors={[YEL]} count={12} shape="coin" power={28} />
    <Burst at={T("quinta")} x={780} y={500} colors={[BLUE, YEL]} count={22} shape="spark" />
  </>
);

const Check: React.FC<{ n: string; at: number }> = ({ n, at }) => {
  const frame = useCurrentFrame();
  const on = frame >= f(at);
  const ck = sp(frame, at, { damping: 8, mass: 0.5, stiffness: 260 });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: INTER, fontWeight: 800, fontSize: 48, color: INK, marginTop: 18 }}>
      <div style={{ width: 54, height: 54, borderRadius: 10, border: `5px solid ${INK}`, background: on ? GREEN : "#fff", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, transform: `scale(${on ? 0.6 + 0.4 * ck : 1})` }}>{on ? "✓" : ""}</div>
      <span style={{ background: on ? `linear-gradient(transparent 60%, ${YEL} 60%)` : "none" }}>{n}</span>
    </div>
  );
};

const S15C: React.FC = () => {
  const t = useT();
  const items: [string, number][] = [
    ["El motivo", T("motivo", S15)],
    ["La luz", T("luz", S15)],
    ["El techo", T("techo", S15)],
    ["La visita", T("visita", S15)],
  ];
  const listOn = T("pregunta", T("precio", S15));
  return (
    <>
      {t < listOn ? (
        <>
          <div style={abs(60, 240, { display: "flex", flexDirection: "column", gap: 16 })}>
            {[0, 1, 2].map((i) => (
              <Pop key={i} at={T("cotizarle") + i * 0.15} fx={i % 2 ? "right" : "left"}>
                <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 44, background: "#fff", border: `4px solid ${INK}`, borderRadius: 18, padding: "12px 22px", width: 280, transform: `translateX(${i * 60}px)` }}>precio?</div>
              </Pop>
            ))}
          </div>
          <Stamp at={T("precio", S15)} style={abs(100, 520)} size={58}>
            NO A TODOS
          </Stamp>
        </>
      ) : (
        <Pop at={listOn} fx="left" style={abs(40, 210)}>
          <Card w={660}>
            <Tag bg={BLUE} size={24}>ANTES DEL WHATSAPP</Tag>
            {items.map(([n, at]) => (
              <Check key={n} n={n} at={at} />
            ))}
          </Card>
        </Pop>
      )}
      <Pop at={T("verdes", S15)} fx="up" style={abs(50, 860, { display: "flex", alignItems: "center", gap: 24 })}>
        <Light on="g" size={1} />
        <Tag bg={GREEN} fg={INK} size={38}>PRIMERO LOS VERDES</Tag>
      </Pop>
      <Burst at={T("verdes", S15)} x={140} y={1000} colors={[GREEN, YEL]} count={20} shape="spark" />
    </>
  );
};

const S16C: React.FC = () => {
  const t = useT();
  const word = "SEMÁFORO";
  const typed = Math.max(0, Math.min(word.length, Math.floor((t - T("semaforo")) / 0.06)));
  return (
    <>
      <Pop at={CTA} fx="drop" style={abs(40, 210)}>
        <div style={{ width: 940, background: "#fff", border: `5px solid ${INK}`, borderRadius: 60, padding: "22px 36px", boxShadow: `8px 8px 0 ${INK}`, fontFamily: INTER, fontWeight: 800, fontSize: 60, color: INK, boxSizing: "border-box" }}>
          💬 Comenta{" "}
          <span style={{ background: YEL, padding: "0 12px", borderRadius: 10 }}>
            {word.slice(0, typed)}
            <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span>
          </span>
        </div>
      </Pop>
      <Pop at={T("cuatro", CTA)} fx="left" style={abs(50, 400)}>
        <Card w={600} style={{ textAlign: "center", background: "#FFFBEA", transform: "rotate(-4deg)" }}>
          <Tag bg={GREEN} fg={INK} size={26}>GRATIS</Tag>
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.1, marginTop: 14 }}>Las 4 preguntas</div>
          <Pop at={T("puntaje")} fx="zoom" float={false}>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 56, color: BLUE, lineHeight: 1.1 }}>+ su puntaje</div>
          </Pop>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <Light on={t >= T("puntaje") ? "g" : "y"} size={0.75} />
          </div>
        </Card>
      </Pop>
      <Burst at={T("puntaje")} x={350} y={600} colors={[YEL, GREEN, BLUE, RED]} count={44} />
      <Burst at={T("listas")} x={350} y={600} colors={[GREEN, YEL]} count={20} shape="spark" />
    </>
  );
};

const SCENES: [number, number, React.FC][] = [
  [0, S2, S01],
  [S2, S3, S02],
  [S3, S4, S03],
  [S4, Q1, S04],
  [Q1, Q2, SQ1],
  [Q2, Q3, SQ2],
  [Q3, Q4, SQ3],
  [Q4, S9, SQ4],
  [S9, S10, S09],
  [S10, S11, S10C],
  [S11, S12, S11C],
  [S12, S13, S12C],
  [S13, S14, S13C],
  [S14, S15, S14C],
  [S15, CTA, S15C],
  [CTA, END, S16C],
];

/* poses del Panel */
const PTL: [number, PP][] = [
  [0, "point"],
  [T("dificil"), "stop"],
  [T("doble"), "happy"],
  [S2, "point"],
  [T("precio"), "shrug"],
  [T("igual"), "no"],
  [S3, "worried"],
  [T("comprar"), "point"],
  [T("enfria"), "worried"],
  [S4, "count"],
  [T("cuatro"), "pointUp"],
  [T("whatsapp", T("antes")), "point"],
  [Q1, "count"],
  [T("paneles"), "point"],
  [T("sin", Q1), "no"],
  [Q2, "count"],
  [T("rango"), "point"],
  [Q3, "count"],
  [T("sol"), "happy"],
  [T("alquila"), "no"],
  [Q4, "count"],
  [T("visita", Q4), "point"],
  [T("no", T("dice")), "stop"],
  [S9, "point"],
  [T("puntos"), "pointUp"],
  [T("colores"), "open"],
  [S10, "point"],
  [T("auditoria", S10), "happy"],
  [T("contestan"), "worried"],
  [T("cold"), "pointUp"],
  [S11, "point"],
  [T("regala"), "no"],
  [T("preguntas", S11), "count"],
  [T("califican"), "happy"],
  [S12, "point"],
  [T("3", S12), "shrug"],
  [S13, "count"],
  [T("20", S13), "point"],
  [T("6"), "happy"],
  [S14, "open"],
  [T("quinta"), "happy"],
  [S15, "no"],
  [T("pregunta", T("precio", S15)), "count"],
  [T("verdes", S15), "happy"],
  [CTA, "pointUp"],
  [T("cuatro", CTA), "point"],
  [T("puntaje"), "happy"],
];

const BOT_MSGS = [T("cotizas"), T("cotizas") + 0.3, T("escribe", S10), T("agenda", S10), T("escribe", S11) + 0.45];
const STAMPS = [T("igual"), T("sol"), T("compra", T("alquila")), T("mirando"), T("auditoria", S10), T("regala"), T("precio", S15)];

const FX: Sfx[] = [
  ...autoSfx({ cuts: CUTS, place: PLACE, blocks: BLOCKS, bots: BOT_MSGS, stamps: STAMPS }),
  // gancho
  [0.1, "whoosh-block", 0.3],
  [T("dificil"), "pop-2", 0.4],
  [T("instalar"), "whoosh-2", 0.3],
  [T("doble"), "coin", 0.45],
  [T("doble"), "sub-impact", 0.4],
  // dolor
  [T("anuncio"), "pop-1", 0.35],
  [T("whatsapp"), "pop-2", 0.35],
  [T("quiere"), "pop-3", 0.45],
  [T("precio"), "pop-3", 0.45],
  [T("armando"), "tick", 0.3],
  [T("horas"), "ring", 0.22],
  [T("curiosos"), "pop-2", 0.4],
  [T("comprar"), "pop-1", 0.35],
  [T("enfria"), "whoosh-3", 0.35],
  [T("esperando"), "tick", 0.3],
  // página
  [T("cuatro"), "click-1", 0.45],
  ...[0, 1, 2, 3].map((i): Sfx => [T("cuatro") + i * 0.15, "tick", 0.3]),
  [T("pagina"), "pop-1", 0.35],
  [T("whatsapp", T("antes")), "pop-2", 0.4],
  // preguntas
  ...QS.map((q): Sfx => [q, "click-3", 0.35]),
  ...QS.flatMap((q): Sfx[] => [0, 1, 2].map((i): Sfx => [q + 0.35 + i * 0.12, "pop-3", 0.25])),
  [T("paneles"), "click-2", 0.5],
  [T("sin", Q1), "pop-1", 0.35],
  [T("compra"), "sub-impact", 0.35],
  [T("rango"), "pop-2", 0.35],
  [T("rango") + 0.14, "pop-2", 0.3],
  [T("rango") + 0.28, "coin", 0.3],
  [T("contestes"), "click-2", 0.5],
  [T("techo", Q3), "whoosh-1", 0.3],
  [T("alquila"), "whoosh-2", 0.3],
  [T("visita", Q4), "pop-1", 0.35],
  [T("no", T("dice")), "click-2", 0.45],
  [T("mirando"), "sub-impact", 0.4],
  // puntos y colores
  [T("cada", S9), "coin", 0.3],
  [T("respuesta"), "coin", 0.3],
  [T("suma"), "coin", 0.3],
  [T("puntos"), "coin", 0.4],
  [T("puntos") + 0.1, "ding", 0.35],
  ...[0, 1, 2].map((i): Sfx => [T("tres", S9) + i * 0.18, "pop-1", 0.3]),
  [T("colores"), "sparkle", 0.35],
  // verdes
  [T("factura", S10), "pop-3", 0.45],
  [T("auditoria", S10), "ding", 0.4],
  [T("contestan"), "whoosh-3", 0.3],
  [T("cold"), "ring", 0.45],
  [T("cold") + 1.1, "ring", 0.3],
  [T("dia", S10), "pop-2", 0.4],
  // amarillos
  [T("auditoria", S11), "pop-1", 0.35],
  [T("preguntas", S11), "pop-3", 0.4],
  [T("solo", S11), "tick", 0.35],
  [T("verdad", S11), "tick", 0.35],
  [T("califican"), "tick", 0.35],
  [T("califican"), "sparkle", 0.4],
  // caso
  [T("recibe"), "pop-3", 0.35],
  [T("100"), "tick", 0.35],
  [T("cotiza"), "pop-1", 0.3],
  [T("100", T("cotiza")), "tick", 0.35],
  [T("habla"), "pop-3", 0.3],
  [T("30"), "tick", 0.35],
  [T("cierra", S12), "pop-1", 0.35],
  [T("3", S12), "sub-impact", 0.35],
  [T("cuatro", S13), "click-1", 0.4],
  [T("60"), "tick", 0.35],
  [T("20", S13), "pop-2", 0.4],
  [T("verde", S13), "boing", 0.25],
  [T("agenda", S13), "click-1", 0.4],
  [T("cierra", S13), "pop-1", 0.35],
  [T("6"), "coin", 0.5],
  [T("6") + 0.05, "ding", 0.4],
  [T("doble", S14), "sub-impact", 0.5],
  [T("doble", S14), "coin", 0.45],
  [T("quinta"), "sparkle", 0.4],
  // resumen y CTA
  [T("cotizarle"), "pop-3", 0.35],
  [T("motivo", S15), "tick", 0.4],
  [T("luz", S15), "tick", 0.4],
  [T("techo", S15), "tick", 0.4],
  [T("visita", S15), "tick", 0.4],
  [T("verdes", S15), "sparkle", 0.4],
  [T("verdes", S15), "ding", 0.35],
  [T("semaforo"), "typing", 0.45],
  [T("cuatro", CTA), "whoosh-2", 0.3],
  [T("puntaje"), "sparkle", 0.45],
  [T("puntaje"), "coin", 0.35],
];

const PUNCH = [T("doble"), T("igual"), T("curiosos"), T("cuatro"), ...QS, T("mirando"), T("colores"), T("auditoria", S10), T("cold"), T("regala"), T("califican"), T("3", S12), T("6"), T("doble", S14), T("quinta"), T("verdes", S15), T("puntaje")];
const SHAKE = [T("igual"), T("mirando"), T("regala"), T("doble", S14), T("precio", S15)];
const FLASH = [T("doble"), T("igual"), T("mirando"), T("doble", S14)];

/* Zona segura de Reels: diseño 1080 de ancho escalado a la caja de 1010 que arranca en y≈244; subtítulos en 1568. */
const SAFE_W = 1010;
const SAFE_S = SAFE_W / 1080;
const SAFE_X = (1080 - SAFE_W) / 2;
const SAFE_Y = 244 - 64 * SAFE_S;
const CAP_Y = 1568;
const SAFE: React.CSSProperties = { transform: `translate(${SAFE_X}px, ${SAFE_Y}px) scale(${SAFE_S})`, transformOrigin: "0 0" };

export const SemaforoLeads: React.FC = () => {
  const dur = f(END);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <MovingDots bg={BG} dot={LINE} />
      <DopaCamera cuts={CUTS} punches={PUNCH} shakes={SHAKE}>
        <AbsoluteFill style={SAFE}>
          {SCENES.map(([a, b, Comp]) => (
            <Scene key={a} from={a} to={b}>
              <Comp />
            </Scene>
          ))}
        </AbsoluteFill>
      </DopaCamera>
      <AbsoluteFill style={SAFE}>
        <MovingChar place={PLACE} render={() => <Panel timeline={PTL} />} />
        <TopBar />
      </AbsoluteFill>
      <BlockFx blocks={BLOCKS} flashes={FLASH} colors={[YEL, BLUE]} />
      <div style={{ position: "absolute", left: SAFE_X, top: 0, width: SAFE_W, height: 1920 }}>
        <PillCaptions
          words={WORDS as never}
          y={CAP_Y}
          theme={{ bg: "#fff", fg: INK, dim: `${INK}44`, hiBg: YEL, hiFg: INK, font: INTER, size: 46, radius: 14, border: `5px solid ${INK}`, shadow: `6px 6px 0 ${INK}` }}
          keywords={["pagina", "conversion", "preguntas", "verdes", "amarillos", "auditoria", "factura", "cold", "caller", "semaforo", "doble"]}
          keyColor="#D9480F"
        />
      </div>
      <Grain opacity={0.04} />
      <SoundTrack vo="g63/vo.wav" fx={FX} dur={dur} />
    </AbsoluteFill>
  );
};
