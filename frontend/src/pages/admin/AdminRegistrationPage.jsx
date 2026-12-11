import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { createAdminAccount } from "../../services/adminService.js";
import { getApiErrorMessage } from "../../services/apiClient.js";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function AdminRegistrationPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [createdAdmin, setCreatedAdmin] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50";
  const returnPath = user?.role === "admin" ? "/admin/dashboard" : "/admin/login";
  const returnLabel =
    user?.role === "admin" ? "Back to dashboard" : "Back to admin login";

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setCreatedAdmin(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setCreatedAdmin(null);

    if (form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await createAdminAccount({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      setCreatedAdmin(user);
      setForm(initialForm);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        to={returnPath}
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        {returnLabel}
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <Icon name="shield" size={23} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
              Administrator access
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Register admin
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Set up the first administrator account. After setup, an
              administrator must sign in to create additional accounts.
            </p>
          </div>
        </div>

        {createdAdmin && (
          <div
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900"
            role="status"
          >
            <p className="font-semibold">
              Admin account created for {createdAdmin.name}.
            </p>
            <p className="mt-1 leading-6">
              {createdAdmin.email} can now sign in through the existing admin
              login page.
            </p>
          </div>
        )}

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              Full name
              <input
                autoComplete="name"
                className={inputClass}
                maxLength={100}
                minLength={2}
                name="name"
                onChange={updateField}
                required
                value={form.name}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input
                autoComplete="email"
                className={inputClass}
                maxLength={254}
                name="email"
                onChange={updateField}
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Phone number
              <input
                autoComplete="tel"
                className={inputClass}
                maxLength={25}
                minLength={7}
                name="phone"
                onChange={updateField}
                placeholder="Optional"
                type="tel"
                value={form.phone}
              />
            </label>
            <div className="hidden sm:block" />
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input
                autoComplete="new-password"
                className={inputClass}
                maxLength={72}
                minLength={12}
                name="password"
                onChange={updateField}
                required
                type="password"
                value={form.password}
              />
              <span className="mt-1.5 block text-xs font-normal text-slate-500">
                Use at least 12 characters.
              </span>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Confirm password
              <input
                autoComplete="new-password"
                className={inputClass}
                maxLength={72}
                minLength={12}
                name="confirmPassword"
                onChange={updateField}
                required
                type="password"
                value={form.confirmPassword}
              />
            </label>
          </div>

          {error && (
            <p
              className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              to={returnPath}
            >
              Cancel
            </Link>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Creating account..." : "Create admin account"}
              {!isSubmitting && <Icon name="arrow" size={17} />}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
