import { useEffect, useState } from 'react';
import { Save, Search, ShieldAlert, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

const QUESTIONS = [
  {
    key: 'publicPhoneOrAddress',
    label: 'Personal Info Visibility (Phone / Address / Birthdate)',
    options: [
      { value: 'none', label: 'Hidden everywhere' },
      { value: 'partial', label: 'Partially visible in some bios' },
      { value: 'public', label: 'Publicly listed' },
    ],
  },
  {
    key: 'socialVisibility',
    label: 'Social Media Profile Audience',
    options: [
      { value: 'private', label: 'All Private' },
      { value: 'friends', label: 'Friends / Followers only' },
      { value: 'mixed', label: 'Mixed Public & Private' },
      { value: 'public', label: 'Mostly Public' },
    ],
  },
  {
    key: 'publicProfileIndexing',
    label: 'Search Engine Indexing of Public Profiles',
    options: [
      { value: 'no', label: 'Opted out / Not indexed' },
      { value: 'unsure', label: 'Not sure' },
      { value: 'yes', label: 'Indexed publicly' },
    ],
  },
  {
    key: 'passwordReuse',
    label: 'Password Hygiene Questionnaire (Reuse Habits)',
    options: [
      { value: 'none', label: 'Unique passwords everywhere (Manager)' },
      { value: 'some', label: 'Reused on minor sites' },
      { value: 'frequent', label: 'Reused across multiple accounts' },
    ],
  },
  {
    key: 'locationTagging',
    label: 'Location-Sharing & Photo Geotagging',
    options: [
      { value: 'never', label: 'Disabled across apps' },
      { value: 'sometimes', label: 'Enabled for select apps' },
      { value: 'always', label: 'Often share live check-ins/tags' },
    ],
  },
  {
    key: 'thirdPartyApps',
    label: 'Third-Party OAuth & Data-Sharing Grants',
    options: [
      { value: 'few', label: 'Minimal (1–3 trusted apps)' },
      { value: 'moderate', label: 'Moderate (4–10 apps)' },
      { value: 'many', label: 'Many unreviewed connected apps' },
    ],
  },
  {
    key: 'recoveryAudit',
    label: 'Account Recovery & Session Review Cadence',
    options: [
      { value: 'recent', label: 'Audited in the last 90 days' },
      { value: 'outdated', label: 'Over 6 months ago' },
      { value: 'unknown', label: 'Never audited' },
    ],
  },
];

function levelBadge(level) {
  if (level === 'High') {
    return {
      pill: 'bg-[#FF4D6D]/15 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/40',
      bar: 'bg-[#FF4D6D]',
    };
  }
  if (level === 'Medium') {
    return {
      pill: 'bg-[#FFB020]/15 text-[#B45309] dark:text-[#FFB020] border-[#FFB020]/40',
      bar: 'bg-[#FFB020]',
    };
  }
  return {
    pill: 'bg-[#00E5A8]/15 text-[#047857] dark:text-[#00E5A8] border-[#00E5A8]/40',
    bar: 'bg-[#00E5A8]',
  };
}

export default function RiskAnalysisPage() {
  const { notify } = useToast();
  const [answers, setAnswers] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterLevel, setFilterLevel] = useState('All');

  useEffect(() => {
    apiRequest('/risk-analysis')
      .then((data) => {
        setAnswers(data.answers || {});
        setCategories(data.categories || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveAssessment = async () => {
    setSaving(true);
    try {
      const data = await apiRequest('/risk-analysis', {
        method: 'PUT',
        body: JSON.stringify({ answers }),
      });
      setCategories(data.categories || []);
      notify('Privacy risk assessment updated & score recalculated.', 'success');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const filtered = categories.filter((c) => {
    const matchLevel = filterLevel === 'All' || c.riskLevel === filterLevel;
    const matchQuery =
      !search.trim() ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchQuery;
  });

  if (loading) {
    return <div className="h-64 glass-card rounded-2xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Privacy Risk Analysis
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Detailed evaluation across 7 privacy domains plus your interactive hygiene questionnaire.
          </p>
        </div>

        <button
          onClick={handleSaveAssessment}
          disabled={saving}
          className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm shadow-glow hover:opacity-95 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Recalculating...' : 'Update Risk Assessment'}</span>
        </button>
      </div>

      {/* Interactive Questionnaire */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-[#00B8FF]" />
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Interactive Privacy &amp; Password Hygiene Questionnaire
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {QUESTIONS.map((q) => (
            <div
              key={q.key}
              className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
            >
              <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {q.label}
              </label>
              <select
                value={answers[q.key] || q.options[0].value}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.key]: e.target.value }))}
                className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:border-[#00E5A8] focus:ring-0"
              >
                {q.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search risk categories..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl glass-card focus:border-[#00E5A8] focus:ring-0"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'High', 'Medium', 'Low'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                filterLevel === lvl
                  ? 'bg-[#00E5A8]/20 border-[#00E5A8] text-[#009970] dark:text-[#00E5A8]'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:border-[#00B8FF]/50'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((cat) => {
          const style = levelBadge(cat.riskLevel);
          return (
            <div key={cat.key} className="glass-card-hover rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-[#00B8FF] shrink-0" />
                    <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                      {cat.title}
                    </h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.pill}`}>
                    {cat.riskLevel} · {cat.riskPercentage}%
                  </span>
                </div>

                <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                    style={{ width: `${cat.riskPercentage}%` }}
                  />
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800/80">
                <p className="text-[11px] font-mono uppercase text-[#00A87A] dark:text-[#00E5A8] flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Suggested Solution
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {cat.solution}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
