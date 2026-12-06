import type { CSSProperties, ReactNode } from "react";

/**
 * Eight technical illustrations for the Creation chapter, one per capability (same order as `capabilities`).
 * Shared 400x250 canvas, ink strokes on the field, brand spectrum for emphasis. Motion is CSS only
 * (see .vz in globals.css) so it pauses when off-screen and stops under prefers-reduced-motion.
 */

export const SCENE_COPY: { explain: string; caps: string[] }[] = [
  {
    explain: "Strategy, design, engineering, deployment and operations run as one loop with one accountable team, so nothing is lost between hand-offs.",
    caps: ["Discovery & scoping", "Product design", "Build & launch", "Run & improve"],
  },
  {
    explain: "Money moves through gateways and processors into a ledger where every debit has a matching credit, and the books can be reconciled.",
    caps: ["Payment integration", "Ledgers & wallets", "Reconciliation", "Audit trails"],
  },
  {
    explain: "Clients talk to an API layer, which fronts focused services and the data stores they own. Layers can be tested and replaced on their own.",
    caps: ["API design", "Services & queues", "Data modelling", "Auth & permissions"],
  },
  {
    explain: "Manual hand-offs become a defined workflow: intake, decision, action, record. Exceptions loop back instead of falling through.",
    caps: ["Workflow automation", "Internal tools", "Dashboards & reporting", "Roles & approvals"],
  },
  {
    explain: "Separate applications connect through one integration layer, so each system keeps its own shape and still shares data with the rest.",
    caps: ["API & webhook links", "Data mapping", "Legacy adapters", "Sync & monitoring"],
  },
  {
    explain: "Map the estate, draw the trust boundaries, find what is exposed and rank the fixes, then harden what matters first.",
    caps: ["Architecture review", "Threat & risk mapping", "Access & secrets audit", "Remediation plan"],
  },
  {
    explain: "Senior technical leadership on a part-time footing: a roadmap, recorded architecture decisions and clear delivery priorities for your team.",
    caps: ["Roadmap & priorities", "Architecture decisions", "Vendor & hiring input", "Delivery oversight"],
  },
  {
    explain: "Rigid, single-host infrastructure is moved to a connected cloud setup you can scale, observe and cost-manage.",
    caps: ["Migration planning", "Containers & services", "Observability", "Cost control"],
  },
];

const i = (n: number) => ({ "--i": n }) as CSSProperties;
const T = ({ x, y, children, a = "middle", o }: { x: number; y: number; children: ReactNode; a?: "start" | "middle" | "end"; o?: number }) => (
  <text className="v-t" x={x} y={y} textAnchor={a} opacity={o}>
    {children}
  </text>
);
const Box = ({ x, y, w, h, label, hot, n = 0, r = 4 }: { x: number; y: number; w: number; h: number; label?: string; hot?: boolean; n?: number; r?: number }) => (
  <g className="v-in" style={i(n)}>
    <rect className={hot ? "v-node v-hot" : "v-node"} x={x} y={y} width={w} height={h} rx={r} />
    {label && <T x={x + w / 2} y={y + h / 2 + 3}>{label}</T>}
  </g>
);
const Grad = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
      <stop offset="0" stopColor="#022bc5" />
      <stop offset="0.3" stopColor="#44dedc" />
      <stop offset="0.55" stopColor="#f9b11f" />
      <stop offset="0.8" stopColor="#f22a1b" />
      <stop offset="1" stopColor="#e62091" />
    </linearGradient>
  </defs>
);
const Flow = ({ d, g, rev }: { d: string; g: string; rev?: boolean }) => (
  <g>
    <path className="v-line" d={d} />
    <path className={rev ? "v-flow v-rev" : "v-flow"} d={d} stroke={`url(#${g})`} />
  </g>
);

const Svg = ({ children, label }: { children: ReactNode; label: string }) => (
  <svg viewBox="0 0 400 250" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
    {children}
  </svg>
);

