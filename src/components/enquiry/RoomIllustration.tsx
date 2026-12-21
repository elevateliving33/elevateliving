import type { CSSProperties } from "react";

export type Furnishing = "full" | "partial" | "none";

interface RoomIllustrationProps {
  /** 0 = Basic, 1 = Average, 2 = Good, 3 = Luxury */
  level: number;
  furnishing?: Furnishing;
  /** Draw missing furniture as dashed outlines — "Elevate will furnish this". */
  planned?: boolean;
  className?: string;
  title?: string;
}

const WALL = ["#e9e4dd", "#f0ebe4", "#f3ede5", "#f1e9df"];
const FLOOR = ["#cbc3b8", "#cdb08f", "#b98f66", "#a5764c"];
const SOFA = ["#a3abb2", "#b19c86", "#1d5476", "#9d174d"];
const SOFA_DARK = ["#8c959d", "#9a8570", "#123f5d", "#7d1240"];
const GOLD = "#c9a45c";

const show = (visible: boolean, delay = 0): CSSProperties => ({
  opacity: visible ? 1 : 0,
  transform: visible ? "none" : "translateY(6px)",
  transitionDelay: visible ? `${delay}ms` : "0ms",
});

/**
 * A small living-room vignette that gets more finished as the condition level
 * rises, and fills with furniture according to the furnishing answer.
 * Pure SVG, so it is crisp at any size and animates between states.
 */
