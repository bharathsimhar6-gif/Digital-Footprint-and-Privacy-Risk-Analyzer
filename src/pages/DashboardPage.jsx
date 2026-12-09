import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  KeyRound,
  Radar,
  Search,
  Share2,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../utils/api';
import PrivacyScoreGauge from '../components/PrivacyScoreGauge';

const PIE_COLORS = {
  Low: '#00E5A8',
  Medium: '#FFB020',
  High: '#FF4D6D',
};

function heatColor(val) {
  if (val >= 65) return 'bg-[#FF4D6D]/25 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/35';
  if (val >= 35) return 'bg-[#FFB020]/20 text-[#B45309] dark:text-[#FFB020] border-[#FFB020]/35';
  return 'bg-[#00E5A8]/18 text-[#047857] dark:text-[#00E5A8] border-[#00E5A8]/35';
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activityFilter, setActivityFilter] = useState('');

  useEffect(() => {
    apiRequest('/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl glass-card" />
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl glass-card" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-2xl glass-card" />
          <div className="h-80 rounded-2xl glass-card" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <p className="text-slate-500">Unable to load dashboard telemetry. Please refresh.</p>
      </div>
    );
  }

  const pieData = [
    { name: 'Low Risk', value: Math.max(0, data.riskDistribution.low), key: 'Low' },
    { name: 'Medium Risk', value: Math.max(0, data.riskDistribution.medium), key: 'Medium' },
    { name: 'High Risk', value: Math.max(0, data.riskDistribution.high), key: 'High' },
  ];

  const overviewItems = [
    {
      label: 'Overall Privacy Score',
      value: `${data.overviewCards.overallPrivacyScore}/100`,
      sub: data.scoreStatus,
      icon: Shield,
      accent:
        data.overallScore >= 75
          ? 'text-[#00E5A8]'
          : data.overallScore >= 45
          ? 'text-[#FFB020]'
          : 'text-[#FF4D6D]',
    },
    {
      label: 'Digital Exposure Level',
      value: data.overviewCards.digitalExposureLevel,
      sub: 'Across 7 vectors',
      icon: Radar,
      accent: 'text-[#00B8FF]',
    },
    {
      label: 'Social Media Exposure',
      value: `${data.overviewCards.socialMediaExposure}%`,
      sub: 'Visibility index',
      icon: Share2,
      accent: 'text-[#8B5CF6]',
    },
    {
      label: 'Password Security',
      value: `${data.overviewCards.passwordSecurity}%`,
      sub: data.user.twoFactorEnabled ? '2FA Enabled' : '2FA Recommended',
      icon: KeyRound,
      accent: 'text-[#00E5A8]',
    },
    {
      label: 'Personal Info Exposure',
      value: `${data.overviewCards.personalInfoExposure}%`,
      sub: 'Bio & directory risk',
      icon: Eye,
      accent: 'text-[#FFB020]',
    },
  ];

  const filteredActivity = data.recentActivity.filter(
    (item) =>
      !activityFilter.trim() ||
      item.title.toLowerCase().includes(activityFilter.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(activityFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-[#00E5A8]/25">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#00B8FF]/10 border border-[#00B8FF]/30 text-[11px] font-mono text-[#00B8FF] mb-2">
            <Activity className="w-3.5 h-3.5" />
            <span>DEMO &amp; SELF-ASSESSED TELEMETRY</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Welcome Back, User
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Signed in as <span className="font-semibold text-[#00A87A] dark:text-[#00E5A8]">{data.user.name}</span> ·{' '}
            {data.recommendationsSummary.completed}/{data.recommendationsSummary.total} security
            actions completed.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/scanner"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm shadow-glow hover:opacity-95 transition-opacity"
          >
            <Radar className="w-4 h-4" />
            <span>New Footprint Scan</span>
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:border-[#00B8FF] transition-colors"
          >
            <span>View Full Report</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Risk Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {overviewItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="glass-card-hover rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon className={`w-4 h-4 ${item.accent}`} />
              </div>
              <p className={`text-2xl font-display font-bold mt-2 ${item.accent}`}>{item.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Privacy Score + Risk Distribution Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col items-center justify-center">
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white self-start mb-3">
            Overall Privacy Score
          </h2>
          <PrivacyScoreGauge
            score={data.overallScore}
            explanation={data.scoreExplanation}
          />
          <div className="w-full grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-[11px]">
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00E5A8] mr-1" />
              75–100 Safe
            </div>
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#FFB020] mr-1" />
              45–74 Moderate
            </div>
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#FF4D6D] mr-1" />
              0–44 High
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Risk Distribution
            </h2>
            <span className="text-xs font-mono text-slate-400">Doughnut</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: '1px solid #1E293B',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center mt-2">
            {pieData.map((p) => (
              <div key={p.name} className="rounded-xl bg-slate-100/70 dark:bg-slate-900/70 p-2">
                <p className="text-lg font-bold" style={{ color: PIE_COLORS[p.key] }}>
                  {p.value}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{p.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Exposure by Vector
            </h2>
            <span className="text-xs font-mono text-slate-400">Risk %</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryBars} layout="vertical" margin={{ left: 6, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={118}
                  interval={0}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: '1px solid #1E293B',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="risk" radius={[0, 6, 6, 0]}>
                  {data.categoryBars.map((entry, index) => (
                    <Cell
                      key={`bar-${index}`}
                      fill={
                        entry.risk >= 65 ? '#FF4D6D' : entry.risk >= 35 ? '#FFB020' : '#00E5A8'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Risk Heatmap & Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Privacy Risk Heatmap
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Intensity across Web, Social Graph, Metadata, and Auth surfaces
              </p>
            </div>
            <Link
              to="/risk-analysis"
              className="text-xs font-semibold text-[#00B8FF] hover:underline"
            >
              Adjust Assessment →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="text-left py-2 pr-3 font-medium">Domain</th>
                  <th className="py-2 px-2 font-medium text-center">Public Web</th>
                  <th className="py-2 px-2 font-medium text-center">Social Graph</th>
                  <th className="py-2 px-2 font-medium text-center">Metadata</th>
                  <th className="py-2 px-2 font-medium text-center">Account Auth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {data.heatmap.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {row.category}
                    </td>
                    {[row.publicWeb, row.socialGraph, row.metadata, row.accountAuth].map((val, i) => (
                      <td key={i} className="py-1.5 px-1.5 text-center">
                        <span
                          className={`inline-block w-full py-1 rounded-lg border font-mono font-semibold ${heatColor(
                            val
                          )}`}
                        >
                          {val}%
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity + Awareness Tips */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Recent Activity
              </h2>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={activityFilter}
                  onChange={(e) => setActivityFilter(e.target.value)}
                  placeholder="Filter..."
                  className="pl-8 pr-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 w-32 sm:w-40"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredActivity.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No matching activity found. Run a footprint scan to populate telemetry.
                </p>
              ) : (
                filteredActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/80"
                  >
                    {item.type === 'scan' ? (
                      <ShieldAlert className="w-4 h-4 text-[#00B8FF] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#00E5A8] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 border-[#8B5CF6]/30 bg-gradient-to-br from-[#8B5CF6]/10 via-transparent to-[#00B8FF]/10">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8B5CF6] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Security Awareness Tip</span>
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              Separate your recovery email from public usernames.
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Keeping a dedicated, private email address exclusively for banking and primary account
              recovery dramatically reduces social-engineering and credential-stuffing impact.
            </p>
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#00E5A8] hover:underline"
            >
              <UserCheck className="w-3.5 h-3.5" /> Review Security Checklist
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
