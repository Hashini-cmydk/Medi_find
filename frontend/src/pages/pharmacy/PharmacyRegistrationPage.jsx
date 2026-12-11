import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { registerPharmacy } from "../../services/pharmacyService.js";

const steps = ["Account", "Pharmacy", "Inventory", "Review"];

const initialForm = {
  ownerName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  pharmacyName: "",
  licenseNumber: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Sri Lanka",
  latitude: "",
  longitude: "",
  termsAccepted: false,
};

function StepProgress({ currentStep }) {
  return (
    <ol
      aria-label="Registration progress"
      className="mb-9 grid grid-cols-4"
    >
      {steps.map((label, index) => {
        const step = index + 1;
        const complete = step < currentStep;
        const active = step === currentStep;
        return (
          <li
            aria-current={active ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
            key={label}
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-5 h-px w-full ${
                  complete ? "bg-brand-500" : "bg-slate-200"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-10 items-center justify-center rounded-full border-2 text-sm font-bold ${
                complete || active
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              {complete ? <Icon name="check" size={18} /> : step}
            </span>
            <span
              className={`text-xs font-semibold ${
                active ? "text-brand-700" : "text-slate-500"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function RegistrationComplete({ pharmacyName }) {
  return (
    <section
      aria-labelledby="registration-complete-title"
      className="rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10"
      role="status"
    >
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Icon name="check" size={28} />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
        Application submitted
      </p>
      <h1
        className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        id="registration-complete-title"
      >
        Thanks for registering, {pharmacyName}.
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
        Your pharmacy account is ready. An administrator must approve your
        application before your inventory appears to customers.
      </p>
      <Link
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        to="/pharmacy/login"
      >
        Continue to pharmacy sign in
        <Icon name="arrow" size={17} />
      </Link>
    </section>
  );
}

export default function PharmacyRegistrationPage() {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPharmacy, setSubmittedPharmacy] = useState("");

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-500";

  function updateField(event) {
    const { name, type, value, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
    setLocationError("");
  }

  function handleContinue(event) {
    event.preventDefault();
    setError("");

    if (step === 1 && form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setStep((current) => Math.min(current + 1, steps.length));
  }

  function useCurrentLocation() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Location access is not available in this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({
          ...current,
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
        }));
        setIsLocating(false);
      },
      (geolocationError) => {
        const messages = {
          1: "Allow location access in your browser, or enter coordinates manually.",
          2: "Your location could not be determined. Try entering coordinates manually.",
          3: "Location lookup took too long. Try again or enter coordinates manually.",
        };
        setLocationError(
          messages[geolocationError.code] || "Location could not be determined.",
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 },
    );
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      setStep(1);
      return;
    }
    if (!form.termsAccepted) {
      setError("Accept the verification policy to submit your application.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerPharmacy({
        ownerName: form.ownerName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        pharmacyName: form.pharmacyName,
        licenseNumber: form.licenseNumber,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        location: {
          lat: Number(form.latitude),
          lng: Number(form.longitude),
        },
        termsAccepted: true,
      });
      setSubmittedPharmacy(result.pharmacy.name);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[76px] max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link aria-label="MediFind home" className="inline-flex items-center gap-3" to="/">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Icon name="cross" size={23} />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink">
              Medi<span className="text-brand-500">Find</span>
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-50 hover:text-brand-700"
              to="/"
            >
              Back to website
            </Link>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden text-slate-500 sm:inline">Already registered?</span>
            <Link
              className="rounded-lg px-3 py-2 font-semibold text-brand-700 transition hover:bg-brand-50"
              to="/pharmacy/login"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-w-0 max-w-7xl gap-6 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10">
        <aside className="relative flex min-h-64 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d5f99] via-[#147bb9] to-[#35a5df] p-6 text-white sm:p-9 lg:sticky lg:top-8 lg:min-h-[620px]">
          <div
            aria-hidden="true"
            className="absolute -right-32 -top-32 size-96 rounded-full border border-white/10"
          />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-100">
              Pharmacy partners
            </p>
            <h1 className="mt-4 max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Grow your pharmacy with MediFind.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-blue-50 sm:text-base sm:leading-7">
              Join a trusted network that connects your medicine inventory with
              nearby customers.
            </p>
          </div>
          <div className="relative mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              "Verified presence",
              "Reach more customers",
              "Simple inventory updates",
            ].map((feature) => (
              <div
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium"
                key={feature}
              >
                <Icon className="shrink-0 text-blue-100" name="check" size={17} />
                {feature}
              </div>
            ))}
          </div>
        </aside>

        <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
          {submittedPharmacy ? (
            <RegistrationComplete pharmacyName={submittedPharmacy} />
          ) : (
            <>
              <StepProgress currentStep={step} />
              <form
                className="min-w-0"
                onSubmit={step === 4 ? submitRegistration : handleContinue}
              >
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
                  Step {step} of 4
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {[
                    "Create your partner account",
                    "Tell us about your pharmacy",
                    "How will you manage inventory?",
                    "Review and submit",
                  ][step - 1]}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {[
                    "Use a work email that you check regularly.",
                    "These details help us verify your business and location.",
                    "Your MediFind dashboard supports manual inventory management.",
                    "Your pharmacy will be reviewed by our verification team.",
                  ][step - 1]}
                </p>

                {step === 1 && (
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Full name
                      <input
                        autoComplete="name"
                        className={inputClass}
                        maxLength={100}
                        minLength={2}
                        name="ownerName"
                        onChange={updateField}
                        placeholder="Owner or manager name"
                        required
                        value={form.ownerName}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Work email
                      <input
                        autoComplete="email"
                        className={inputClass}
                        maxLength={254}
                        name="email"
                        onChange={updateField}
                        placeholder="name@pharmacy.com"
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
                        placeholder="+91 00000 00000"
                        required
                        type="tel"
                        value={form.phone}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Create password
                      <input
                        autoComplete="new-password"
                        className={inputClass}
                        maxLength={72}
                        minLength={8}
                        name="password"
                        onChange={updateField}
                        placeholder="Minimum 8 characters"
                        required
                        type="password"
                        value={form.password}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                      Confirm password
                      <input
                        autoComplete="new-password"
                        className={inputClass}
                        maxLength={72}
                        minLength={8}
                        name="confirmPassword"
                        onChange={updateField}
                        placeholder="Enter your password again"
                        required
                        type="password"
                        value={form.confirmPassword}
                      />
                    </label>
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Pharmacy name
                      <input
                        autoComplete="organization"
                        className={inputClass}
                        maxLength={160}
                        minLength={2}
                        name="pharmacyName"
                        onChange={updateField}
                        placeholder="Legal business name"
                        required
                        value={form.pharmacyName}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      License number
                      <input
                        className={inputClass}
                        maxLength={80}
                        minLength={3}
                        name="licenseNumber"
                        onChange={updateField}
                        placeholder="Drug license number"
                        required
                        value={form.licenseNumber}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                      Complete address
                      <input
                        autoComplete="street-address"
                        className={inputClass}
                        maxLength={160}
                        minLength={3}
                        name="street"
                        onChange={updateField}
                        placeholder="Street, area, building"
                        required
                        value={form.street}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      City
                      <input
                        autoComplete="address-level2"
                        className={inputClass}
                        maxLength={100}
                        minLength={2}
                        name="city"
                        onChange={updateField}
                        required
                        value={form.city}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      State
                      <input
                        autoComplete="address-level1"
                        className={inputClass}
                        maxLength={100}
                        minLength={2}
                        name="state"
                        onChange={updateField}
                        required
                        value={form.state}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Postal code
                      <input
                        autoComplete="postal-code"
                        className={inputClass}
                        maxLength={20}
                        minLength={3}
                        name="postalCode"
                        onChange={updateField}
                        required
                        value={form.postalCode}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Country
                      <input
                        autoComplete="country-name"
                        className={inputClass}
                        maxLength={80}
                        minLength={2}
                        name="country"
                        onChange={updateField}
                        required
                        value={form.country}
                      />
                    </label>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2 sm:p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="text-sm font-semibold text-ink">
                            Pharmacy location
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            Enter coordinates or use GPS to set the map location.
                          </p>
                        </div>
                        <button
                          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-wait disabled:opacity-60"
                          disabled={isLocating}
                          onClick={useCurrentLocation}
                          type="button"
                        >
                          <Icon name="location" size={17} />
                          {isLocating ? "Finding location..." : "Use current location"}
                        </button>
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-semibold text-slate-700">
                          Latitude
                          <input
                            className={inputClass}
                            max="90"
                            min="-90"
                            name="latitude"
                            onChange={updateField}
                            placeholder="e.g. 18.5204"
                            required
                            step="any"
                            type="number"
                            value={form.latitude}
                          />
                        </label>
                        <label className="block text-sm font-semibold text-slate-700">
                          Longitude
                          <input
                            className={inputClass}
                            max="180"
                            min="-180"
                            name="longitude"
                            onChange={updateField}
                            placeholder="e.g. 73.8567"
                            required
                            step="any"
                            type="number"
                            value={form.longitude}
                          />
                        </label>
                      </div>
                      {locationError && (
                        <p className="mt-3 text-sm text-amber-800" role="status">
                          {locationError}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="mt-7 rounded-2xl border-2 border-brand-500 bg-brand-50/60 p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700">
                        <Icon name="box" size={22} />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-ink">Manual inventory</h3>
                          <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-brand-700">
                            Selected
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          Add and update medicines from your MediFind pharmacy dashboard.
                        </p>
                        <p className="mt-3 text-xs font-medium text-slate-500">
                          Best for pharmacies managing stock directly.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="mt-7">
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      <div className="flex items-start gap-3 p-4 sm:p-5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                          <Icon name="users" size={19} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-ink">{form.ownerName}</h3>
                          <p className="mt-1 break-all text-sm text-slate-500">
                            {form.email} · {form.phone}
                          </p>
                        </div>
                        <button
                          className="text-sm font-semibold text-brand-700 hover:text-brand-500"
                          onClick={() => setStep(1)}
                          type="button"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-start gap-3 border-t border-slate-200 p-4 sm:p-5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                          <Icon name="cross" size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-ink">{form.pharmacyName}</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            License {form.licenseNumber} · {form.city}, {form.state}
                          </p>
                          <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                            {form.street}, {form.postalCode}, {form.country}
                          </p>
                          <p className="mt-2 text-xs font-medium text-brand-700">
                            Coordinates: {form.latitude}, {form.longitude}
                          </p>
                        </div>
                        <button
                          className="text-sm font-semibold text-brand-700 hover:text-brand-500"
                          onClick={() => setStep(2)}
                          type="button"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-start gap-3 border-t border-slate-200 p-4 sm:p-5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                          <Icon name="box" size={19} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-ink">Manual inventory</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Manage medicines in the dashboard.
                          </p>
                        </div>
                        <button
                          className="text-sm font-semibold text-brand-700 hover:text-brand-500"
                          onClick={() => setStep(3)}
                          type="button"
                        >
                          Edit
                        </button>
                      </div>
                    </div>

                    <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600">
                      <input
                        checked={form.termsAccepted}
                        className="mt-1 size-4 shrink-0 accent-brand-500"
                        name="termsAccepted"
                        onChange={updateField}
                        required
                        type="checkbox"
                      />
                      <span>
                        I agree to the Terms of Service and pharmacy verification
                        policy.
                      </span>
                    </label>
                  </div>
                )}

                {error && (
                  <p
                    className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
                  <button
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    disabled={step === 1 || isSubmitting}
                    onClick={() => {
                      setError("");
                      setStep((current) => Math.max(current - 1, 1));
                    }}
                    type="button"
                  >
                    Back
                  </button>
                  {step < 4 ? (
                    <button
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                      type="submit"
                    >
                      Continue
                      <Icon name="arrow" size={17} />
                    </button>
                  ) : (
                    <button
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!form.termsAccepted || isSubmitting}
                      type="submit"
                    >
                      {isSubmitting ? "Submitting registration..." : "Submit registration"}
                      {!isSubmitting && <Icon name="arrow" size={17} />}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
