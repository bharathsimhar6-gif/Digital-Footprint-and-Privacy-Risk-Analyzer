import { motion } from 'framer-motion';

const NODES = [
  { cx: 120, cy: 110, r: 4, delay: 0 },
  { cx: 290, cy: 70, r: 5, delay: 0.4 },
  { cx: 480, cy: 140, r: 4, delay: 0.8 },
  { cx: 690, cy: 85, r: 5, delay: 1.2 },
  { cx: 880, cy: 170, r: 4, delay: 0.6 },
  { cx: 210, cy: 260, r: 5, delay: 1.0 },
  { cx: 410, cy: 290, r: 4, delay: 0.3 },
  { cx: 620, cy: 250, r: 5, delay: 0.9 },
  { cx: 810, cy: 310, r: 4, delay: 1.4 },
];

const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [1, 5],
  [5, 6],
  [2, 6],
  [6, 7],
  [3, 7],
  [7, 8],
  [4, 8],
];

export default function CyberBackground({ variant = 'hero' }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
      <div className="absolute inset-0 bg-slate-50 dark:bg-[#080D18] transition-colors duration-300" />
      <div className="absolute inset-0 cyber-grid-bg opacity-80" />

      <motion.div
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.06, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-36 -left-28 w-[460px] h-[460px] rounded-full bg-[#00E5A8]/15 dark:bg-[#00E5A8]/12 blur-[120px]"
      />
      <motion.div
        animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.08, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="absolute top-1/4 -right-32 w-[520px] h-[520px] rounded-full bg-[#00B8FF]/15 dark:bg-[#00B8FF]/12 blur-[130px]"
      />
      <div className="absolute bottom-0 left-1/3 w-[420px] h-[320px] rounded-full bg-[#8B5CF6]/10 blur-[120px]" />

      {variant === 'hero' && (
        <svg
          viewBox="0 0 1000 400"
          className="absolute top-10 left-1/2 -translate-x-1/2 w-[1100px] max-w-none opacity-45 dark:opacity-55"
          fill="none"
          aria-hidden="true"
        >
          {EDGES.map(([a, b], idx) => (
            <motion.line
              key={idx}
              x1={NODES[a].cx}
              y1={NODES[a].cy}
              x2={NODES[b].cx}
              y2={NODES[b].cy}
              stroke="url(#cyberEdgeGrad)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              initial={{ pathLength: 0.2, opacity: 0.25 }}
              animate={{ opacity: [0.2, 0.65, 0.2] }}
              transition={{ duration: 4 + (idx % 3), repeat: Infinity, delay: idx * 0.2 }}
            />
          ))}
          {NODES.map((n, idx) => (
            <g key={idx}>
              <motion.circle
                cx={n.cx}
                cy={n.cy}
                r={n.r * 2.5}
                fill={idx % 2 === 0 ? '#00E5A8' : '#00B8FF'}
                opacity="0.14"
                animate={{ scale: [1, 1.6, 1], opacity: [0.1, 0.28, 0.1] }}
                transition={{ duration: 3.5, repeat: Infinity, delay: n.delay }}
              />
              <circle
                cx={n.cx}
                cy={n.cy}
                r={n.r}
                fill={idx % 3 === 0 ? '#8B5CF6' : idx % 2 === 0 ? '#00E5A8' : '#00B8FF'}
              />
            </g>
          ))}
          <defs>
            <linearGradient id="cyberEdgeGrad" x1="0" y1="0" x2="1000" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00E5A8" />
              <stop offset="0.5" stopColor="#00B8FF" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </div>
  );
}
