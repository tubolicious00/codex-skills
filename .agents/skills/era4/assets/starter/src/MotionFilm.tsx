import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Product } from "./Product";
import films from "./films.json";
import brand from "../public/brand/brand-tokens.json";
export type Plan = (typeof films)[number] & {
  audioPath?: string;
  voice?: { path: string; from: number; gain?: number };
  captions?: { from: number; to: number; text: string }[];
  colors?: Partial<typeof colors>;
};
type Beat = Plan["scenes"][number];
const colors = {
  dark: brand.colors.background,
  light: brand.colors.text,
  red: brand.colors.primary,
  white: brand.colors.textOnPrimary,
};
const mono = "JetBrains Mono, monospace";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => 1 - (1 - clamp(n)) ** 4;
const abs = (x: number, y: number): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
});
function width(text: string, size: number) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = "700 " + size + 'px "Space Grotesk"';
  return (
    ctx.measureText(text).width - size * 0.066 * Math.max(0, text.length - 1)
  );
}
function Type({
  text,
  size,
  available,
  age,
  center = false,
  roll = true,
}: {
  text: string;
  size: number;
  available: number;
  age: number;
  center?: boolean;
  roll?: boolean;
}) {
  if (!text.trim()) return null;
  const actual = Math.min(
    size,
    (size * available) / (width(text, size) + size * 0.1),
  );
  return (
    <div
      style={{
        fontSize: actual,
        letterSpacing: "-.066em",
        fontWeight: 700,
        whiteSpace: "nowrap",
        display: "flex",
        gap: actual * 0.2,
        alignItems: "center",
        justifyContent: center ? "center" : "flex-start",
        lineHeight: 1.09,
      }}
    >
      {text.split(" ").map((word, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            overflow: "hidden",
            paddingRight: actual * 0.06,
            marginRight: -actual * 0.06,
          }}
        >
          <span
            style={{
              display: "block",
              transform: roll
                ? "translateY(" +
                  (1 - ease((age - i * 3) / 10)) * 105 +
                  "%) rotate(" +
                  (1 - ease((age - i * 3) / 10)) * 5 +
                  "deg)"
                : "none",
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </div>
  );
}
function Sigil({ film, size = 100 }: { film: number; size?: number }) {
  const shapes = [
    <>
      <circle r="16" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -25V-40" transform={"rotate(" + i * 30 + ")"} />
      ))}
    </>,
    <>
      <path d="M-40 20h80M-39 5l9-22h49l18 22v12h-75z" />
      <circle cx="-23" cy="17" r="7" />
      <circle cx="23" cy="17" r="7" />
    </>,
    <>
      <ellipse rx="38" ry="16" transform="rotate(-38)" />
      <circle r="21" />
      <circle cx="26" cy="-22" r="5" fill="currentColor" />
    </>,
    <>
      <path d="M-36-24h56v34h-24l-19 14v-14h-13zM30-7h9v35H25v11L9 28H-4" />
    </>,
    <>
      <rect x="-32" y="-31" width="64" height="63" rx="9" />
      <path d="M-32-10h64M-18-38v16m33-16v16M-17 3h10m10 0h10m-30 13h10" />
    </>,
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox="-48 -48 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[(film - 1) % 5]}
    </svg>
  );
}
function Plate({
  plan,
  b,
  age,
  frame,
  i,
  W,
  H,
}: {
  plan: Plan;
  b: Beat;
  age: number;
  frame: number;
  i: number;
  W: number;
  H: number;
}) {
  const p = { ...colors, ...plan.colors },
    vertical = H > W,
    bg = p[b.theme as "dark" | "red" | "light"],
    fg = b.theme === "light" ? p.dark : b.theme === "red" ? p.white : p.light;
  const accent = b.theme === "red" ? p.white : p.red;
  const margin = W * 0.065,
    available = W - margin * 2;
  const isProduct = b.layout === "product",
    outro = b.layout === "outro";
  const motif = plan.film || 1;
  const tag = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        fontFamily: mono,
        fontSize: vertical ? 28 : 30,
        letterSpacing: 2,
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          background: accent,
          transform: "rotate(45deg)",
        }}
      />
      {b.label}
    </div>
  );
  const cards = (b as Beat & { cards?: string[] }).cards;
  const top = vertical ? H * 0.16 : 95;
  const zoom = 1 + 0.018 * clamp((frame - b.start) / (b.end - b.start));
  return (
    <AbsoluteFill
      style={{
        background: bg,
        color: fg,
        overflow: "hidden",
        fontFamily: "Space Grotesk",
      }}
    >
      {!outro && (
        <>
          <div
            style={{
              ...abs(margin, top),
              width: available,
              borderBottom: "2px solid currentColor",
              paddingBottom: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {tag}
            <span style={{ fontFamily: mono, fontSize: 24 }}>
              {String(i + 1).padStart(2, "0")} /{" "}
              {String(plan.scenes.length).padStart(2, "0")}
            </span>
          </div>
        </>
      )}
      {isProduct ? (
        <>
          <div
            style={{
              ...abs(margin, vertical ? H * 0.27 : 193),
              width: available,
            }}
          >
            <Type
              text={b.headline}
              size={vertical ? 104 : 156}
              available={available}
              age={age}
            />
          </div>
          {cards ? (
            <div
              style={{
                ...abs(margin, H * 0.41),
                width: available,
                display: "grid",
                gridTemplateColumns: vertical
                  ? "1fr"
                  : "repeat(" + cards.length + ",1fr)",
                gap: 20,
              }}
            >
              {cards.map((card, index) => (
                <div
                  key={index}
                  style={{
                    background: p.light,
                    color: p.dark,
                    borderLeft: "12px solid " + p.red,
                    borderRadius: 25,
                    padding: "36px 48px",
                    fontSize: 48,
                    fontWeight: 700,
                    transform:
                      "translateY(" +
                      (1 - ease((age - index * 3) / 12)) * 65 +
                      "px)",
                    opacity: ease((age - index * 3) / 9),
                  }}
                >
                  {card}
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                ...abs(W / 2, vertical ? H * 0.55 : 665),
                width: 1600,
                height: 520,
                transform:
                  "translate(-50%,-50%) scale(" +
                  Math.min(available / 1600, 1) * zoom +
                  ")",
              }}
            >
              <Product film={motif} beat={i + 1} frame={age} />
            </div>
          )}
        </>
      ) : outro ? (
        <>
          <svg
            width={W}
            height={H}
            style={{ position: "absolute", opacity: 0.5 }}
          >
            {[0, 1, 2, 3, 4].map((k) => (
              <rect
                key={k}
                x={30 + k * 23}
                y={30 + k * 23}
                width={W - 60 - k * 46}
                height={H - 60 - k * 46}
                rx={39 + k * 3}
                stroke={k === 1 ? p.red : "#303943"}
                strokeWidth={2}
                fill="none"
              />
            ))}
          </svg>
          <div
            style={{
              ...abs(W * 0.12, H * 0.21),
              width: W * 0.76,
              display: "grid",
              justifyItems: "center",
              gap: 19,
            }}
          >
            <Img
              src={staticFile("brand/automation-era-brand.svg")}
              style={{
                width: vertical ? 160 : 145,
                height: 145,
                opacity: ease((age - 4) / 8),
                transform: "scale(" + (0.8 + 0.2 * ease((age - 4) / 8)) + ")",
              }}
            />
            <Type
              text="Automation ERA"
              size={vertical ? 84 : 97}
              available={W * 0.72}
              age={age - 15}
              center
            />
            <div
              style={{
                height: 4,
                width: W * 0.42 * ease((age - 26) / 16),
                background: p.red,
                margin: "20px 0",
              }}
            />
            <Type
              text={b.headline}
              size={vertical ? 70 : 115}
              available={W * 0.72}
              age={age - 28}
              center
            />
            <div
              style={{
                fontFamily: mono,
                fontSize: vertical ? 27 : 32,
                color: "#AAB3C0",
                opacity: ease((age - 34) / 8),
              }}
            >
              automationera.netlify.app
            </div>
          </div>
        </>
      ) : b.layout === "echo" ? (
        <div style={{ ...abs(0, H * 0.24), width: W }}>
          {[-2, -1, 0, 1, 2].map((k) => (
            <div
              key={k}
              style={{
                height: H * 0.12,
                display: "grid",
                alignItems: "center",
                color: k === 0 ? bg : fg,
                background: k === 0 ? fg : "transparent",
                opacity: k === 0 ? 1 : 0.2,
                transform:
                  "translateX(" + (1 - ease(age / 10)) * (k || 1) * 95 + "px)",
              }}
            >
              <Type
                text={b.headline}
                size={H * 0.129}
                available={available}
                age={age}
                center
                roll={false}
              />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              right: -W * 0.13,
              top: H * 0.23,
              width: W * 0.56,
              height: W * 0.56,
              transform: "scale(" + (0.87 + 0.13 * ease(age / 12)) + ")",
            }}
          >
            {[0, 1, 2, 3].map((k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  inset: k * 52,
                  borderRadius: "50%",
                  border: "2px solid currentColor",
                  opacity: 0.17,
                }}
              />
            ))}
          </div>
          <div style={{ ...abs(margin, H * 0.28), color: accent }}>
            <Sigil film={motif} size={vertical ? 110 : 133} />
          </div>
          <div
            style={{
              ...abs(margin, H * 0.47),
              width: available,
              transformOrigin: "left center",
              transform:
                b.layout === "punch"
                  ? "scale(" +
                    (age < 8
                      ? 0.8 + 0.245 * ease(age / 8)
                      : 1 + 0.045 * (1 - ease((age - 8) / 6))) +
                    ")"
                  : "none",
            }}
          >
            <Type
              text={b.headline}
              size={vertical ? 255 : 352}
              available={available}
              age={age}
              roll={b.layout === "roll"}
            />
          </div>
        </>
      )}
      {!outro && (
        <div
          style={{
            ...abs(margin, H * 0.918),
            width: available,
            height: 4,
            background: b.theme === "light" ? "#B7BFC6" : "#6D737B",
          }}
        >
          <div
            style={{
              width: (100 * frame) / plan.totalFrames + "%",
              height: "100%",
              background: accent,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
}
export function MotionFilm({ plan }: { plan: Plan }) {
  const f = useCurrentFrame(),
    { width: W, height: H, fps } = useVideoConfig();
  const i = Math.max(
      0,
      plan.scenes.findIndex((s) => s.end > f),
    ),
    current = plan.scenes[i];
  const bridgeAt = (j: number) => {
    if (j < 0 || j >= plan.scenes.length - 1) return null;
    const s = plan.scenes[j],
      match = s.bridge.match(/(\d+)[–-](\d+)/);
    const start = match ? Number(match[1]) : s.end - Math.round((5 * fps) / 30);
    const end = match ? Number(match[2]) : s.end + Math.round((6 * fps) / 30);
    return f >= start && f < end
      ? { incoming: j + 1, start, end, kind: s.bridge.split(":")[0] }
      : null;
  };
  const bridge = bridgeAt(i - 1) ?? bridgeAt(i);
  function plate(j: number) {
    const b = plan.scenes[j];
    return (
      <Plate
        plan={plan}
        b={b}
        age={Math.max(0, ((f - b.start) * 30) / fps)}
        frame={f}
        i={j}
        W={W}
        H={H}
      />
    );
  }
  let content: React.ReactNode = plate(i);
  if (bridge) {
    const { incoming, kind } = bridge;
    const n = clamp((f - bridge.start) / (bridge.end - bridge.start)),
      t = n * n * (3 - 2 * n);
    const rise = kind === "rise",
      expand = kind === "expand";
    content = (
      <>
        <AbsoluteFill
          style={{
            transform: expand
              ? "scale(" + (1 + t * 0.035) + ")"
              : rise
                ? "translateY(" + -t * 18 + "%)"
                : "translateX(" + -t * 18 + "%)",
          }}
        >
          {plate(incoming - 1)}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            clipPath: expand
              ? "circle(" + t * 130 + "% at 87% 57%)"
              : undefined,
            transform: expand
              ? "none"
              : rise
                ? "translateY(" + 100 * (1 - t) + "%)"
                : "translateX(" + 100 * (1 - t) + "%)",
          }}
        >
          {plate(incoming)}
        </AbsoluteFill>
      </>
    );
  }
  return (
    <AbsoluteFill style={{ background: colors.dark }}>
      {content}
      {plan.voice && (
        <Sequence from={plan.voice.from} layout="none">
          <Audio
            src={staticFile(plan.voice.path)}
            volume={plan.voice.gain ?? 1}
          />
        </Sequence>
      )}
      {plan.captions
        ?.filter((c) => f >= c.from && f < c.to)
        .map((c, index) => (
          <div
            key={index}
            style={{
              position: "absolute",
              bottom: "7%",
              left: "8%",
              width: "84%",
              textAlign: "center",
              fontFamily: "Space Grotesk",
              fontSize: Math.round(W * 0.027),
              color: "#F9FAFB",
            }}
          >
            <span
              style={{
                background: "#090B0E",
                padding: "8px 22px",
                borderRadius: 12,
              }}
            >
              {c.text}
            </span>
          </div>
        ))}
      {plan.audioPath !== "" && (
        <Audio
          src={staticFile(
            plan.audioPath ?? "audio/" + plan.film + "/master.wav",
          )}
        />
      )}
    </AbsoluteFill>
  );
}