/* 01 - delivery loop */
function Partnership() {
  const P = [
    [200, 42, "Strategy"],
    [314, 100, "Design"],
    [271, 190, "Engineering"],
    [129, 190, "Deployment"],
    [86, 100, "Operations"],
  ] as const;
  const ring = P.map((p, k) => {
    const q = P[(k + 1) % 5];
    return `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`;
  });
  return (
    <Svg label="Strategy, design, engineering, deployment and operations connected as one delivery loop">
      <Grad id="g0" />
      {ring.map((d, k) => (
        <Flow key={k} d={d} g="g0" />
      ))}
      {P.map((p, k) => (
        <path key={k} className="v-thin" d={`M200 120 L${p[0]} ${p[1]}`} />
      ))}
      <circle className="v-node v-pulse" cx="200" cy="120" r="28" />
      <T x={200} y={118}>One team</T>
      <T x={200} y={129} o={0.6}>one loop</T>
      {P.map((p, k) => (
        <Box key={p[2]} x={p[0] - 38} y={p[1] - 11} w={76} h={22} label={p[2]} n={k + 1} r={11} hot={k === 0} />
      ))}
    </Svg>
  );
}

/* 02 - payment flow + double entry ledger */
function Fintech() {
  const N = [
    [10, "Customer"],
    [110, "Gateway"],
    [210, "Processor"],
    [310, "Bank"],
  ] as const;
  return (
    <Svg label="Payment flows from customer through gateway and processor to a bank, recorded in a balanced ledger">
      <Grad id="g1" />
      {[0, 1, 2].map((k) => (
        <Flow key={k} d={`M${N[k][0] + 80} 44 L${N[k + 1][0]} 44`} g="g1" />
      ))}
      {N.map((n, k) => (
        <Box key={n[1]} x={n[0]} y={30} w={80} h={28} label={n[1]} n={k} hot={k === 2} />
      ))}
      <Flow d="M250 58 L250 104" g="g1" />
      <g className="v-in" style={i(4)}>
        <rect className="v-node" x="40" y="104" width="320" height="120" rx="6" />
        <T x={58} y={122} a="start" o={0.7}>LEDGER</T>
        <T x={196} y={122} a="end" o={0.7}>DEBIT</T>
        <T x={232} y={122} a="start" o={0.7}>CREDIT</T>
        <line className="v-thin" x1="200" y1="110" x2="200" y2="196" />
        {[
          [70, 0],
          [48, 1],
          [32, 2],
        ].map(([w, k]) => (
          <rect key={`d${k}`} className="v-bar" x={196 - w * 1.4} y={132 + k * 18} width={w * 1.4} height="10" rx="2" style={i(k)} />
        ))}
        {[
          [100, 0],
          [50, 1],
        ].map(([w, k]) => (
          <rect key={`c${k}`} className="v-bar v-hot" x="204" y={132 + k * 18} width={w * 1.4} height="10" rx="2" style={i(k + 3)} />
        ))}
        <line className="v-line" x1="58" y1="190" x2="342" y2="190" />
        <T x={196} y={208} a="end">Σ debit 150</T>
        <T x={204} y={208} a="start">= Σ credit 150</T>
      </g>
    </Svg>
  );
}

/* 03 - layered architecture */
function Backend() {
  return (
    <Svg label="Layered backend: clients, API gateway, services with a message queue, and data stores">
      <Grad id="g2" />
      <T x={14} y={26} a="start" o={0.55}>CLIENTS</T>
      <T x={14} y={82} a="start" o={0.55}>API</T>
      <T x={14} y={140} a="start" o={0.55}>SERVICES</T>
      <T x={14} y={216} a="start" o={0.55}>DATA</T>
      {[120, 200, 280].map((x, k) => (
        <Box key={x} x={x - 30} y={14} w={60} h={20} label={["Web", "Mobile", "Partner"][k]} n={k} />
      ))}
      {[120, 200, 280].map((x) => (
        <Flow key={x} d={`M${x} 34 L${x} 62`} g="g2" />
      ))}
      <g className="v-in" style={i(3)}>
        <rect className="v-node v-hot" x="86" y="62" width="228" height="26" rx="13" />
        <T x={200} y={79}>API gateway · auth · rate limits</T>
      </g>
      {[110, 180, 250, 320].map((x, k) => (
        <g key={x}>
          <Flow d={`M${200 + (k - 1.5) * 20} 88 L${x - 10} 120`} g="g2" />
          <Box x={x - 36} y={120} w={52} h={30} label={["Auth", "Orders", "Billing", "Notify"][k]} n={4 + k} />
        </g>
      ))}
      <path className="v-dash" d="M92 163 H306" />
      <T x={200} y={175} o={0.6}>message queue</T>
      {[110, 200, 290].map((x, k) => (
        <g key={x} className="v-in" style={i(8 + k)}>
          <Flow d={`M${x} 184 L${x} 198`} g="g2" />
          <path className="v-node" d={`M${x - 24} 202 v22 a24 7 0 0 0 48 0 v-22 a24 7 0 0 0 -48 0 a24 7 0 0 1 48 0`} />
        </g>
      ))}
    </Svg>
  );
}

