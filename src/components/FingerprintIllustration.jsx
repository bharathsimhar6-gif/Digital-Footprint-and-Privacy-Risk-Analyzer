import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export default function FingerprintIllustration({ scanning = false, size = 'lg' }) {
  const dim = size === 'sm' ? 'w-28 h-28' : 'w-56 h-56 sm:w-64 sm:h-64';

  return (
    <div className={`relative flex items-center justify-center ${dim}`}>
      {/* Outer rotating cyber ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: scanning ? 4 : 20, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full border border-dashed border-[#00E5A8]/40"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: scanning ? 6 : 26, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-3 rounded-full border border-[#00B8FF]/30"
      />

      {/* Core glass disc */}
      <div className="relative w-[78%] h-[78%] rounded-full glass-card flex items-center justify-center overflow-hidden border border-[#00E5A8]/35 shadow-glow">
        <svg viewBox="0 0 120 120" className="w-[72%] h-[72%]" fill="none" aria-hidden="true">
          {[46, 38, 30, 22, 14].map((r, i) => (
            <motion.path
              key={r}
              d={`M ${60 - r * 0.72} ${60 + r * 0.4} A ${r} ${r} 0 1 1 ${60 + r * 0.72} ${60 + r * 0.4}`}
              stroke={i % 2 === 0 ? '#00E5A8' : '#00B8FF'}
              strokeWidth="2.6"
              strokeLinecap="round"
              initial={{ pathLength: 0.75, opacity: 0.6 }}
              animate={
                scanning
                  ? { pathLength: [0.35, 1, 0.35], opacity: [0.4, 1, 0.4] }
                  : { opacity: [0.55, 0.95, 0.55] }
              }
              transition={{ duration: scanning ? 1.5 : 3.2, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
          <motion.path
            d="M60 46 v26"
            stroke="#8B5CF6"
            strokeWidth="2.6"
            strokeLinecap="round"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </svg>

        {/* Animated laser scanline */}
        <motion.div
          animate={{ y: ['-110%', '110%'] }}
          transition={{ duration: scanning ? 1.4 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-[#00E5A8]/35 to-transparent border-b border-[#00E5A8]"
        />
      </div>

      {/* Shield corner badge */}
      <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-xl bg-slate-900 border border-[#00E5A8]/50 flex items-center justify-center shadow-glow">
        <ShieldCheck className="w-5 h-5 text-[#00E5A8]" />
      </div>
    </div>
  );
}
