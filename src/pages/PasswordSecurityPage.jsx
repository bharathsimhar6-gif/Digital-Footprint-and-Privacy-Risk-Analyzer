import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DUMMY_PASSWORDS = [
  { label: 'Weak Demo', value: 'password123' },
  { label: 'Medium Demo', value: 'Summer2024!' },
  { label: 'Strong Demo', value: 'K9#vQ!2mXp$8Lz@4' },
];

function evaluateLocalPassword(pw) {
  if (!pw) {
    return {
      score: 0,
      label: 'Enter or select a dummy password',
      tier: 'None',
      entropy: 0,
      crackEstimate: '—',
      checks: [],
      tips: [],
    };
  }

  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /[0-9]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const longEnough = pw.length >= 12;
  const noCommonPattern = !/(password|123456|qwerty|admin|letmein|welcome)/i.test(pw);

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 32;

  const entropy = Math.round(pw.length * Math.log2(Math.max(1, charsetSize)));
  let score = Math.min(100, Math.round((entropy / 85) * 85));
  if (longEnough) score = Math.min(100, score + 10);
  if (!noCommonPattern) score = Math.min(score, 25);

  const tier = score >= 75 ? 'Strong' : score >= 45 ? 'Medium' : 'Weak';

  const crackEstimate =
    entropy >= 75
      ? 'Centuries (offline GPU resistance)'
      : entropy >= 50
      ? 'Months to Years'
      : 'Seconds to Hours';

  const checks = [
    { label: 'At least 12 characters', ok: longEnough },
    { label: 'Uppercase letters (A-Z)', ok: hasUpper },
    { label: 'Lowercase letters (a-z)', ok: hasLower },
    { label: 'Numbers (0-9)', ok: hasDigit },
    { label: 'Special symbols (!@#$%)', ok: hasSymbol },
    { label: 'No common dictionary patterns', ok: noCommonPattern },
  ];

  const tips = [];
  if (!longEnough) tips.push('Increase length to 14–16+ characters or use a 4-word diceware passphrase.');
  if (!hasSymbol || !hasDigit) tips.push('Mix symbols and digits unpredictably rather than appending "1!" at the end.');
  if (!noCommonPattern) tips.push('Avoid common words like "password", names, or sequential numbers.');
  if (tips.length === 0) tips.push('Great complexity! Pair this with a unique entry per site in a password manager.');

  return { score, tier, entropy, crackEstimate, checks, tips };
}

export default function PasswordSecurityPage() {
  const { user, updateProfile } = useAuth();
  const { notify } = useToast();

  const [testPassword, setTestPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [hygieneChecks, setHygieneChecks] = useState({
    manager: true,
    uniqueEmailPw: true,
    noSharedFamily: false,
    backupCodes: Boolean(user?.twoFactorEnabled),
  });

  const analysis = useMemo(() => evaluateLocalPassword(testPassword), [testPassword]);

  const barColor =
    analysis.tier === 'Strong'
      ? 'bg-[#00E5A8]'
      : analysis.tier === 'Medium'
      ? 'bg-[#FFB020]'
      : 'bg-[#FF4D6D]';

  const badgeColor =
    analysis.tier === 'Strong'
      ? 'text-[#00E5A8]'
      : analysis.tier === 'Medium'
      ? 'text-[#FFB020]'
      : analysis.tier === 'Weak'
      ? 'text-[#FF4D6D]'
      : 'text-slate-400';

  const toggle2FAStatus = async () => {
    try {
      const next = !user?.twoFactorEnabled;
      await updateProfile({ name: user?.name || 'User', twoFactorEnabled: next });
      notify(
        next ? 'Two-Factor Authentication marked as Active.' : '2FA marked as Inactive.',
        next ? 'success' : 'warning'
      );
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          Password Security Checker
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Local-only strength estimation, entropy diagnostics, and two-factor authentication hygiene.
        </p>
      </div>

      {/* Local-Only Guarantee */}
      <div className="glass-card rounded-2xl p-4 border-[#00E5A8]/40 flex items-start gap-3">
        <Lock className="w-5 h-5 text-[#00E5A8] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <span className="font-semibold">100% Client-Side Privacy Guarantee:</span> Passwords
          entered here are evaluated strictly in your browser memory. They are{' '}
          <span className="font-semibold">never stored or transmitted</span> to any backend API. Use
          the dummy samples below for safe testing.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Local Password Strength Meter */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#00B8FF]" />
              <span>Local Strength Estimator</span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {DUMMY_PASSWORDS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setTestPassword(d.value)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-[#00B8FF]/20 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={testPassword}
              onChange={(e) => setTestPassword(e.target.value)}
              placeholder="Type or click a dummy password sample..."
              className="w-full pl-4 pr-12 py-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              aria-label="Toggle sample password visibility"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-500 dark:text-slate-400">Strength Rating</span>
              <span className={`font-display font-bold ${badgeColor}`}>
                {analysis.tier === 'None' ? 'Awaiting Input' : `${analysis.tier} (${analysis.score}/100)`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${analysis.score}%` }}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-mono uppercase text-slate-500">Estimated Entropy</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {analysis.entropy} bits
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-mono uppercase text-slate-500">Illustrative Resistance</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                {analysis.crackEstimate}
              </p>
            </div>
          </div>

          {analysis.checks.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-2">
              {analysis.checks.map((c) => (
                <div
                  key={c.label}
                  className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl border ${
                    c.ok
                      ? 'bg-[#00E5A8]/10 border-[#00E5A8]/30 text-[#047857] dark:text-[#00E5A8]'
                      : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{c.label}</span>
                </div>
              ))}
            </div>
          )}

          {analysis.tips.length > 0 && (
            <div className="p-4 rounded-xl bg-[#00B8FF]/10 border border-[#00B8FF]/30 space-y-1.5">
              <p className="text-xs font-mono uppercase text-[#00B8FF] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Recommendations for Stronger Passwords
              </p>
              {analysis.tips.map((t) => (
                <p key={t} className="text-xs text-slate-700 dark:text-slate-200">
                  • {t}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* 2FA Status & Password Checklist */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                  Two-Factor Authentication Status
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Reflects your account MFA posture on your Privacy Score.
                </p>
              </div>
              {user?.twoFactorEnabled ? (
                <ShieldCheck className="w-8 h-8 text-[#00E5A8] shrink-0" />
              ) : (
                <ShieldX className="w-8 h-8 text-[#FF4D6D] shrink-0" />
              )}
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {user?.twoFactorEnabled ? '2FA Active (App / Passkey)' : '2FA Inactive'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {user?.twoFactorEnabled
                    ? 'Protects against credential-stuffing attacks.'
                    : 'Enable MFA immediately to harden account security.'}
                </p>
              </div>
              <button
                onClick={toggle2FAStatus}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  user?.twoFactorEnabled
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    : 'bg-[#00E5A8] text-[#080D18]'
                }`}
              >
                {user?.twoFactorEnabled ? 'Mark Inactive' : 'Enable 2FA Status'}
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Password Security Checklist
            </h2>
            {[
              { key: 'manager', label: 'Use a zero-knowledge password manager' },
              { key: 'uniqueEmailPw', label: 'Primary email uses a unique 16+ char passphrase' },
              { key: 'noSharedFamily', label: 'Zero shared credentials across work & personal' },
              { key: 'backupCodes', label: '2FA recovery codes stored safely offline' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={hygieneChecks[item.key]}
                  onChange={(e) =>
                    setHygieneChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="rounded text-[#00E5A8] focus:ring-[#00E5A8]"
                />
                <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