/* 04 - workflow */
function Business() {
  return (
    <Svg label="A business workflow: intake, a decision, action and record, with exceptions looping back">
      <Grad id="g3" />
      <circle className="v-node v-hot" cx="30" cy="100" r="9" />
      <Flow d="M39 100 L64 100" g="g3" />
      <Box x={64} y={84} w={64} h={32} label="Intake" n={1} />
      <Flow d="M128 100 L160 100" g="g3" />
      <g className="v-in" style={i(2)}>
        <path className="v-node" d="M200 70 L240 100 L200 130 L160 100 Z" />
        <T x={200} y={103}>Approved?</T>
      </g>
      <Flow d="M240 100 L268 100" g="g3" />
      <T x={254} y={92} o={0.6}>yes</T>
      <Box x={268} y={84} w={60} h={32} label="Action" n={3} />
      <Flow d="M328 100 L350 100" g="g3" />
      <Box x={350} y={88} w={40} h={24} label="Log" n={4} />
      <Flow d="M200 130 L200 160 L96 160 L96 116" g="g3" />
      <T x={148} y={176} o={0.6}>no · back to intake</T>
      <g className="v-in" style={i(5)}>
        <T x={14} y={196} a="start" o={0.55}>AUTOMATED TASKS</T>
        {["Reminder sent", "Invoice created", "Report updated"].map((t, k) => (
          <g key={t}>
            <rect className="v-node" x={14 + k * 126} y={206} width="116" height="24" rx="4" />
            <path className="v-tick" d={`M${24 + k * 126} 218 l4 4 l8 -9`} style={i(k)} />
            <T x={44 + k * 126} y={222} a="start">{t}</T>
          </g>
        ))}
      </g>
    </Svg>
  );
}

/* 05 - hub integration */
function Integration() {
  const L = [
    [14, 24, "CRM"],
    [14, 98, "ERP"],
    [14, 172, "Legacy"],
  ] as const;
  const R = [
    [326, 24, "Payments"],
    [326, 98, "Cloud"],
    [326, 172, "Partners"],
  ] as const;
  return (
    <Svg label="Independent applications connected through one central integration layer">
      <Grad id="g4" />
      {L.map((p, k) => (
        <Flow key={p[2]} d={`M${p[0] + 60} ${p[1] + 27} L120 ${104 + k * 20}`} g="g4" />
      ))}
      {R.map((p, k) => (
        <Flow key={p[2]} d={`M${k === 2 ? 340 : 326} ${p[1] + 27} L280 ${104 + k * 20}`} g="g4" rev />
      ))}
      <g className="v-in" style={i(0)}>
        <rect className="v-node v-hot" x="120" y="88" width="160" height="74" rx="8" />
        <T x={200} y={120}>Integration layer</T>
        <T x={200} y={136} o={0.7}>map · queue · secure</T>
        {[0, 1, 2].map((k) => (
          <circle key={k} className="v-port" cx="120" cy={104 + k * 20} r="3" />
        ))}
        {[0, 1, 2].map((k) => (
          <circle key={k} className="v-port" cx="280" cy={104 + k * 20} r="3" />
        ))}
      </g>
      {L.map((p, k) => (
        <g key={p[2]} className="v-in" style={i(k + 1)}>
          {k === 0 && <circle className="v-node" cx={p[0] + 30} cy={p[1] + 27} r="27" />}
          {k === 1 && <rect className="v-node" x={p[0]} y={p[1] + 2} width="60" height="50" rx="3" />}
          {k === 2 && <path className="v-node" d={`M${p[0] + 15} ${p[1]} h30 l15 27 l-15 27 h-30 l-15 -27 z`} />}
          <T x={p[0] + 30} y={p[1] + 30}>{p[2]}</T>
        </g>
      ))}
      {R.map((p, k) => (
        <g key={p[2]} className="v-in" style={i(k + 4)}>
          {k === 0 && <rect className="v-node" x={p[0]} y={p[1] + 5} width="60" height="44" rx="14" />}
          {k === 1 && <path className="v-node" d={`M${p[0] + 30} ${p[1]} l30 27 l-30 27 l-30 -27 z`} />}
          {k === 2 && <path className="v-node" d={`M${p[0] + 30} ${p[1]} l34 54 h-68 z`} />}
          <T x={p[0] + 30} y={p[1] + (k === 2 ? 46 : 30)}>{p[2]}</T>
        </g>
      ))}
    </Svg>
  );
}

