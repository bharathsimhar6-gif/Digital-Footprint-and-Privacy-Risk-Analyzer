import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Lock, Mail, Shield } from 'lucide-react';
import CyberBackground from '../components/CyberBackground';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const { notify } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      if (data.demoResetToken) {
        setDemoCode(data.demoResetToken);
        setToken(data.demoResetToken);
      }
      notify(data.message, 'info');
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, token, newPassword }),
      });
      notify(data.message, 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <CyberBackground variant="hero" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card rounded-3xl p-7 sm:p-8 border-[#8B5CF6]/30"
      >
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5A8] to-[#00B8FF] flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#080D18]" />
            </div>
            <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Account Recovery
            </span>
          </Link>
          <Link
            to="/login"
            className="text-xs text-slate-500 hover:text-[#00E5A8] inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>

        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          {step === 1 ? 'Forgot Your Password?' : 'Enter Recovery Code'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {step === 1
            ? 'Request a simulated local recovery code to reset your credentials.'
            : 'Apply the recovery code and choose a new strong password.'}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-[#FF4D6D]/15 border border-[#FF4D6D]/40 text-xs text-rose-700 dark:text-[#FF4D6D]">
            {error}
          </div>
        )}

        {demoCode && step === 2 && (
          <div className="mt-4 p-3 rounded-xl bg-[#00B8FF]/10 border border-[#00B8FF]/35 text-xs text-slate-700 dark:text-slate-200">
            Simulated Demo Recovery Code:{' '}
            <span className="font-mono font-bold text-[#00B8FF]">{demoCode}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm"
            >
              {loading ? 'Generating Code...' : 'Generate Recovery Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Recovery Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="8-character code"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm font-mono uppercase"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="8+ chars with upper, lower, digit"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:border-[#00E5A8] focus:ring-0 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5A8] to-[#00B8FF] text-[#080D18] font-bold text-sm"
            >
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
