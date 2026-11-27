/* Small illustrations for the project cards, drawn as SVG in the page's own colours. */

function Frame({ label, children }) {
  return (
    <svg
      viewBox="0 0 200 90"
      role="img"
      aria-label={label}
      style={{ width: '100%', display: 'block' }}
      fill="none"
      stroke="var(--c)"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const blink = (duration, delay) => ({
  animation: `bk ${duration} ease-in-out infinite`,
  animationDelay: `${delay}s`,
  transformBox: 'fill-box',
  transformOrigin: 'center',
});

function ChatArt() {
  return (
    <Frame label="Illustration of a chat conversation with two message bubbles">
      <circle cx="12" cy="24" r="6" />
      <rect x="24" y="12" width="84" height="26" rx="9" />
      <path d="M32 21h50M32 29h34" opacity=".6" />
      <circle cx="188" cy="58" r="6" stroke="var(--gn)" />
      <rect x="92" y="46" width="84" height="26" rx="9" stroke="var(--gn)" />
      <path d="M100 55h56M100 63h38" stroke="var(--gn)" opacity=".6" />
      {[0, 1, 2].map((k) => (
        <circle
          key={k}
          cx={30 + k * 9}
          cy="80"
          r="2.4"
          fill="var(--c)"
          stroke="none"
          style={blink('1.2s', k * 0.2)}
        />
      ))}
    </Frame>
  );
}

function CafeArt() {
  return (
    <Frame label="Illustration of a coffee cup next to a receipt">
      <path d="M72 38H118V54a23 23 0 0 1-46 0Z" />
      <path d="M118 43h6a7 7 0 0 1 0 14h-6" />
      <ellipse cx="95" cy="80" rx="34" ry="5" />
      {[84, 95, 106].map((x, k) => (
        <path key={x} d={`M${x} 30q-4-6 0-12`} stroke="var(--gn)" style={blink('2s', k * 0.4)} />
      ))}
      <path d="M14 24h40M14 38h30M14 52h36" opacity=".6" />
      <path d="M142 10h44v68l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-4 4Z" stroke="var(--gn)" />
      <path d="M149 24h30M149 34h30M149 44h20M149 58h30" stroke="var(--gn)" opacity=".6" />
    </Frame>
  );
}

function PortfolioArt() {
  const nodes = [
    [78, 62],
    [100, 50],
    [144, 50],
    [166, 62],
    [122, 76],
  ];
  return (
    <Frame label="Illustration of this portfolio: a browser window showing a 3D network scene">
      <rect x="16" y="6" width="168" height="80" rx="7" />
      <path d="M16 18h168" opacity=".6" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={25 + k * 8} cy="12" r="1.8" fill="var(--c)" stroke="none" />
      ))}
      <path d="M26 36h42M26 44h30M26 52h36" opacity=".6" />
      <rect x="26" y="62" width="24" height="9" rx="3" stroke="var(--gn)" />
      <rect x="108" y="24" width="14" height="14" stroke="var(--gn)" />
      <rect x="112" y="28" width="14" height="14" stroke="var(--gn)" />
      <path d="M108 24l4 4M122 24l4 4M108 38l4 4M122 38l4 4" stroke="var(--gn)" opacity=".7" />
      <ellipse cx="122" cy="62" rx="44" ry="14" strokeDasharray="3 3" opacity=".6" />
      {nodes.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M122 62L${x} ${y}`} opacity=".5" />
          <circle cx={x} cy={y} r="3.2" fill="var(--bg2)" />
        </g>
      ))}
      <circle cx="122" cy="62" r="5" fill="var(--c)" stroke="none" />
    </Frame>
  );
}

/** Generic fallback: a small network topology with a packet travelling along it. */
function TopologyArt() {
  const nodes = [
    [100, 45],
    [38, 16],
    [38, 74],
    [162, 16],
    [162, 74],
  ];
  const links = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
  ];
  return (
    <Frame label="Network topology diagram">
      {links.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          className="lk"
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={`${x}-${y}`} className="nd" cx={x} cy={y} r={i ? 5 : 7} />
      ))}
      <circle r="3" fill="var(--text)" stroke="none">
        <animateMotion dur="3s" repeatCount="indefinite" path="M38 16L100 45L162 74" />
      </circle>
    </Frame>
  );
}

const ART = { chat: ChatArt, cafe: CafeArt, portfolio: PortfolioArt };

export default function ProjectArt({ art }) {
  const Art = ART[art] || TopologyArt;
  return <Art />;
}
