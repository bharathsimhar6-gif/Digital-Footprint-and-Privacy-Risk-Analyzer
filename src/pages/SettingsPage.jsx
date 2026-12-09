import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Save, Shield, Sun, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';

export default function SettingsPage() {
  const { user, updateProfile, deleteAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'Security Analyst');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(Boolean(user?.twoFactorEnabled));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, role, twoFactorEnabled });
      notify('Profile & security settings updated.', 'success');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handlePurgeScans = async () => {
    try {
      await apiRequest('/scans', { method: 'DELETE' });
      notify('All stored scan records purged securely.', 'info');
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Permanently delete your account and all stored privacy data?')) {
      return;
    }
    try {
      await deleteAccount();
      notify('Account and personal data permanently deleted.', 'info');
      navigate('/');
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          Settings &amp; User Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Manage your profile, appearance, data minimization, and account deletion controls.
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="md:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-5 h-5 text-[#00E5A8]" />
            <span>Profile Details</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Email (Read-Only)
            </label>
            <input
              type="email"
              readOnly
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-200/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Role / Title
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
            />
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Two-Factor Authentication Enabled on Primary Accounts
            </span>
            <input
              type="checkbox"
              checked={twoFactorEnabled}
              onChange={(e) => setTwoFactorEnabled(e.target.checked)}
              className="rounded text-[#00E5A8] focus:ring-[#00E5A8]"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm shadow-glow"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </form>

        <div className="md:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#00B8FF]" />
              <span>Interface Theme</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between Dark SOC mode and high-contrast Light mode.
            </p>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-2 text-sm font-semibold hover:border-[#00E5A8]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#FFB020]" /> Switch to Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#00B8FF]" /> Switch to Dark SOC Mode
                </>
              )}
            </button>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-3 border-[#FF4D6D]/30">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-[#FF4D6D]" />
              <span>Data Minimization &amp; Deletion</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Delete your simulated scan history or permanently erase your account from the SQLite
              database.
            </p>
            <button
              type="button"
              onClick={handlePurgeScans}
              className="w-full py-2 px-4 rounded-xl border border-[#FFB020]/50 text-[#B45309] dark:text-[#FFB020] text-xs font-semibold hover:bg-[#FFB020]/10"
            >
              Purge All Scan History
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="w-full py-2 px-4 rounded-xl bg-[#FF4D6D]/15 border border-[#FF4D6D]/45 text-[#E11D48] dark:text-[#FF4D6D] text-xs font-semibold hover:bg-[#FF4D6D]/25"
            >
              Permanently Delete Account &amp; Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