/* 06 - topology + boundaries */
function Security() {
  return (
    <Svg label="Network topology with security boundaries, protected core and flagged risk points">
      <Grad id="g5" />
      <g className="v-in" style={i(0)}>
        <rect className="v-zone" x="104" y="10" width="286" height="230" rx="12" />
        <T x={116} y={26} a="start" o={0.55}>PERIMETER</T>
        <rect className="v-zone v-zone2" x="150" y="44" width="226" height="186" rx="10" />
        <T x={162} y={60} a="start" o={0.55}>INTERNAL</T>
        <rect className="v-zone v-zone3" x="236" y="92" width="120" height="116" rx="8" />
        <T x={248} y={108} a="start" o={0.55}>PROTECTED</T>
      </g>
      <T x={28} y={20} o={0.55}>INTERNET</T>
      {[56, 110, 164].map((y) => (
        <g key={y}>
          <path className="v-line" d={`M44 ${y} L104 ${y}`} />
          <path className="v-flow v-rev" d={`M104 ${y} L44 ${y}`} stroke="var(--red)" style={{ animationDuration: "2.2s" }} />
          <path className="v-x" d={`M34 ${y - 5} l10 10 m0 -10 l-10 10`} />
          <path className="v-wall" d={`M104 ${y - 7} v14`} />
        </g>
      ))}
      <Flow d="M104 190 L150 190 L196 150" g="g5" />
      <Box x={168} y={72} w={56} h={22} label="Gateway" n={1} />
      <Box x={168} y={196} w={56} h={22} label="Users" n={2} />
      <Box x={290} y={52} w={60} h={22} label="App" n={3} />
      <Box x={254} y={124} w={34} h={22} label="DB" n={4} hot />
      <Box x={306} y={124} w={34} h={22} label="Keys" n={5} hot />
      <path className="v-line" d="M224 83 L290 63 M320 74 L271 124 M271 146 L271 150 M320 74 L323 124" />
      <path className="v-line" d="M196 94 L196 150 L254 135" />
      <circle className="v-risk" cx="196" cy="150" r="5" />
      <circle className="v-risk" cx="354" cy="63" r="5" style={i(1)} />
      <T x={206} y={163} a="start">exposed</T>
      <g transform="translate(298 176)" className="v-in" style={i(6)}>
        <path className="v-node v-hot" d="M0 0 l16 -8 l16 8 v14 q0 12 -16 18 q-16 -6 -16 -18 z" transform="translate(-2 -4)" />
        <T x={14} y={14}>✓</T>
      </g>
      <rect className="v-scan" x="104" y="10" width="14" height="230" />
    </Svg>
  );
}