export function RoomIllustration({
  level,
  furnishing = "full",
  planned = false,
  className,
  title,
}: RoomIllustrationProps) {
  const l = Math.max(0, Math.min(3, level));
  const hasSofa = furnishing !== "none";
  const hasTable = furnishing === "full";
  const hasLamp = furnishing === "full" && l >= 2;
  const ghostSofa = planned && !hasSofa;
  const ghostTable = planned && !hasTable;

  return (
    <svg
      viewBox="0 0 320 220"
      className={className}
      role="img"
      aria-label={title ?? "Illustration of a living room"}
    >
      <defs>
        <radialGradient id="room-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe7a3" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe7a3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfe2ef" />
          <stop offset="100%" stopColor="#eef5f9" />
        </linearGradient>
        <pattern id="room-herringbone" width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10 L8 0 M8 10 L16 0" stroke="#8f633d" strokeWidth="1" opacity="0.35" />
        </pattern>
        <pattern id="room-planks" width="40" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 12 H40 M20 0 V12" stroke="#000" strokeWidth="0.6" opacity="0.12" />
        </pattern>
      </defs>

      {/* Wall + floor */}
      <rect className="room-fill" x="0" y="0" width="320" height="162" fill={WALL[l]} />
      <rect className="room-fill" x="0" y="162" width="320" height="58" fill={FLOOR[l]} />
      <rect className="room-layer" x="0" y="162" width="320" height="58" fill="url(#room-planks)" style={show(l === 1 || l === 2)} />
      <rect className="room-layer" x="0" y="162" width="320" height="58" fill="url(#room-herringbone)" style={show(l === 3)} />

      {/* Wall panelling (luxury) */}
      <g className="room-layer" style={show(l === 3)} fill="none" stroke="#e0d4c4" strokeWidth="1.5">
        <rect x="112" y="24" width="88" height="56" rx="2" />
        <rect x="212" y="24" width="96" height="56" rx="2" />
        <rect x="112" y="92" width="196" height="54" rx="2" />
      </g>

      {/* Skirting */}
      <rect className="room-layer" x="0" y="156" width="320" height="6" fill="#fbf9f6" style={show(l >= 1)} />

      {/* Window: small square (0-1), tall with curtains (2), arched (3) */}
      <g className="room-layer" style={show(l <= 1)}>
        <rect x="28" y="44" width="62" height="62" rx="2" fill="url(#room-sky)" stroke="#a7b1b9" strokeWidth="4" />
        <line x1="59" y1="44" x2="59" y2="106" stroke="#a7b1b9" strokeWidth="3" />
        <rect x="22" y="106" width="74" height="5" rx="1" fill="#d9d2c8" style={show(l === 1)} className="room-layer" />
      </g>
      <g className="room-layer" style={show(l === 2)}>
        <rect x="30" y="30" width="62" height="92" rx="2" fill="url(#room-sky)" stroke="#f9f7f4" strokeWidth="5" />
        <line x1="61" y1="30" x2="61" y2="122" stroke="#f9f7f4" strokeWidth="3" />
        <path d="M20 22 h16 v112 q-10 -40 -16 -112z" fill="#c4d4e0" />
        <path d="M102 22 h-16 v112 q10 -40 16 -112z" fill="#c4d4e0" />
        <rect x="16" y="18" width="90" height="4" rx="2" fill="#123f5d" />
      </g>
      <g className="room-layer" style={show(l === 3)}>
        <path d="M28 140 V62 a33 33 0 0 1 66 0 V140z" fill="url(#room-sky)" stroke="#fbf9f6" strokeWidth="5" />
        <line x1="61" y1="30" x2="61" y2="140" stroke="#fbf9f6" strokeWidth="3" />
        <line x1="28" y1="84" x2="94" y2="84" stroke="#fbf9f6" strokeWidth="3" />
      </g>

      {/* Ceiling light: bare bulb → pendant → chandelier */}
      <g className="room-layer" style={show(l === 0)}>
        <line x1="190" y1="0" x2="190" y2="34" stroke="#6b6f73" strokeWidth="1.5" />
        <circle cx="190" cy="39" r="6" fill="#fff2c4" stroke="#d7c27e" />
      </g>
      <g className="room-layer" style={show(l === 1 || l === 2)}>
        <circle cx="190" cy="52" r="34" fill="url(#room-glow)" style={show(l === 2)} className="room-layer" />
        <line x1="190" y1="0" x2="190" y2="30" stroke="#6b6f73" strokeWidth="1.5" />
        <path d="M176 46 L180 30 H200 L204 46z" fill={l === 2 ? "#e9c98f" : "#e6dccd"} className="room-fill" />
      </g>
      <g className="room-layer" style={show(l === 3)}>
        <circle cx="190" cy="44" r="42" fill="url(#room-glow)" />
        <line x1="190" y1="0" x2="190" y2="24" stroke={GOLD} strokeWidth="2" />
        <path d="M168 34 Q190 50 212 34" fill="none" stroke={GOLD} strokeWidth="2" />
        {[168, 179, 190, 201, 212].map((x, i) => (
          <circle key={x} cx={x} cy={i === 2 ? 44 : i % 2 ? 40 : 34} r="3.5" fill="#fff2c4" stroke={GOLD} />
        ))}
      </g>

      {/* Wall art */}
      <g className="room-layer" style={show(l >= 2, 80)}>
        <rect x="222" y="40" width="50" height="38" rx="1" fill="#fbf9f6" stroke={l === 3 ? GOLD : "#123f5d"} strokeWidth="3" className="room-fill" />
        <circle cx="240" cy="58" r="9" fill="#e899b6" />
        <path d="M228 74 L246 60 L266 74z" fill="#1d5476" />
      </g>
      <g className="room-layer" style={show(l === 3, 140)}>
        <rect x="132" y="44" width="30" height="40" rx="1" fill="#fbf9f6" stroke={GOLD} strokeWidth="3" />
        <path d="M137 78 Q147 52 157 78z" fill="#d3356e" opacity="0.8" />
      </g>

      {/* Plant */}
      <g className="room-layer" style={show(l >= 2, 120)}>
        <ellipse cx="290" cy="118" rx="9" ry="16" fill="#4f7a5a" transform="rotate(-20 290 118)" />
        <ellipse cx="300" cy="122" rx="8" ry="15" fill="#3f6a4c" transform="rotate(25 300 122)" />
        <ellipse cx="294" cy="110" rx="7" ry="14" fill="#5d8a66" />
        <path d="M282 134 H306 L302 160 H286z" fill={l === 3 ? "#f4efe8" : "#d8c3a5"} className="room-fill" />
      </g>

      {/* Rug */}
      <ellipse className="room-layer room-fill" cx="176" cy="192" rx="104" ry="15" fill={l === 3 ? "#f3e7dc" : "#e2d6c6"} style={show(l >= 1)} />
      <ellipse className="room-layer" cx="176" cy="192" rx="90" ry="11" fill="none" stroke="#d3356e" strokeOpacity="0.35" strokeWidth="1.5" style={show(l === 3)} />

      {/* Floor lamp */}
      <g className="room-layer" style={show(hasLamp, 160)}>
        <line x1="262" y1="96" x2="262" y2="182" stroke="#2b2b2b" strokeWidth="2" />
        <ellipse cx="262" cy="183" rx="9" ry="2.5" fill="#2b2b2b" />
        <path d="M250 98 L254 80 H270 L274 98z" fill={l === 3 ? "#f6e7c9" : "#efe3cc"} />
        <circle cx="262" cy="104" r="20" fill="url(#room-glow)" opacity="0.7" />
      </g>

      {/* Sofa */}
      <g className="room-layer" style={show(hasSofa, 40)}>
        <rect x="104" y="112" width="142" height="40" rx="12" fill={SOFA[l]} className="room-fill" />
        <rect x="96" y="128" width="22" height="42" rx="9" fill={SOFA_DARK[l]} className="room-fill" />
        <rect x="232" y="128" width="22" height="42" rx="9" fill={SOFA_DARK[l]} className="room-fill" />
        <rect x="112" y="142" width="126" height="24" rx="7" fill={SOFA[l]} className="room-fill" />
        <line x1="175" y1="144" x2="175" y2="164" stroke={SOFA_DARK[l]} strokeWidth="1.5" className="room-fill" />
        <g style={show(l >= 2)} className="room-layer">
          <rect x="122" y="122" width="24" height="22" rx="6" fill="#e899b6" transform="rotate(-8 134 133)" />
          <rect x="204" y="122" width="24" height="22" rx="6" fill="#f3ede5" transform="rotate(8 216 133)" />
        </g>
        <g fill={l === 3 ? GOLD : "#4b3b2e"} className="room-fill">
          <rect x="104" y="170" width="4" height="9" rx="1" />
          <rect x="242" y="170" width="4" height="9" rx="1" />
        </g>
      </g>

      {/* Coffee table */}
      <g className="room-layer" style={show(hasTable, 100)}>
        <rect x="146" y="176" width="62" height="7" rx="3.5" fill={l === 3 ? "#f7f4ef" : l === 2 ? "#7a5232" : "#9a8b7a"} className="room-fill" />
        <g stroke={l === 3 ? GOLD : "#4b3b2e"} strokeWidth="2.5" className="room-fill">
          <line x1="154" y1="183" x2="152" y2="198" />
          <line x1="200" y1="183" x2="202" y2="198" />
        </g>
        <g className="room-layer" style={show(l >= 2)}>
          <rect x="164" y="170" width="12" height="6" rx="1" fill="#123f5d" />
          <circle cx="190" cy="172" r="4" fill="#fbf9f6" stroke="#c9a45c" strokeWidth="1" />
        </g>
      </g>

      {/* "Elevate will furnish this" outlines */}
      <g className="room-layer" style={show(ghostSofa)} fill="none" stroke="#d3356e" strokeWidth="2" strokeDasharray="5 4">
        <rect x="104" y="112" width="142" height="40" rx="12" />
        <rect x="96" y="128" width="22" height="42" rx="9" />
        <rect x="232" y="128" width="22" height="42" rx="9" />
        <rect x="112" y="142" width="126" height="24" rx="7" />
      </g>
      <g className="room-layer" style={show(ghostTable)} fill="none" stroke="#d3356e" strokeWidth="2" strokeDasharray="5 4">
        <rect x="146" y="176" width="62" height="7" rx="3.5" />
        <line x1="154" y1="183" x2="152" y2="198" />
        <line x1="200" y1="183" x2="202" y2="198" />
      </g>
    </svg>
  );
}
