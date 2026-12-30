import { useRef, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { CheckSquare, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  mapFirebaseAuthError,
  validateAuthInputs,
  type AuthFieldErrors,
} from '../lib/authErrors';

interface AuthScreenProps {
  resolvedScheme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function AuthScreen({ resolvedScheme, onToggleTheme }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setErrors({});
    setInfoMessage('');
  };

  const handlePasswordReset = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setInfoMessage('');
      setErrors({ email: 'Enter your email address above to receive a reset link.' });
      emailRef.current?.focus();
      return;
    }
    if (!auth || !isFirebaseConfigured) {
      setErrors({ form: 'Firebase is not configured yet.' });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMessage(`Password reset link sent to ${trimmedEmail}. Check your inbox.`);
    } catch (err) {
      setErrors({ form: mapFirebaseAuthError(err, 'login') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const fieldErrors = validateAuthInputs(email, password, mode);
    if (fieldErrors.email || fieldErrors.password) {
      setErrors(fieldErrors);
      if (fieldErrors.email) {
        emailRef.current?.focus();
      } else if (fieldErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    if (!auth || !isFirebaseConfigured) {
      setErrors({
        form: 'Firebase is not configured yet. Add your Firebase keys to .env.local to sign in.',
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const trimmedEmail = email.trim();
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (err) {
      setErrors({ form: mapFirebaseAuthError(err, mode) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <div className="brand">
          <CheckSquare size={22} aria-hidden="true" />
          <span>Omnitron Tasks</span>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={
            resolvedScheme === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          }
          title={
            resolvedScheme === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          }
        >
          {resolvedScheme === 'dark' ? (
            <Sun size={18} aria-hidden="true" />
          ) : (
            <Moon size={18} aria-hidden="true" />
          )}
        </button>
      </header>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <h1 id="auth-heading" className="auth-title">
            {mode === 'login' ? 'Sign in to your lists' : 'Create your account'}
          </h1>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Your lists and tasks stay synced securely across devices.'
              : 'Start organizing your tasks with private, cloud-synced lists.'}
          </p>

          {!isFirebaseConfigured && (
            <div className="alert-banner alert-warning" role="alert">
              Firebase credentials are not configured. Copy{' '}
              <code>.env.example</code> to <code>.env.local</code> with your
              Firebase project config.
            </div>
          )}

          {errors.form && (
            <div className="alert-banner alert-error" role="alert">
              {errors.form}
            </div>
          )}

          {infoMessage && (
            <div className="alert-banner alert-success" role="status">
              {infoMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                Email address
              </label>
              <input
                ref={emailRef}
                id="auth-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email || errors.form) {
                    setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
                  }
                }}
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
                placeholder="you@example.com"
                className="text-input"
              />
              {errors.email && (
                <p id="auth-email-error" className="field-error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="auth-password" className="field-label">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="link-btn forgot-link"
                    onClick={() => void handlePasswordReset()}
                    disabled={submitting}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="password-wrapper">
                <input
                  ref={passwordRef}
                  id="auth-password"
                  name={mode === 'signup' ? 'new-password' : 'current-password'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'signup' ? 'new-password' : 'current-password'
                  }
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        password: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  aria-invalid={errors.password ? 'true' : 'false'}
                  aria-describedby={
                    errors.password ? 'auth-password-error' : undefined
                  }
                  placeholder={
                    mode === 'signup' ? 'At least 6 characters' : 'Enter your password'
                  }
                  className="text-input password-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="auth-password-error" className="field-error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <p>
                New here?{' '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => switchMode('signup')}
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => switchMode('login')}
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