/* 07 - roadmap */
function Cto() {
  const lanes = [
    [70, "Architecture"],
    [118, "Delivery"],
    [166, "Team"],
  ] as const;
  return (
    <Svg label="A technology roadmap with architecture decisions, delivery priorities and team milestones over four quarters">
      <Grad id="g6" />
      {["Q1", "Q2", "Q3", "Q4"].map((q, k) => (
        <g key={q}>
          <T x={110 + k * 76} y={24} o={0.6}>{q}</T>
          <line className="v-thin" x1={110 + k * 76 - 38} y1="32" x2={110 + k * 76 - 38} y2="214" />
        </g>
      ))}
      {lanes.map((l) => (
        <g key={l[1]}>
          <T x={12} y={l[0] + 3} a="start" o={0.7}>{l[1]}</T>
          <line className="v-line" x1="84" y1={l[0]} x2="388" y2={l[0]} />
        </g>
      ))}
      {[
        [110, "ADR"],
        [222, "ADR"],
        [316, "ADR"],
      ].map(([x, t], k) => (
        <g key={k} className="v-in" style={i(k)}>
          <path className="v-node v-hot" d={`M${x} 60 l9 10 l-9 10 l-9 -10 z`} />
          <T x={Number(x)} y={51} o={0.7}>{t}</T>
        </g>
      ))}
      {[
        [74, 70, "P1"],
        [150, 100, "P2"],
        [256, 124, "P3"],
      ].map(([x, w, t], k) => (
        <g key={k} className="v-in" style={i(k + 3)}>
          <rect className="v-node" x={x} y="106" width={w} height="24" rx="12" />
          <T x={Number(x) + Number(w) / 2} y={122}>{t}</T>
        </g>
      ))}
      {[120, 214, 330].map((x, k) => (
        <g key={x} className="v-in" style={i(k + 6)}>
          <circle className="v-node" cx={x} cy="166" r="9" />
          <circle className="v-dot" cx={x} cy="166" r="3" />
        </g>
      ))}
      <g className="v-now">
        <line x1="0" y1="34" x2="0" y2="214" stroke="url(#g6)" strokeWidth="2.5" />
        <T x={0} y={230}>now</T>
      </g>
    </Svg>
  );
}

/* 08 - legacy to cloud */
function Cloud() {
  return (
    <Svg label="Rigid single-host infrastructure on the left evolving into a connected cloud environment on the right">
      <Grad id="g7" />
      <T x={64} y={20} o={0.6}>BEFORE</T>
      <T x={290} y={20} o={0.6}>AFTER</T>
      {[0, 1, 2].map((k) => (
        <g key={k} className="v-in" style={i(k)}>
          <rect className="v-node v-legacy" x="22" y={34 + k * 52} width="84" height="44" rx="3" />
          <line className="v-thin" x1="30" y1={52 + k * 52} x2="98" y2={52 + k * 52} />
          <line className="v-thin" x1="30" y1={62 + k * 52} x2="70" y2={62 + k * 52} />
          <circle className="v-dot" cx="94" cy={44 + k * 52} r="2.5" />
        </g>
      ))}
      <T x={64} y={212} o={0.6}>single host · manual</T>
      <Flow d="M112 100 L184 100" g="g7" />
      <path className="v-line" d="M176 92 l10 8 l-10 8" />
      <path className="v-zone v-cloud" d="M214 184 C184 184 182 144 212 140 C210 100 262 90 280 120 C312 106 338 134 322 156 C346 166 338 186 322 186 Z" />
      {[
        [226, 140],
        [262, 118],
        [298, 142],
        [248, 164],
        [286, 168],
      ].map((p, k) => (
        <circle key={k} className="v-node v-pulse" cx={p[0]} cy={p[1]} r="7" style={i(k)} />
      ))}
      <path className="v-line" d="M226 140 L262 118 L298 142 L286 168 L248 164 Z M226 140 L248 164 M262 118 L248 164 M262 118 L286 168" />
      <g className="v-in" style={i(6)}>
        <T x={374} y={110} o={0.6}>SCALE</T>
        <path className="v-line" d="M364 128 l10 -12 l10 12 M374 116 v38" />
        <T x={374} y={176} o={0.6}>OBSERVE</T>
        <polyline className="v-flow-line" points="356,196 366,188 374,192 384,180 394,184" />
      </g>
      <T x={270} y={212} o={0.6}>elastic · monitored · costed</T>
    </Svg>
  );
}

export const SCENES = [Partnership, Fintech, Backend, Business, Integration, Security, Cto, Cloud];
