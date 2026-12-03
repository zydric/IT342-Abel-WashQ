import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser, googleLogin } from './api/auth';
import Button from '../../shared/components/ui/Button';
import { EyeIcon, EyeOffIcon } from '../../shared/components/ui/Icons';

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const handleGoogleCredential = useCallback(
    async (response) => {
      setGoogleLoading(true);
      setErrorMsg('');
      try {
        const { data } = await googleLogin(response.credential);
        const user = data.data.user;
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('user', JSON.stringify(user));
        if (user.role === 'STAFF' || user.role === 'ADMIN') {
          navigate('/staff/dashboard');
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        const apiError = err.response?.data?.error;
        setErrorMsg(apiError?.message || 'Google sign-in failed. Please try again.');
      } finally {
        setGoogleLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (!googleClientId) return;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const target = document.getElementById('googleSignInButton');
      if (window.google && target) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredential,
          use_fedcm: false,
        });
        window.google.accounts.id.renderButton(target, {
          theme: 'outline',
          size: 'large',
          width: Math.min(344, target.offsetWidth || 344),
          shape: 'pill',
          text: 'signin_with',
          logo_alignment: 'left',
        });
      }
    };
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, [googleClientId, handleGoogleCredential]);

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Enter your email address.';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Enter your password.';
    return errs;
  };

  const handleBlur = (field) => {
    const errs = validate();
    setFieldErrors((prev) => ({ ...prev, [field]: errs[field] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const { data } = await loginUser(email, password);
      const user = data.data.user;
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'STAFF' || user.role === 'ADMIN') {
        navigate('/staff/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const apiError = err.response?.data?.error;
      const detail = apiError?.message || 'Incorrect email or password.';
      setErrorMsg(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <main className="w-full max-w-[408px] relative z-10">
        {/* 60x60 Liquid Glass Sudsy Hero Emblem (no extra border box) */}
        <header className="text-center mb-8">
          <img
            src="/brand/sudsy-icon-128.webp"
            alt="Sudsy"
            width="60"
            height="60"
            style={{ boxShadow: '0 10px 24px -8px rgba(22, 119, 242, 0.28)' }}
            className="w-[60px] h-[60px] mx-auto mb-5 rounded-[16px]"
          />
          <h1 className="text-[28px] font-semibold text-fg-primary tracking-[-0.03em] leading-tight">
            Sign in to Sudsy
          </h1>
          <p className="text-[15px] text-fg-secondary mt-1.5">
            Reserve slots and follow your laundry live.
          </p>
        </header>

        {/* Luminous Studio White Auth Card */}
        <section className="studio-card-hero p-7 sm:p-8">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-[14px] bg-[#FFF4ED] text-[#B84309] text-[13px] font-medium"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-medium text-fg-secondary mb-1.5"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur('email')}
                disabled={loading || googleLoading}
                aria-invalid={Boolean(fieldErrors.email)}
                className="apple-input"
              />
              {fieldErrors.email && (
                <p className="text-[12px] font-medium text-[#B84309] mt-1.5">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-medium text-fg-secondary mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur('password')}
                  disabled={loading || googleLoading}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="apple-input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-fg-muted hover:text-fg-primary hover:bg-black/[0.045] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[12px] font-medium text-[#B84309] mt-1.5">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              disabled={googleLoading}
              className="w-full mt-2"
            >
              Sign in
            </Button>
          </form>

          {googleClientId && (
            <>
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-black/[0.07]" />
                <span className="text-[12px] text-fg-muted">or</span>
                <div className="flex-1 h-px bg-black/[0.07]" />
              </div>

              <div className="w-full flex justify-center min-h-[42px]">
                <div id="googleSignInButton" className="w-full flex justify-center" />
              </div>
            </>
          )}
        </section>

        <p className="text-center text-[13px] text-fg-muted mt-6">
          New to Sudsy?{' '}
          <Link to="/register" className="text-accent font-medium hover:text-accent-hover hover:underline">
            Create an account
          </Link>
        </p>
      </main>
    </div>
  );
}
