import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Check,
  Copy,
  Download,
  FileBarChart2,
  Lock,
  Printer,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function ReportsPage() {
  const { notify } = useToast();
  const [report, setReport] = useState(null);
  const [selectedScanId, setSelectedScanId] = useState('');
  const [loading, setLoading] = useState(true);

  const [shareModal, setShareModal] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiRequest('/reports')
      .then((data) => {
        setReport(data);
        if (data.scans?.length > 0) {
          setSelectedScanId(String(data.scans[0].id));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 glass-card rounded-2xl animate-pulse" />;
  }

  if (!report) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        Unable to load privacy report.
      </div>
    );
  }

  const activeScan =
    report.scans.find((s) => String(s.id) === selectedScanId) || report.scans[0] || null;

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 48;

    doc.setFillColor(8, 13, 24);
    doc.rect(0, 0, 595, 92, 'F');
    doc.setTextColor(0, 229, 168);
    doc.setFontSize(18);
    doc.text('Digital Footprint & Privacy Risk Analyzer', 40, 42);
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(10);
    doc.text(
      `Privacy Posture Report · Generated ${new Date().toLocaleString()} · Simulated/Self-Assessed`,
      40,
      64
    );

    y = 120;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.text(
      `Overall Privacy Score: ${report.summary.overallScore}/100 (${report.summary.scoreStatus})`,
      40,
      y
    );
    y += 20;
    doc.setFontSize(10);
    const wrappedExp = doc.splitTextToSize(report.summary.scoreExplanation, 515);
    doc.text(wrappedExp, 40, y);
    y += wrappedExp.length * 14 + 14;

    doc.setFontSize(12);
    doc.text(
      `Risk Summary — Total: ${report.summary.totalRisks} | High: ${report.summary.riskDistribution.high} | Medium: ${report.summary.riskDistribution.medium} | Low: ${report.summary.riskDistribution.low}`,
      40,
      y
    );
    y += 24;

    doc.setFontSize(13);
    doc.text('Category Risk Breakdown', 40, y);
    y += 18;
    doc.setFontSize(10);
    for (const cat of report.categories) {
      if (y > 750) {
        doc.addPage();
        y = 48;
      }
      doc.text(`• ${cat.title}: ${cat.riskLevel} (${cat.riskPercentage}%)`, 44, y);
      y += 14;
      const solLines = doc.splitTextToSize(`  Mitigation: ${cat.solution}`, 500);
      doc.text(solLines, 48, y);
      y += solLines.length * 12 + 8;
    }

    if (activeScan) {
      if (y > 680) {
        doc.addPage();
        y = 48;
      }
      y += 10;
      doc.setFontSize(13);
      doc.text(`Latest Scan Findings (${activeScan.targetName} · ${activeScan.targetEmailMasked})`, 40, y);
      y += 18;
      doc.setFontSize(10);
      for (const f of activeScan.findings) {
        if (y > 750) {
          doc.addPage();
          y = 48;
        }
        doc.text(`[${f.severity.toUpperCase()}] ${f.title}`, 44, y);
        y += 14;
      }
    }

    doc.save('digital-footprint-privacy-report.pdf');
    notify('PDF privacy report downloaded.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    try {
      const data = await apiRequest('/reports/share', {
        method: 'POST',
        body: JSON.stringify({ scanId: activeScan?.id || null }),
      });
      const shareUrl = `${window.location.origin}/shared/${data.shareToken}`;
      setShareModal({ ...data, shareUrl });
      setCopied(false);
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const copyShareUrl = async () => {
    if (!shareModal?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareModal.shareUrl);
      setCopied(true);
      notify('Privacy-protected share link copied to clipboard.', 'success');
    } catch {
      notify('Copy failed—please copy the URL manually.', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Privacy Risk Report
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Comprehensive exposure posture, scan findings, and executive export options.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm shadow-glow hover:opacity-95"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card border-slate-300 dark:border-slate-700 text-sm font-semibold hover:border-[#00B8FF]"
          >
            <Printer className="w-4 h-4 text-[#00B8FF]" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card border-[#8B5CF6]/40 text-sm font-semibold text-violet-700 dark:text-violet-300 hover:bg-[#8B5CF6]/10"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Report</span>
          </button>
        </div>
      </div>

      {/* Executive Summary Banner */}
      <div className="glass-card rounded-2xl p-6 border-[#00E5A8]/25">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#00A87A] dark:text-[#00E5A8]">
              <FileBarChart2 className="w-4 h-4" /> Executive Privacy Summary
            </span>
            <h2 className="font-display font-bold text-3xl text-slate-900 dark:text-white mt-1">
              {report.summary.overallScore}/100 · {report.summary.scoreStatus}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {report.summary.scoreExplanation}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 text-center">
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {report.summary.totalRisks}
              </p>
              <p className="text-[11px] text-slate-500">Total Risks</p>
            </div>
            <div className="p-3 rounded-xl bg-[#FF4D6D]/10 text-center border border-[#FF4D6D]/30">
              <p className="text-xl font-bold text-[#FF4D6D]">
                {report.summary.riskDistribution.high}
              </p>
              <p className="text-[11px] text-slate-500">High-Risk</p>
            </div>
            <div className="p-3 rounded-xl bg-[#FFB020]/10 text-center border border-[#FFB020]/30">
              <p className="text-xl font-bold text-[#FFB020]">
                {report.summary.riskDistribution.medium}
              </p>
              <p className="text-[11px] text-slate-500">Medium-Risk</p>
            </div>
            <div className="p-3 rounded-xl bg-[#00E5A8]/10 text-center border border-[#00E5A8]/30">
              <p className="text-xl font-bold text-[#00E5A8]">
                {report.summary.riskDistribution.low}
              </p>
              <p className="text-[11px] text-slate-500">Low-Risk</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Findings + Recommended Actions */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
              Detailed Findings
            </h3>
            {report.scans.length > 0 && (
              <select
                value={selectedScanId}
                onChange={(e) => setSelectedScanId(e.target.value)}
                className="no-print text-xs rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                {report.scans.map((s) => (
                  <option key={s.id} value={s.id}>
                    Scan: {s.targetName} ({s.overallScore}/100)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-3">
            {report.categories.map((cat) => (
              <div
                key={cat.key}
                className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">
                    {cat.title}
                  </span>
                  <span
                    className={`text-xs font-mono font-bold ${
                      cat.riskLevel === 'High'
                        ? 'text-[#FF4D6D]'
                        : cat.riskLevel === 'Medium'
                        ? 'text-[#FFB020]'
                        : 'text-[#00E5A8]'
                    }`}
                  >
                    {cat.riskLevel} ({cat.riskPercentage}%)
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {cat.description}
                </p>
              </div>
            ))}

            {activeScan && (
              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-mono uppercase text-[#00B8FF]">
                  Simulated Scan Findings · {activeScan.targetName} ({activeScan.targetEmailMasked})
                </p>
                {activeScan.findings.map((f) => (
                  <div
                    key={f.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {f.title}
                      </span>
                      <span className="text-[11px] font-mono uppercase text-slate-500">
                        {f.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {f.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Recommended Actions
          </h3>
          <div className="space-y-2.5">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
              >
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    rec.completed ? 'text-[#00E5A8]' : 'text-[#FFB020]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-semibold ${
                      rec.completed
                        ? 'line-through text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {rec.title}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {rec.priority} · {rec.category} · {rec.completed ? 'Completed' : 'Pending'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Privacy-Protected Share Modal */}
      {shareModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 space-y-4 border-[#8B5CF6]/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#00E5A8]" />
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Privacy-Protected Report Link
                </h3>
              </div>
              <button
                onClick={() => setShareModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {shareModal.redactedPayload.privacyNotice}
            </p>

            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-1">
              <p>Subject: {shareModal.redactedPayload.subjectMasked}</p>
              <p>
                Score: {shareModal.redactedPayload.overallScore}/100 (
                {shareModal.redactedPayload.scoreStatus})
              </p>
              {shareModal.redactedPayload.scanSummary && (
                <p>Masked Target: {shareModal.redactedPayload.scanSummary.emailMasked}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareModal.shareUrl}
                className="flex-1 text-xs font-mono px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              />
              <button
                onClick={copyShareUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00E5A8] text-[#080D18] font-bold text-xs"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
