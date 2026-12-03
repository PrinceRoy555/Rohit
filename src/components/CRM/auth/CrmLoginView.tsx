import React, { useState } from 'react';
import {
  signInAdmin,
  verifyAdminRole,
  signOutAdmin,
  sendAdminPasswordReset,
  syncAdminFirestoreProfile
} from '../../../services/firebase/auth';
import { isFirebaseConfigured } from '../../../lib/firebase';
import { loginAdmin } from '../../../services/adminApi';
import { ArrowLeft, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AnimatedMonkeyAvatar, MonkeyState } from './AnimatedMonkeyAvatar';
import { RohitworkApprovedIcon } from '../branding/RohitworkSignatureLogo';
import loginSecurityImg from '../template-ui/assets/login-security.svg';

interface CrmLoginViewProps {
  onSuccess: (email: string, role: 'super_admin' | 'admin' | 'editor') => void;
  onBackToWebsite: () => void;
}

/**
 * Ported directly from TailwindAdmin React views/authentication/auth1/Login.tsx (MIT License):
 * Exact split-screen layout (approx. 2/3 left pastel illustration + 1/3 right centered form)
 * adapted for private Rohitwork CRM Firebase Admin Auth.
 */
export const CrmLoginView: React.FC<CrmLoginViewProps> = ({
  onSuccess,
  onBackToWebsite
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [diagnosticCode, setDiagnosticCode] = useState<string | null>(null);

  const cleanEmail = email.trim().toLowerCase();

  const isLocalhost = Boolean(
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const devStateParam = isLocalhost ? (urlParams?.get('monkey') as MonkeyState | null) : null;

  const monkeyState: MonkeyState = devStateParam || (() => {
    if (focusedField === 'password') {
      return showPassword ? 'password-visible' : 'password-hidden';
    }
    if (focusedField === 'email') {
      return 'email-focus';
    }
    return 'idle';
  })();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both your admin email and password.');
      setDiagnosticCode(null);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setResetMessage(null);
    setDiagnosticCode(null);

    try {
      const res = await signInAdmin(cleanEmail, password);
      if (res.success && res.user) {
        const roleRes = await verifyAdminRole(res.user);
        if (roleRes.authorized) {
          await syncAdminFirestoreProfile(res.user);
          onSuccess(roleRes.email || res.user.email || cleanEmail, roleRes.role);
          return;
        } else {
          await signOutAdmin();
          setErrorMessage(roleRes.error || 'Access denied: You are authenticated, but not authorized for CRM Administrator access.');
          return;
        }
      }

      if (res.errorCode) {
        setDiagnosticCode(res.errorCode);
      }

      if (isFirebaseConfigured()) {
        setErrorMessage(
          res.error || 'Authentication failed: Invalid administrator credentials.'
        );
        return;
      }

      const apiRes = await loginAdmin(cleanEmail, password);
      if (apiRes.success && apiRes.adminEmail) {
        onSuccess(apiRes.adminEmail, 'admin');
        return;
      }

      setErrorMessage(
        res.error || apiRes.error || 'Invalid administrator credentials. Access denied.'
      );
    } catch (err: any) {
      const code = err.code || 'auth/unknown-error';
      setDiagnosticCode(code);
      setErrorMessage(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!cleanEmail) {
      setErrorMessage('Please enter your administrator email first to receive a password reset link.');
      return;
    }

    setIsResetting(true);
    setErrorMessage(null);
    setResetMessage(null);

    try {
      const result = await sendAdminPasswordReset(cleanEmail);
      setResetMessage(result.message || 'If an administrator account exists for this email, password reset instructions have been dispatched.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to request password reset. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="rw-crm-login grid grid-cols-12 min-h-screen w-full bg-white dark:bg-dark text-foreground relative overflow-x-hidden select-none">
      {/* Top-Left Logo + Website Link (Fixed over Split Screen on Desktop) */}
      <div className="col-span-12 lg:fixed lg:top-0 lg:left-0 lg:right-0 z-20 p-5 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <RohitworkApprovedIcon size={32} />
          <span className="text-xl tracking-[-0.02em] text-foreground leading-none">
            <strong className="font-bold">Rohitwork</strong>
            <span className="font-normal ml-1 text-muted-foreground">CRM</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToWebsite}
          className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer py-1.5 px-3 rounded-md bg-white/90 dark:bg-dark/90 border border-border shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Website</span>
        </button>
      </div>

      {/* Left Section (~2/3 Width): Pastel Illustration Backdrop */}
      <div className="xl:col-span-8 lg:col-span-7 col-span-12 bg-lightprimary dark:bg-lightprimary hidden lg:flex items-center justify-center relative overflow-hidden p-10">
        <img
          src={loginSecurityImg}
          alt="Rohitwork CRM Security Illustration"
          className="w-full max-w-[460px] h-auto object-contain"
        />
      </div>

      {/* Right Section (~1/3 Width): Clean Vertically Centered Auth Form */}
      <div className="xl:col-span-4 lg:col-span-5 col-span-12 flex items-center justify-center px-6 py-10 sm:px-12 bg-white dark:bg-dark">
        <div className="max-w-[420px] w-full mx-auto">
          {/* Interactive Companion Avatar */}
          <div className="mb-3 flex justify-start">
            <AnimatedMonkeyAvatar state={monkeyState} size={72} />
          </div>

          <h3 className="text-2xl font-bold text-foreground tracking-tight">
            Welcome to Rohitwork CRM
          </h3>
          <p className="text-muted-foreground text-sm font-medium mt-1">
            Manage your business from one workspace.
          </p>

          {errorMessage && (
            <div className="mt-5 p-3 rounded-lg bg-lighterror border border-error/25 text-error text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-error" />
              <div className="flex-1 space-y-1 min-w-0">
                <div className="break-words">{errorMessage}</div>
                {diagnosticCode && (
                  <div
                    id="crm-auth-diagnostic-code"
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-card border border-error/30 text-[10.5px] font-mono text-error"
                  >
                    Code: <strong>{diagnosticCode}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {resetMessage && (
            <div className="mt-5 p-3 rounded-lg bg-lightsuccess border border-success/30 text-successemphasis dark:text-success text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 break-words">{resetMessage}</div>
            </div>
          )}

          <form onSubmit={handlePasswordLogin} className="mt-6">
            <div className="mb-4">
              <label
                htmlFor="admin-email"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="admin@rohitwork.in"
                required
                autoComplete="email"
                className="h-10 w-full border border-border rounded-lg px-3 py-2 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary transition-colors"
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="admin-password"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="h-10 w-full border border-border rounded-lg pl-3 pr-10 py-2 text-sm bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowPassword((prev) => !prev);
                    if (focusedField !== 'password') setFocusedField('password');
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-primary cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between my-5 gap-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-[18px] h-[18px] rounded-[4px] border border-border accent-primary"
                />
                <span>Remember this Device</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={isLoading || isResetting}
                className="text-primary text-sm font-medium hover:underline cursor-pointer disabled:opacity-50"
              >
                {isResetting ? 'Sending...' : 'Forgot Password ?'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="bg-primary text-white hover:bg-primaryemphasis h-10 px-4 py-2 w-full rounded-md text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {isLocalhost && (
            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">Local Dev Preview</span>
              <button
                type="button"
                onClick={() => onSuccess('workall724038@gmail.com', 'super_admin')}
                className="px-3 py-1.5 bg-lightprimary text-primary hover:bg-primary hover:text-white rounded-md font-medium transition-colors cursor-pointer"
              >
                Enter Preview
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
