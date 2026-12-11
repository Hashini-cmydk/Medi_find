import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";

export default function AdminLoginPage() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    location.state?.reason === "role"
      ? "Sign in with an administrator account to access this console."
      : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user?.role === "admin") {
    return <Navigate replace to="/admin/dashboard" />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signIn({ email, password }, "admin");
      const intendedPath = location.state?.from?.pathname;
      navigate(
        intendedPath?.startsWith("/admin/") && intendedPath !== "/admin/login"
          ? intendedPath
          : "/admin/dashboard",
        { replace: true },
      );
    } catch (requestError) {
      setError(
        requestError.code === "ROLE_MISMATCH"
          ? "This login is not registered as an administrator."
          : getApiErrorMessage(requestError),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-14">
        <div className="w-full max-w-md">
          <Link className="inline-flex items-center gap-3" to="/">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Icon name="shield" size={23} />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink">
              Medi<span className="text-brand-500">Find</span>
            </span>
          </Link>

          <p className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
            Admin console
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Administrator sign in
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Sign in with your admin account to review pharmacies and manage user access.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input
                autoComplete="email"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-normal text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input
                autoComplete="current-password"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-normal text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Signing in…" : "Sign in to admin console"}
              {!isSubmitting && <Icon name="arrow" size={17} />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            <Link className="font-semibold text-brand-700 hover:text-brand-500" to="/">
              Return to MediFind
            </Link>
          </p>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-[#174a6d] px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute -right-36 -top-32 size-[520px] rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-48 -left-36 size-[520px] rounded-full border border-white/10" />
        <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide">
          <Icon name="shield" size={16} />
          MediFind operations
        </div>
        <div className="relative z-10 max-w-xl">
          <h2 className="text-5xl font-semibold leading-tight tracking-tight">
            Keep the network trusted and up to date.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            Review pharmacy applications and oversee customer and pharmacy-owner accounts.
          </p>
        </div>
        <p className="relative z-10 text-sm text-slate-400">
          Access is restricted to authorized administrators.
        </p>
      </aside>
    </main>
  );
}
