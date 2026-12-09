import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileBarChart2,
  Fingerprint,
  KeyRound,
  Lock,
  Moon,
  Radar,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import CyberBackground from '../components/CyberBackground';
import FingerprintIllustration from '../components/FingerprintIllustration';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const PLATFORM_STATS = [
  {
    value: '7',
    label: 'Privacy Risk Vectors',
    note: 'Personal, Social, Visibility, Auth, Location, Data, Recovery',
    color: 'text-[#00E5A8]',
  },
  {
    value: '100%',
    label: 'Local Password Checks',
    note: 'Zero passwords transmitted or stored on server',
    color: 'text-[#00B8FF]',
  },
  {
    value: '+34 pts',
    label: 'Avg. Sample Score Lift',
    note: 'Illustrative benchmark after completing checklists',
    color: 'text-[#8B5CF6]',
  },
  {
    value: '5',
    label: 'Social Platforms Audited',
    note: 'Instagram, Facebook, LinkedIn, X, and developer hubs',
    color: 'text-[#FFB020]',
  },
];

const FEATURES = [
  {
    icon: Radar,
    title: 'Digital Footprint Scanner',
    desc: 'Interactive multi-stage simulation evaluating username correlation, email surface patterns, and linked URLs with explicit user consent.',
    accent: 'text-[#00E5A8] bg-[#00E5A8]/10 border-[#00E5A8]/30',
  },
  {
    icon: ShieldAlert,
    title: 'Privacy Risk Analysis',
    desc: 'Granular scoring across 7 risk domains with percentage meters, severity badges, and actionable remediation steps.',
    accent: 'text-[#00B8FF] bg-[#00B8FF]/10 border-[#00B8FF]/30',
  },
  {
    icon: Share2,
    title: 'Social Media Privacy Audit',
    desc: 'Platform-by-platform visibility checklists for Instagram, Facebook, LinkedIn, X, and community accounts.',
    accent: 'text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/30',
  },
  {
    icon: KeyRound,
    title: 'Local-Only Password Security',
    desc: 'Real-time entropy estimation, weak/medium/strong grading, and 2FA hygiene without sending credentials over the network.',
    accent: 'text-[#FFB020] bg-[#FFB020]/10 border-[#FFB020]/30',
  },
  {
    icon: CheckCircle2,
    title: 'Prioritized Recommendations',
    desc: 'Trackable security hardening checklist with impact points that dynamically elevate your overall privacy score.',
    accent: 'text-[#00E5A8] bg-[#00E5A8]/10 border-[#00E5A8]/30',
  },
  {
    icon: FileBarChart2,
    title: 'Executive Privacy Reports',
    desc: 'Download polished PDF reports, print cleanly, or share redacted snapshots with masked identifiers.',
    accent: 'text-[#00B8FF] bg-[#00B8FF]/10 border-[#00B8FF]/30',
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <CyberBackground variant="hero" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 glass-card border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5A8] to-[#00B8FF] flex items-center justify-center shadow-glow">
              <Shield className="w-5 h-5 text-[#080D18]" />
            </div>
            <div>
              <span className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white block leading-none">
                Digital Footprint &amp; Privacy Risk Analyzer
              </span>
              <span className="text-[11px] font-mono text-[#00A87A] dark:text-[#00E5A8]">
                Your Digital Identity. Your Privacy. Your Control.
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#00E5A8]/50 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFB020]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-semibold text-sm hover:opacity-95 transition-opacity shadow-glow"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium hover:border-[#00B8FF] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-semibold text-sm hover:opacity-95 transition-opacity shadow-glow"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border-[#00E5A8]/35 text-xs font-mono text-[#00A87A] dark:text-[#00E5A8]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SOC-GRADE PERSONAL PRIVACY INTELLIGENCE</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Take Control of Your{' '}
              <span className="bg-gradient-to-r from-[#00E5A8] via-[#00B8FF] to-[#8B5CF6] bg-clip-text text-transparent">
                Digital Identity
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Analyze your digital footprint, discover privacy risks, and protect your personal
              information online.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm sm:text-base shadow-glow hover:scale-[1.02] transition-transform"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass-card border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm sm:text-base hover:border-[#00B8FF] transition-colors"
              >
                <Radar className="w-4 h-4 text-[#00B8FF]" />
                <span>Explore Features</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#00E5A8]" /> Data minimization by design
              </span>
              <span className="inline-flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5 text-[#00B8FF]" /> Zero password storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8B5CF6]" /> Transparent demo telemetry
              </span>
            </div>
          </motion.div>

          {/* Right Shield & Fingerprint Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 flex flex-col items-center"
          >
            <div className="relative w-full max-w-md glass-card rounded-3xl p-6 sm:p-8 border-[#00E5A8]/25 overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#00E5A8]" /> Identity Telemetry
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#00E5A8]/15 text-[#00A87A] dark:text-[#00E5A8] border border-[#00E5A8]/30">
                  Demo Mode Ready
                </span>
              </div>

              <div className="flex justify-center py-4">
                <FingerprintIllustration scanning />
              </div>

              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-mono uppercase text-slate-500">Exposure</p>
                  <p className="text-sm font-bold text-[#FFB020] mt-0.5">Moderate</p>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-mono uppercase text-slate-500">2FA Shield</p>
                  <p className="text-sm font-bold text-[#00E5A8] mt-0.5">Verified</p>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-mono uppercase text-slate-500">Vectors</p>
                  <p className="text-sm font-bold text-[#00B8FF] mt-0.5">7 Active</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sample Platform Statistics */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-16">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Sample Platform Benchmarks &amp; Capabilities
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLATFORM_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="glass-card-hover rounded-2xl p-5"
            >
              <p className={`text-3xl font-display font-bold ${stat.color}`}>{stat.value}</p>
              <p className="font-semibold text-slate-900 dark:text-white mt-1">{stat.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.note}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-[#00B8FF]">
            Defense-In-Depth Suite
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white mt-2">
            Everything You Need to Audit &amp; Harden Your Privacy
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3">
            Built with strict privacy minimization: simulated footprint heuristics, local-only
            password strength estimation, and full user control over stored data.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                className="glass-card-hover rounded-2xl p-6 flex flex-col"
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${f.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mt-4">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed flex-1">
                  {f.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA & Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 glass-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Fingerprint className="w-5 h-5 text-[#00E5A8]" />
            <div>
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                Digital Footprint and Privacy Risk Analyzer
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your Digital Identity. Your Privacy. Your Control.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/login" className="hover:text-[#00E5A8] transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#00E5A8] transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
