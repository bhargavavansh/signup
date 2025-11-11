import { useEffect, useMemo, useState } from 'react';

const initialFormState = {
  userName: '',
  companyUrl: '',
  companyName: '',
  email: '',
  password: '',
};

const emailRegex =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
// No complexity requirements for password per latest request.

const mockSignupRequest = async (payload) => {
  await new Promise((resolve) => setTimeout(resolve, 850));
  const responseBody = JSON.stringify({
    success: true,
    payload,
    timestamp: new Date().toISOString(),
  });
  const blob = new Blob([responseBody], { type: 'application/json' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const response = await fetch(objectUrl);
    return response;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export default function App() {
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const hasErrors = useMemo(
    () => Object.values(errors).some(Boolean),
    [errors],
  );

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.userName.trim()) {
      nextErrors.userName = 'Let us know who is signing up.';
    }

    if (!form.companyName.trim()) {
      nextErrors.companyName = 'Company name is required.';
    }

    if (!form.companyUrl.trim()) {
      nextErrors.companyUrl = 'Company URL is required.';
    } else if (
      !/^https?:\/\/[\w.-]+(?:\.[\w\.-]+)+(?:[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/.test(
        form.companyUrl,
      )
    ) {
      nextErrors.companyUrl = 'Enter a valid URL (include http or https).';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password cannot be empty.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const foundErrors = validateForm();

    if (Object.keys(foundErrors).length) {
      setErrors(foundErrors);
      return;
    }

    setIsSubmitting(true);
    setToast(null);

    try {
      const response = await mockSignupRequest(form);
      if (!response.ok) {
        throw new Error('We hit a snag finishing setup. Try again shortly.');
      }

      setToast({
        tone: 'success',
        message: '🎉 Your Wyzard account has been created successfully!',
      });
      setForm(initialFormState);
    } catch (error) {
      setToast({
        tone: 'error',
        message:
          error?.message ??
          'Something went wrong. Please try setting up your account again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-12">
        {toast ? (
          <div
            className={`pointer-events-none absolute top-10 z-50 flex w-full max-w-md -translate-x-1/2 justify-center sm:left-1/2`}
          >
            <div
              className={`flex w-full items-center gap-3 rounded-2xl border border-white/10 px-5 py-3 backdrop-blur-lg transition ${toast.tone === 'error' ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-100'} animate-toastIn`}
            >
              <span className="text-xl">
                {toast.tone === 'error' ? '⚠️' : '✨'}
              </span>
              <p className="text-sm font-medium leading-tight">{toast.message}</p>
            </div>
          </div>
        ) : null}
        <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-card ring-1 ring-white/10 backdrop-blur-xl transition-all duration-500 ease-out hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-wyzard-blue/15 via-slate-900/0 to-white/5" />
          <div className="relative grid gap-8 p-8 sm:p-12">
            <header className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5 shadow-inner shadow-white/10">
                <img
                  src="/wyzard-logo.svg"
                  alt="Wyzard"
                  className="h-12 w-12 object-contain"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Set up your Wyzard account
                </h1>
                <p className="text-sm text-slate-300 sm:text-base">
                  We&apos;ll tailor your workspace experience based on your
                  company profile. All fields are required.
                </p>
              </div>
            </header>

            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="userName"
                  label="User Name"
                  placeholder="Alex Morgan"
                  value={form.userName}
                  onChange={updateField}
                  error={errors.userName}
                />
                <Field
                  id="companyName"
                  label="Company Name"
                  placeholder="Wyzard Labs"
                  value={form.companyName}
                  onChange={updateField}
                  error={errors.companyName}
                />
              </div>

              <Field
                id="companyUrl"
                label="Company URL"
                placeholder="https://wyzard.ai"
                value={form.companyUrl}
                onChange={updateField}
                error={errors.companyUrl}
              />

              <Field
                id="email"
                label="User Email"
                placeholder="alex@wyzard.ai"
                type="email"
                value={form.email}
                onChange={updateField}
                error={errors.email}
                autoComplete="email"
              />

              <div className="flex flex-col gap-2">
                <label
                  className="mb-2 block text-sm font-medium text-slate-200"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className={`w-full rounded-2xl border px-4 py-3 pr-16 text-base font-medium text-white placeholder-slate-500 transition focus:outline-none focus:ring-2 ${errors.password ? 'border-red-400/80 bg-red-500/10 focus:border-red-300 focus:ring-red-300/60' : 'border-white/10 bg-white/5 focus:border-wyzard-blue/70 focus:ring-wyzard-blue/60'}`}
                    placeholder="Create a secure password"
                    value={form.password}
                    onChange={(event) => updateField('password', event.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-300 transition hover:text-white focus:outline-none"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-2 text-sm text-red-300">{errors.password}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href="/guide.pdf"
                  download
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-wyzard-blue/60 hover:bg-wyzard-blue/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-wyzard-blue/80"
                >
                  Download Setup Guide
                </a>

                <button
                  type="submit"
                  disabled={isSubmitting || hasErrors}
                  className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-wyzard-blue/80 ${isSubmitting || hasErrors ? 'cursor-not-allowed bg-wyzard-blue/40' : 'bg-gradient-to-r from-wyzard-blue to-indigo-400 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-wyzard-blue/35 active:translate-y-0'} `}
                >
                  <span className="relative flex items-center gap-2">
                    {isSubmitting ? (
                      <>
                        <span className="h-2 w-2 animate-pulseGlow rounded-full bg-white/80" />
                        Setting account…
                      </>
                    ) : (
                      <>
                        <span>Set Account</span>
                        <span className="text-lg transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  placeholder,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-200" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`rounded-2xl border px-4 py-3 text-base font-medium text-white placeholder-slate-500 transition focus:outline-none focus:ring-2 ${error ? 'border-red-400/80 bg-red-500/10 focus:border-red-300 focus:ring-red-300/60' : 'border-white/10 bg-white/5 focus:border-wyzard-blue/70 focus:ring-wyzard-blue/60'}`}
      />
      {error ? (
        <p className="text-sm text-red-300">{error}</p>
      ) : null}
    </div>
  );
}

