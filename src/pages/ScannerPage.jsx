import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileBarChart2,
  Globe,
  Info,
  Mail,
  Radar,
  Share2,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import FingerprintIllustration from '../components/FingerprintIllustration';

const SCAN_STAGES = [
  'Validating inputs & verifying privacy consent...',
  'Modeling username & domain correlation heuristics...',
  'Evaluating simulated social profile surface visibility...',
  'Computing metadata, location & data-sharing risk vectors...',
  'Compiling privacy score & remediation recommendations...',
];

function badgeClass(severity) {
  if (severity === 'high') {
    return 'bg-[#FF4D6D]/15 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/40';
  }
  if (severity === 'medium') {
    return 'bg-[#FFB020]/15 text-[#B45309] dark:text-[#FFB020] border-[#FFB020]/40';
  }
  return 'bg-[#00E5A8]/15 text-[#047857] dark:text-[#00E5A8] border-[#00E5A8]/40';
}

export default function ScannerPage() {
  const { notify } = useToast();

  const [nameOrUsername, setNameOrUsername] = useState('');
  const [email, setEmail] = useState('');
  const [socialInput, setSocialInput] = useState('');
  const [websiteInput, setWebsiteInput] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);

  const [activeResult, setActiveResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const data = await apiRequest('/scans');
      setHistory(data.scans || []);
      if (!activeResult && data.scans?.length > 0) {
        setActiveResult(data.scans[0]);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fillDemoInputs = () => {
    setNameOrUsername('alex_mercer_demo');
    setEmail('alex.mercer.demo@gmail.com');
    setSocialInput(
      'https://instagram.com/alex_mercer_demo\nhttps://x.com/amercer_tech\nhttps://linkedin.com/in/alex-mercer-sec'
    );
    setWebsiteInput('https://alexmercer-portfolio.example');
    setConsentAccepted(true);
    notify('Sample identifiers loaded for simulated footprint scan.', 'info');
  };

  const parseUrls = (raw) =>
    raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleStartScan = async (e) => {
    e.preventDefault();
    if (!consentAccepted) {
      notify('Please confirm consent before running the privacy scan.', 'warning');
      return;
    }

    setScanning(true);
    setProgress(8);
    setStageIdx(0);

    try {
      const scanPromise = apiRequest('/scans', {
        method: 'POST',
        body: JSON.stringify({
          nameOrUsername,
          email,
          socialUrls: parseUrls(socialInput),
          websiteUrls: parseUrls(websiteInput),
          consentAccepted,
        }),
      });

      for (let i = 0; i < SCAN_STAGES.length; i += 1) {
        setStageIdx(i);
        setProgress(Math.min(95, (i + 1) * 19));
        await new Promise((r) => setTimeout(r, 420));
      }

      const data = await scanPromise;
      setProgress(100);
      setActiveResult(data.scan);
      setHistory((prev) => [data.scan, ...prev]);
      notify('Simulated digital footprint scan complete!', 'success');
    } catch (err) {
      notify(err.message || 'Scan failed.', 'danger');
    } finally {
      setTimeout(() => setScanning(false), 300);
    }
  };

  const handleDeleteScan = async (id) => {
    try {
      await apiRequest(`/scans/${id}`, { method: 'DELETE' });
      const next = history.filter((s) => s.id !== id);
      setHistory(next);
      if (activeResult?.id === id) {
        setActiveResult(next[0] || null);
      }
      notify('Scan record deleted.', 'info');
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Digital Footprint Scanner
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Evaluate simulated public exposure vectors from user-provided identifiers.
          </p>
        </div>
        <button
          type="button"
          onClick={fillDemoInputs}
          className="self-start px-4 py-2 rounded-xl border border-[#00B8FF]/40 bg-[#00B8FF]/10 text-xs font-semibold text-[#0284C7] dark:text-[#00B8FF] hover:bg-[#00B8FF]/20 transition-colors"
        >
          Load Sample Demo Data
        </button>
      </div>

      {/* Transparency Banner */}
      <div className="glass-card rounded-2xl p-4 border-[#00B8FF]/35 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#00B8FF] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <span className="font-semibold">Ethical &amp; Transparent Simulation:</span> This scanner
          runs deterministic heuristic modeling on the identifiers you submit. It does{' '}
          <span className="font-semibold">not</span> scrape third-party websites or query external
          breach databases. Emails are masked before storage for data minimization.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Scanner Input Form */}
        <form onSubmit={handleStartScan} className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Target Identifiers
          </h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Name or Username *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nameOrUsername}
                onChange={(e) => setNameOrUsername(e.target.value)}
                placeholder="e.g. alex_mercer_demo"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Social Media Profile URLs
            </label>
            <div className="relative">
              <Share2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <textarea
                rows={3}
                value={socialInput}
                onChange={(e) => setSocialInput(e.target.value)}
                placeholder="One URL per line (e.g. https://instagram.com/handle)"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Website URLs (Optional)
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={websiteInput}
                onChange={(e) => setWebsiteInput(e.target.value)}
                placeholder="https://myportfolio.example"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 rounded text-[#00E5A8] focus:ring-[#00E5A8]"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
              I consent to analyze the submitted identifiers using simulated privacy heuristics. I
              understand emails are masked and no external scraping occurs.
            </span>
          </label>

          <button
            type="submit"
            disabled={scanning}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-base flex items-center justify-center gap-2.5 shadow-glow hover:opacity-95 disabled:opacity-60 transition-all"
          >
            <Radar className={`w-5 h-5 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? 'Scanning Digital Surface...' : 'Start Privacy Scan'}</span>
          </button>
        </form>

        {/* Animated Scanning Stage / Results */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {scanning ? (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card rounded-2xl p-8 flex flex-col items-center text-center border-[#00E5A8]/40"
              >
                <FingerprintIllustration scanning />
                <p className="mt-6 font-display font-bold text-xl text-slate-900 dark:text-white">
                  Analyzing Digital Footprint...
                </p>
                <p className="text-xs font-mono text-[#00A87A] dark:text-[#00E5A8] mt-1">
                  {SCAN_STAGES[stageIdx]}
                </p>

                <div className="w-full max-w-md mt-5">
                  <div className="flex justify-between text-xs font-mono text-slate-500 mb-1.5">
                    <span>Scan Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#00E5A8] via-[#00B8FF] to-[#8B5CF6]"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>

                <div className="w-full max-w-md mt-6 space-y-2 text-left">
                  {SCAN_STAGES.map((stage, i) => (
                    <div
                      key={stage}
                      className={`flex items-center gap-2.5 text-xs px-3 py-2 rounded-lg ${
                        i < stageIdx
                          ? 'bg-[#00E5A8]/10 text-[#00A87A] dark:text-[#00E5A8]'
                          : i === stageIdx
                          ? 'bg-[#00B8FF]/15 text-[#00B8FF] font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {i < stageIdx ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 shrink-0" />
                      )}
                      <span>{stage}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : activeResult ? (
              <motion.div
                key={`result-${activeResult.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 text-[11px] font-mono text-violet-600 dark:text-violet-300 mb-1.5">
                      Simulated / Heuristic Results
                    </div>
                    <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                      Scan Report: {activeResult.targetName}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                      Masked Identifier: {activeResult.targetEmailMasked} · {activeResult.exposureLevel}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-display font-bold text-[#00E5A8]">
                      {activeResult.overallScore}
                      <span className="text-sm text-slate-400 font-normal">/100</span>
                    </p>
                    <Link
                      to="/reports"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B8FF] hover:underline mt-1"
                    >
                      <FileBarChart2 className="w-3.5 h-3.5" /> Export PDF Report
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#FF4D6D]/10 border border-[#FF4D6D]/30">
                    <p className="text-xl font-bold text-[#FF4D6D]">{activeResult.riskCounts.high}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">High Risks</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/30">
                    <p className="text-xl font-bold text-[#FFB020]">{activeResult.riskCounts.medium}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Medium Risks</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#00E5A8]/10 border border-[#00E5A8]/30">
                    <p className="text-xl font-bold text-[#00E5A8]">{activeResult.riskCounts.low}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Low Risks</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {activeResult.findings.map((finding) => (
                    <div
                      key={finding.id}
                      className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-mono uppercase text-[#00B8FF]">
                            {finding.category} · {finding.vector}
                          </span>
                          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                            {finding.title}
                          </h3>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase border ${badgeClass(
                            finding.severity
                          )}`}
                        >
                          {finding.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {finding.description}
                      </p>
                      <p className="text-xs text-[#047857] dark:text-[#00E5A8] flex items-start gap-1.5">
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{finding.recommendation}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center">
                <AlertCircle className="w-10 h-10 text-[#00B8FF] mb-3" />
                <p className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                  Ready for Your First Footprint Scan
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1">
                  Enter your identifiers on the left (or click Load Sample Demo Data) and start the
                  animated privacy scan.
                </p>
              </div>
            )}
          </AnimatePresence>

          {/* Scan History */}
          {history.length > 0 && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white mb-3">
                Saved Scan History
              </h3>
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                      activeResult?.id === item.id
                        ? 'border-[#00E5A8]/50 bg-[#00E5A8]/5'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                    onClick={() => setActiveResult(item)}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.targetName} ({item.targetEmailMasked})
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        Score {item.overallScore}/100 · {item.exposureLevel} · Simulated
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteScan(item.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#FF4D6D] hover:bg-[#FF4D6D]/10 transition-colors"
                      aria-label="Delete scan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
