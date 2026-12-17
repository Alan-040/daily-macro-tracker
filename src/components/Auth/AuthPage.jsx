import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Database,
  ShieldCheck,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export default function AuthPage({
  theme = 'dark',
  onToggleTheme,
  onContinueLocal,
  logoTargetRef,
  introComplete = true
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [needsConfirmationEmail, setNeedsConfirmationEmail] = useState('');

  const resetMessages = () => {
    setErrorMsg('');
    setInfoMsg('');
    setNeedsConfirmationEmail('');
  };

  const switchMode = (nextMode) => {
    resetMessages();
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg('Database connection is not configured. You can continue in Local Mode below.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setInfoMsg(`Password reset link sent to ${trimmedEmail}. Please check your inbox.`);
      } catch (err) {
        setErrorMsg(err.message || 'Could not send password reset email.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim() || trimmedEmail.split('@')[0],
            },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;

        if (data?.user && !data?.session) {
          setNeedsConfirmationEmail(trimmedEmail);
          setInfoMsg(
            `Account created! We sent a confirmation link to ${trimmedEmail}. Verify your email to sign in.`
          );
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!supabase || !needsConfirmationEmail) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: needsConfirmationEmail,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      setInfoMsg(`Verification email resent to ${needsConfirmationEmail}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not resend confirmation email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            ref={logoTargetRef}
            className={`w-10 h-10 rounded-xl bg-[#123C32] border border-[#123C32]/25 dark:border-[#F5F7F2]/20 p-1 flex items-center justify-center shadow-panel transition-opacity ${
              introComplete ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src="/macro-pulse-mark.png"
              alt="Macro Pulse Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="font-extrabold tracking-tight text-lg text-[#123C32] dark:text-[#F5F7F2]">
              Macro{' '}
              <span className="inline-block bg-[#123C32] text-[#C6FF4D] px-1.5 py-0.5 rounded-md dark:bg-transparent dark:p-0">
                Pulse
              </span>
            </span>
            <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70 hidden sm:block">
              Daily Macro Tracker &amp; Diet Checklist
            </p>
          </div>
        </div>

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2.5 rounded-xl bg-[#123C32]/[0.06] hover:bg-[#123C32]/15 text-[#123C32] border border-[#123C32]/20 dark:bg-[#F5F7F2]/[0.08] dark:hover:bg-[#F5F7F2]/15 dark:text-[#C6FF4D] dark:border-[#F5F7F2]/20 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Centered Auth Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="rounded-3xl bg-[#F5F7F2] dark:bg-[#F5F7F2]/[0.07] border border-[#123C32]/20 dark:border-[#F5F7F2]/20 shadow-panel p-6 sm:p-8 backdrop-blur-md">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123C32] text-[#C6FF4D] dark:bg-[#C6FF4D]/15 dark:text-[#C6FF4D] border border-[#123C32]/20 dark:border-[#C6FF4D]/35 text-[11px] font-bold uppercase tracking-wider mb-3">
              <Database className="w-3.5 h-3.5" />
              Cloud Synced Nutrition
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#123C32] dark:text-[#F5F7F2]">
              {mode === 'signin' && 'Welcome back'}
              {mode === 'signup' && 'Create your account'}
              {mode === 'forgot' && 'Reset your password'}
            </h1>
            <p className="text-xs sm:text-sm text-[#123C32]/70 dark:text-[#F5F7F2]/75 mt-1.5">
              {mode === 'signin' && 'Sign in to access your daily targets, meal logs, and analytics.'}
              {mode === 'signup' && 'Save your macro targets, custom foods, and history securely.'}
              {mode === 'forgot' && 'Enter your email and we will send a password reset link.'}
            </p>
          </div>

          {/* Mode Tabs (Sign In / Sign Up) */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#123C32]/[0.08] dark:bg-[#123C32]/70 border border-[#123C32]/15 dark:border-[#F5F7F2]/15 mb-6">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                  mode === 'signin'
                    ? 'bg-[#C6FF4D] text-[#123C32] shadow-sm'
                    : 'text-[#123C32]/75 hover:text-[#123C32] dark:text-[#F5F7F2]/75 dark:hover:text-[#F5F7F2]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                  mode === 'signup'
                    ? 'bg-[#C6FF4D] text-[#123C32] shadow-sm'
                    : 'text-[#123C32]/75 hover:text-[#123C32] dark:text-[#F5F7F2]/75 dark:hover:text-[#F5F7F2]'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Error / Info Alerts */}
          {errorMsg && (
            <div className="mb-4 rounded-xl bg-[#123C32]/10 dark:bg-[#123C32]/80 border border-[#123C32]/30 dark:border-[#C6FF4D]/50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#123C32] dark:text-[#F5F7F2]">
              <AlertTriangle className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D] shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 rounded-xl bg-[#C6FF4D]/25 dark:bg-[#C6FF4D]/15 border border-[#123C32]/25 dark:border-[#C6FF4D]/45 px-3.5 py-3 space-y-2 text-xs text-[#123C32] dark:text-[#F5F7F2]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D] shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
              {needsConfirmationEmail && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={loading}
                  className="ml-6 font-bold underline underline-offset-2 text-[#123C32] dark:text-[#C6FF4D] hover:opacity-80 disabled:opacity-50"
                >
                  Resend verification email
                </button>
              )}
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs font-bold text-[#123C32]/85 dark:text-[#F5F7F2]/85 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#123C32]/50 dark:text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alan"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-[#F5F7F2] text-[#123C32] placeholder-[#123C32]/45 border border-[#123C32]/25 focus:outline-none focus:ring-2 focus:ring-[#C6FF4D] text-sm font-medium"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-[#123C32]/85 dark:text-[#F5F7F2]/85 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#123C32]/50 dark:text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-[#F5F7F2] text-[#123C32] placeholder-[#123C32]/45 border border-[#123C32]/25 focus:outline-none focus:ring-2 focus:ring-[#C6FF4D] text-sm font-medium"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-bold text-[#123C32]/85 dark:text-[#F5F7F2]/85"
                  >
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[11px] font-bold text-[#123C32]/75 dark:text-[#C6FF4D] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#123C32]/50 dark:text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-[#F5F7F2] text-[#123C32] placeholder-[#123C32]/45 border border-[#123C32]/25 focus:outline-none focus:ring-2 focus:ring-[#C6FF4D] text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#123C32]/55 hover:text-[#123C32]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-bold text-[#123C32]/85 dark:text-[#F5F7F2]/85 mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#123C32]/50 dark:text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-[#F5F7F2] text-[#123C32] placeholder-[#123C32]/45 border border-[#123C32]/25 focus:outline-none focus:ring-2 focus:ring-[#C6FF4D] text-sm font-medium"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-glow-lime disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'signin' && 'Sign In'}
                    {mode === 'signup' && 'Create Account'}
                    {mode === 'forgot' && 'Send Reset Link'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full py-2 text-xs font-bold text-[#123C32]/75 dark:text-[#F5F7F2]/80 hover:text-[#123C32] dark:hover:text-[#C6FF4D] flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            )}
          </form>

          {/* Divider & Guest Option */}
          <div className="mt-6 pt-5 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-3">
            <button
              type="button"
              onClick={onContinueLocal}
              className="w-full py-2.5 px-4 rounded-xl bg-[#123C32]/[0.06] hover:bg-[#123C32]/12 dark:bg-[#F5F7F2]/10 dark:hover:bg-[#F5F7F2]/15 text-[#123C32] dark:text-[#F5F7F2] border border-[#123C32]/20 dark:border-[#F5F7F2]/20 text-xs font-bold transition"
            >
              Continue without account (Local only)
            </button>
            <p className="text-[11px] text-center text-[#123C32]/65 dark:text-[#F5F7F2]/65 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#123C32] dark:text-[#C6FF4D]" />
              Your nutrition records are private and protected per user.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom spacer */}
      <div className="text-center text-[11px] text-[#123C32]/55 dark:text-[#F5F7F2]/55">
        Macro Pulse &bull; Lean Muscle Nutrition Tracker
      </div>
    </div>
  );
}
