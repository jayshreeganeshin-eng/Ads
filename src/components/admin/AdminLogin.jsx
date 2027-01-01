import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert
} from 'lucide-react';
import { sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  auth,
  authPersistenceReady,
  formatAuthError,
  googleProvider,
  googleSwitchAccountProvider,
  resendAdminVerificationEmail
} from '../../firebase';

export function AdminLogin({
  user,
  isAdmin,
  showOpenLink,
  setShowOpenLink,
  onRefreshUser,
  onSignOut,
  onNavigate
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [showConsoleTip, setShowConsoleTip] = useState(false);

  const standaloneHref = (() => {
    try {
      const u = new URL(window.location.href);
      if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
      return u.toString();
    } catch {
      return window.location.href;
    }
  })();

  const isUnverifiedOwner =
    Boolean(user && !isAdmin && user.email && user.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && user.emailVerified === false);

  const handleGoogleSignIn = async (switchAccount = false) => {
    setAuthError('');
    setAuthNotice('');
    setShowConsoleTip(false);

    try {
      const standalone = new URL(window.location.href);
      if (standalone.hostname === '127.0.0.1') {
        standalone.hostname = 'localhost';
        window.location.replace(standalone.toString());
        return;
      }
    } catch {
      // Ignore URL edge case
    }

    setAuthBusy(true);
    try {
      await authPersistenceReady;
      await signInWithPopup(auth, switchAccount ? googleSwitchAccountProvider : googleProvider);
    } catch (err) {
      const code = err?.code || '';
      if (
        code.includes('popup-blocked') ||
        code.includes('popup-closed-by-user') ||
        code.includes('cancelled-popup-request') ||
        code.includes('unauthorized-domain')
      ) {
        setShowOpenLink(true);
      }
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setShowConsoleTip(false);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    setAuthBusy(true);
    try {
      await authPersistenceReady;
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setPassword('');
    } catch (err) {
      if (err?.code === 'auth/operation-not-allowed') {
        setShowConsoleTip(true);
      }
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError('');
    setAuthNotice('');
    setShowConsoleTip(false);
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setAuthError('Enter your email address above first to receive a password reset link.');
      return;
    }
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthNotice(`If an Email/Password account exists for ${cleanEmail}, a reset link has been sent.`);
    } catch (err) {
      if (err?.code === 'auth/operation-not-allowed') {
        setShowConsoleTip(true);
      }
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendVerification = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await resendAdminVerificationEmail();
      setAuthNotice(`Verification link sent to ${user?.email}. Open the email, click the link, then press "I Verified — Refresh Session".`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const refreshed = await onRefreshUser?.();
      if (refreshed?.emailVerified) {
        setAuthNotice('Email verified! Opening Admin Panel…');
      } else {
        setAuthError('Your email is still showing as unverified. Click the link in your inbox and retry.');
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutClick = async () => {
    setAuthError('');
    setAuthNotice('');
    try {
      await onSignOut?.();
    } catch (err) {
      setAuthError(formatAuthError(err));
    }
  };

  return (
    <section className="section auth-section">
      <div className="container auth-container">
        <div className="card auth-card">
          <div className="auth-card-head">
            <div className="auth-icon-badge" aria-hidden="true">
              <Lock size={19} />
            </div>
            <div>
              <div className="section-kicker" style={{ marginBottom: '2px' }}>Hidden Route · Restricted Access</div>
              <h1 className="auth-title">Admin Panel</h1>
            </div>
          </div>

          <p className="auth-subtitle">
            Sign in with <strong>Email &amp; Password</strong> or <strong>Google</strong> using your
            verified owner account to manage live rotating ad stacks, rotation rules, and site controls.
          </p>

          {user && !isAdmin ? (
            <div className="alert alert-error auth-alert" role="alert">
              <ShieldAlert size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ flex: 1 }}>
                <div>
                  Signed in as <strong>{user.email || 'unknown account'}</strong>
                  {user.emailVerified === false ? ' (email not verified)' : ''}, which is not yet
                  authorized for admin writes.
                </div>
                {isUnverifiedOwner ? (
                  <div className="auth-verify-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={authBusy}
                      onClick={handleSendVerification}
                    >
                      <Mail size={13} /> Send Verification Email
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={authBusy}
                      onClick={handleRefreshVerification}
                    >
                      <RefreshCw size={13} /> I Verified — Refresh Session
                    </button>
                  </div>
                ) : (
                  <div style={{ marginTop: '6px', fontSize: '0.82rem' }}>
                    Switch to the verified owner account (<code>{ADMIN_EMAIL}</code>) to unlock controls.
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {authError ? (
            <div className="alert alert-error" role="alert">
              {authError}
              {showConsoleTip ? (
                <div style={{ marginTop: '8px', fontSize: '0.82rem' }}>
                  No default password is stored in code or GitHub for security. To activate
                  Email/Password login, enable the provider in{' '}
                  <a
                    href={`https://console.firebase.google.com/project/${encodeURIComponent(FIREBASE_PROJECT_ID || 'elegant-space-161wv')}/authentication/providers?utm_source=antigravity`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Firebase Console → Authentication → Sign-in method
                  </a>
                  .
                </div>
              ) : null}
            </div>
          ) : null}

          {authNotice ? (
            <div className="alert alert-success auth-alert" role="status">
              <CheckCircle2 size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{authNotice}</span>
            </div>
          ) : null}

          <form onSubmit={handleEmailSignIn} className="auth-form" noValidate>
            <div className="field">
              <label htmlFor="admin-login-email">Email Address</label>
              <div className="input-with-icon">
                <Mail size={15} className="field-icon" aria-hidden="true" />
                <input
                  id="admin-login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="input"
                  placeholder="owner@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={authBusy}
                  required
                />
              </div>
            </div>

            <div className="field">
              <div className="label-row">
                <label htmlFor="admin-login-password">Password</label>
                <button
                  type="button"
                  className="inline-link-btn"
                  onClick={handlePasswordReset}
                  disabled={authBusy}
                >
                  Forgot password?
                </button>
              </div>
              <div className="input-with-icon">
                <KeyRound size={15} className="field-icon" aria-hidden="true" />
                <input
                  id="admin-login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input input-has-trailing"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={authBusy}
                  required
                />
                <button
                  type="button"
                  className="field-trailing-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={authBusy}
            >
              {authBusy ? 'Signing in…' : 'Sign in with Email'}
            </button>
          </form>

          <div className="auth-divider" role="separator">
            <span>or continue with</span>
          </div>

          <button
            type="button"
            className="btn auth-google-btn"
            disabled={authBusy}
            onClick={() => handleGoogleSignIn(Boolean(user && !isAdmin))}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {user && !isAdmin ? 'Switch Google Account' : 'Sign in with Google'}
          </button>

          <p className="auth-persistence-note">
            Session stays saved automatically on this browser across reloads and restarts until you
            click <strong>Sign Out</strong>.
          </p>

          <div className="auth-footer-actions">
            <a
              href="/"
              className="btn btn-sm btn-ghost"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
            >
              ← Back to Public Site
            </a>
            {user ? (
              <button type="button" className="btn btn-sm" onClick={handleSignOutClick}>
                <LogOut size={14} /> Sign Out
              </button>
            ) : null}
          </div>

          {showOpenLink ? (
            <p className="auth-popup-note">
              Popup blocked or inside an embedded preview?{' '}
              <a href={standaloneHref} target="_blank" rel="noopener noreferrer">
                Open in a Browser Tab
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
