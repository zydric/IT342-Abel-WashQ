import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from './api/auth';
import Button from '../../shared/components/ui/Button';
import { EyeIcon, EyeOffIcon } from '../../shared/components/ui/Icons';

const INITIAL = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  address: '',
  contactNumber: '',
};

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'Required.';
    if (!form.lastName.trim()) errs.lastName = 'Required.';
    if (!form.email.trim()) errs.email = 'Enter your email.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email.';
    if (!form.password) errs.password = 'Create a password.';
    else if (form.password.length < 8) errs.password = 'At least 8 characters.';
    if (!form.confirmPassword) errs.confirmPassword = 'Confirm your password.';
    else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    if (!form.address.trim()) errs.address = 'Enter your address.';
    if (!form.contactNumber.trim()) errs.contactNumber = 'Enter a contact number.';
    return errs;
  };

  const handleBlur = (field) => {
    const errs = validate();
    setFieldErrors((prev) => ({ ...prev, [field]: errs[field] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      await registerUser({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        address: form.address,
        contactNumber: form.contactNumber,
      });
      setSuccessMsg('Account created. Redirecting to sign in…');
      setTimeout(() => navigate('/login'), 1400);
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Registration failed. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <main className="w-full max-w-[500px] relative z-10">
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
            Create your Sudsy account
          </h1>
          <p className="text-[15px] text-fg-secondary mt-1.5">
            One profile for instant slot booking and live cycle updates.
          </p>
        </header>

        <section className="studio-card-hero p-7 sm:p-8">
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-[14px] bg-[#FFF4ED] text-[#B84309] text-[13px] font-medium"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 px-4 py-3 rounded-[14px] bg-[#EFF6FF] text-[#0E63D4] text-[13px] font-medium"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-first" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  First name
                </label>
                <input
                  id="reg-first"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Paolo"
                  value={form.firstName}
                  onChange={set('firstName')}
                  onBlur={() => handleBlur('firstName')}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.firstName)}
                  className="apple-input"
                />
                {fieldErrors.firstName && (
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.firstName}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-last" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Last name
                </label>
                <input
                  id="reg-last"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Reyes"
                  value={form.lastName}
                  onChange={set('lastName')}
                  onBlur={() => handleBlur('lastName')}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.lastName)}
                  className="apple-input"
                />
                {fieldErrors.lastName && (
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={set('email')}
                onBlur={() => handleBlur('email')}
                disabled={loading}
                aria-invalid={Boolean(fieldErrors.email)}
                className="apple-input"
              />
              {fieldErrors.email && (
                <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={set('password')}
                    onBlur={() => handleBlur('password')}
                    disabled={loading}
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="apple-input pr-10"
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
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={set('confirmPassword')}
                    onBlur={() => handleBlur('confirmPassword')}
                    disabled={loading}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    className="apple-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-fg-muted hover:text-fg-primary hover:bg-black/[0.045] transition-colors"
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-contact" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Contact number
                </label>
                <input
                  id="reg-contact"
                  type="tel"
                  autoComplete="tel"
                  placeholder="0917 441 8820"
                  value={form.contactNumber}
                  onChange={set('contactNumber')}
                  onBlur={() => handleBlur('contactNumber')}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.contactNumber)}
                  className="apple-input tabular"
                />
                {fieldErrors.contactNumber && (
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.contactNumber}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-address" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Address
                </label>
                <input
                  id="reg-address"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Barangay, City"
                  value={form.address}
                  onChange={set('address')}
                  onBlur={() => handleBlur('address')}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.address)}
                  className="apple-input"
                />
                {fieldErrors.address && (
                  <p className="text-[12px] font-medium text-[#B84309] mt-1">{fieldErrors.address}</p>
                )}
              </div>
            </div>

            <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
              Create account
            </Button>
          </form>
        </section>

        <p className="text-center text-[13px] text-fg-muted mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent font-medium hover:text-accent-hover hover:underline">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
