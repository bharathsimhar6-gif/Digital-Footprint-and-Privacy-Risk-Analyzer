import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function PrivacyScoreGauge({
  score = 0,
  size = 190,
  strokeWidth = 14,
  label = 'Privacy Score',
  explanation = '',
}) {
  const [displayScore, setDisplayScore] = useState(0);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 900;
    const from = displayScore;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(from + (clamped - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const status =
    clamped >= 75
      ? {
          text: 'Safe',
          color: '#00E5A8',
          badgeBg: 'bg-[#00E5A8]/15 text-[#00A87A] dark:text-[#00E5A8] border-[#00E5A8]/40',
        }
      : clamped >= 45
      ? {
          text: 'Moderate',
          color: '#FFB020',
          badgeBg: 'bg-[#FFB020]/15 text-[#D98200] dark:text-[#FFB020] border-[#FFB020]/40',
        }
      : {
          text: 'High Risk',
          color: '#FF4D6D',
          badgeBg: 'bg-[#FF4D6D]/15 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/40',
        };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={status.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{
              filter: `drop-shadow(0 0 10px ${status.color}66)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            {displayScore}
          </span>
          <span className="text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-mono">
            {label}
          </span>
          <span
            className={`mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badgeBg}`}
          >
            {status.text}
          </span>
        </div>
      </div>
      {explanation && (
        <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed">
          {explanation}
        </p>
      )}
    </div>
  );
}
