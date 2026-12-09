import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock, Shield } from 'lucide-react';
import CyberBackground from '../components/CyberBackground';
import PrivacyScoreGauge from '../components/PrivacyScoreGauge';
import { apiRequest } from '../utils/api';

export default function SharedReportPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/reports/shared/${encodeURIComponent(token)}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <div className="min-h-screen p-4 sm:p-8 flex items-center justify-center">
      <CyberBackground variant="app" />

      <div className="max-w-2xl w-full glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00E5A8] to-[#00B8FF] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#080D18]" />
            </div>
            <span className="font-display font-bold text-sm">
              Redacted Privacy Report
            </span>
          </Link>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#00E5A8]">
            <Lock className="w-3.5 h-3.5" /> PII Protected
          </span>
        </div>

        {error ? (
          <div className="text-center py-8 text-sm text-[#FF4D6D]">{error}</div>
        ) : !data ? (
          <div className="text-center py-8 text-sm text-slate-400">Loading redacted snapshot...</div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <PrivacyScoreGauge score={data.report.overallScore} size={160} />
              <div className="space-y-2 text-center sm:text-left">
                <p className="text-xs font-mono uppercase text-slate-400">
                  Subject: {data.report.subjectMasked}
                </p>
                <h1 className="font-display font-bold text-2xl">
                  Posture Status: {data.report.scoreStatus}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.report.privacyNotice}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {data.report.categories.map((cat) => (
                <div
                  key={cat.title}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 text-xs"
                >
                  <span className="font-medium">{cat.title}</span>
                  <span className="font-mono font-semibold">
                    {cat.riskLevel} ({cat.riskPercentage}%)
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
