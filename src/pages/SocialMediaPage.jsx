import { useEffect, useState } from 'react';
import { CheckSquare, Info, MapPin, Save, Share2, ShieldCheck, Square, UserCheck } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

function riskBadge(val) {
  if (val === 'High' || val === 'Public') {
    return 'bg-[#FF4D6D]/15 text-[#E11D48] dark:text-[#FF4D6D] border-[#FF4D6D]/40';
  }
  if (val === 'Medium' || val === 'Friends of Friends') {
    return 'bg-[#FFB020]/15 text-[#B45309] dark:text-[#FFB020] border-[#FFB020]/40';
  }
  return 'bg-[#00E5A8]/15 text-[#047857] dark:text-[#00E5A8] border-[#00E5A8]/40';
}

export default function SocialMediaPage() {
  const { notify } = useToast();
  const [platforms, setPlatforms] = useState([]);
  const [selectedName, setSelectedName] = useState('Instagram');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest('/social-privacy')
      .then((data) => {
        setPlatforms(data.platforms || []);
        if (data.platforms?.length) setSelectedName(data.platforms[0].platform);
      })
      .finally(() => setLoading(false));
  }, []);

  const current = platforms.find((p) => p.platform === selectedName) || platforms[0];

  const updateCurrent = (patch) => {
    setPlatforms((prev) =>
      prev.map((p) => (p.platform === current.platform ? { ...p, ...patch } : p))
    );
  };

  const toggleChecklistItem = async (itemId) => {
    if (!current) return;
    const updatedChecklist = current.checklist.map((item) =>
      item.id === itemId ? { ...item, done: !item.done } : item
    );
    updateCurrent({ checklist: updatedChecklist });

    try {
      await apiRequest(`/social-privacy/${encodeURIComponent(current.platform)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...current, checklist: updatedChecklist }),
      });
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const savePlatformConfig = async () => {
    if (!current) return;
    setSaving(true);
    try {
      await apiRequest(`/social-privacy/${encodeURIComponent(current.platform)}`, {
        method: 'PUT',
        body: JSON.stringify(current),
      });
      notify(`${current.platform} privacy settings saved.`, 'success');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 glass-card rounded-2xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          Social Media Privacy Analysis
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Audit profile visibility, personal info exposure, and platform-specific privacy checklists.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-4 border-[#00B8FF]/35 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#00B8FF] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <span className="font-semibold">Demonstration &amp; User-Provided Configuration:</span>{' '}
          This module never connects to or reads private social media accounts. Track your actual
          privacy configuration manually using the controls and checklists below.
        </p>
      </div>

      {/* Platform Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {platforms.map((p) => {
          const doneCount = p.checklist.filter((c) => c.done).length;
          return (
            <button
              key={p.platform}
              onClick={() => setSelectedName(p.platform)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all flex items-center gap-2 ${
                current?.platform === p.platform
                  ? 'bg-gradient-to-r from-[#00E5A8]/20 to-[#00B8FF]/15 border-[#00E5A8] text-[#009970] dark:text-[#00E5A8]'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:border-[#00B8FF]/45'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span>{p.platform}</span>
              <span className="text-[11px] font-mono opacity-75">
                ({doneCount}/{p.checklist.length})
              </span>
            </button>
          );
        })}
      </div>

      {current && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Platform Configuration */}
          <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                {current.platform}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${riskBadge(
                  current.visibility
                )}`}
              >
                {current.visibility}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Profile Handle / URL (Optional)
              </label>
              <input
                type="text"
                value={current.handle}
                onChange={(e) => updateCurrent({ handle: e.target.value })}
                placeholder={`Your ${current.platform} handle`}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Public Profile Visibility
              </label>
              <select
                value={current.visibility}
                onChange={(e) => updateCurrent({ visibility: e.target.value })}
                className="w-full rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              >
                <option value="Public">Public</option>
                <option value="Friends of Friends">Friends of Friends</option>
                <option value="Private">Private</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Location-Sharing Risk
              </label>
              <select
                value={current.locationRisk}
                onChange={(e) => updateCurrent({ locationRisk: e.target.value })}
                className="w-full rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Personal Info (Bio / Email / City) Visible
              </span>
              <input
                type="checkbox"
                checked={current.personalInfoExposed}
                onChange={(e) => updateCurrent({ personalInfoExposed: e.target.checked })}
                className="rounded text-[#FF4D6D] focus:ring-[#FF4D6D]"
              />
            </label>

            <button
              onClick={savePlatformConfig}
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm flex items-center justify-center gap-2 shadow-glow"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Platform Settings'}</span>
            </button>
          </div>

          {/* Visibility Summary + Checklist */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#00B8FF]" /> Profile Visibility
                </p>
                <p className="font-display font-bold text-lg mt-1 text-slate-900 dark:text-white">
                  {current.visibility}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8B5CF6]" /> Personal Info
                </p>
                <p
                  className={`font-display font-bold text-lg mt-1 ${
                    current.personalInfoExposed ? 'text-[#FFB020]' : 'text-[#00E5A8]'
                  }`}
                >
                  {current.personalInfoExposed ? 'Exposed' : 'Minimized'}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF4D6D]" /> Location Risk
                </p>
                <p className="font-display font-bold text-lg mt-1 text-slate-900 dark:text-white">
                  {current.locationRisk}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-4">
                {current.platform} Privacy Settings Checklist
              </h3>
              <div className="space-y-2.5">
                {current.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleChecklistItem(item.id)}
                    className={`w-full text-left flex items-center gap-3 p-3.5 rounded-xl border transition-colors ${
                      item.done
                        ? 'bg-[#00E5A8]/10 border-[#00E5A8]/35 text-slate-900 dark:text-white'
                        : 'bg-slate-100/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#00B8FF]/45'
                    }`}
                  >
                    {item.done ? (
                      <CheckSquare className="w-5 h-5 text-[#00E5A8] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <span className={`text-sm ${item.done ? 'line-through opacity-75' : ''}`}>
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
