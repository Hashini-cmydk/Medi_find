import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import PharmacyCard from "../../components/PharmacyCard.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { getFeaturedPharmacies } from "../../services/pharmacyService.js";

const popularMedicines = [
  { name: "Paracetamol", category: "Pain relief", initials: "P" },
  { name: "Amoxicillin", category: "Antibiotic", initials: "Rx" },
  { name: "Cetirizine", category: "Allergy relief", initials: "C" },
  { name: "Vitamin D3", category: "Supplements", initials: "D3" },
];

const benefits = [
  {
    number: "01",
    icon: "shield",
    title: "Verified pharmacies",
    description: "Pharmacy applications are reviewed before their listings go live.",
  },
  {
    number: "02",
    icon: "box",
    title: "Live stock updates",
    description: "See availability shared by pharmacy partners before you travel.",
  },
  {
    number: "03",
    icon: "location",
    title: "Find the closest",
    description: "Use your location or enter an area to find nearby options.",
  },
  {
    number: "04",
    icon: "check",
    title: "Compare with confidence",
    description: "Review stock and listed prices before contacting a pharmacy.",
  },
];

function HeroIllustration() {
  return (
    <div
      aria-label="MediFind medicine availability illustration"
      className="relative mx-auto flex min-h-[370px] w-full max-w-[540px] items-center justify-center sm:min-h-[450px]"
      role="img"
    >
      <div className="absolute inset-4 rounded-full border border-brand-100 sm:inset-8" />
      <div className="absolute inset-12 rounded-full border border-brand-100/80 sm:inset-16" />
      <div className="absolute right-[11%] top-[12%] flex h-10 w-24 rotate-[-28deg] overflow-hidden rounded-full bg-white shadow-lg">
        <span className="w-1/2 bg-brand-500" />
        <span className="w-1/2 bg-white" />
      </div>

      <div className="relative flex h-[280px] w-[240px] rotate-[7deg] flex-col items-center rounded-[2.4rem] border border-white bg-white/90 p-5 shadow-[0_35px_80px_rgba(27,89,132,0.17)] backdrop-blur sm:h-[330px] sm:w-[280px]">
        <div className="absolute -top-5 h-12 w-36 rounded-t-2xl bg-brand-700 shadow-inner" />
        <div className="absolute -top-4 h-10 w-36 rounded-t-2xl bg-gradient-to-r from-brand-500 via-sky-400 to-brand-700" />
        <span className="mt-16 flex size-16 items-center justify-center rounded-[1.4rem] bg-brand-500 text-white shadow-lg shadow-brand-500/25">
          <Icon name="cross" size={35} />
        </span>
        <strong className="mt-5 text-2xl font-bold tracking-tight text-brand-500">
          MediFind
        </strong>
        <span className="mt-2 text-[0.62rem] font-bold tracking-[0.32em] text-slate-400">
          HEALTH, CLOSER
        </span>
        <div className="mt-auto flex w-full items-center justify-center gap-2 rounded-full bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">
          <Icon name="shield" size={15} />
          Trusted pharmacy network
        </div>
      </div>

      <div className="hero-card-float absolute right-0 top-[15%] flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl">
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Icon name="box" size={21} />
        </span>
        <span>
          <strong className="block text-sm text-ink">Available nearby</strong>
          <span className="mt-1 block text-xs text-slate-500">
            Live pharmacy inventory
          </span>
        </span>
      </div>

      <div className="hero-card-float hero-card-float-delayed absolute left-0 top-[40%] flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon name="shield" size={21} />
        </span>
        <span>
          <strong className="block text-sm text-ink">Verified listings</strong>
          <span className="mt-1 block text-xs text-slate-500">
            Reviewed pharmacy partners
          </span>
        </span>
      </div>
    </div>
  );
}

function FeaturedPharmacies() {
  const [pharmacies, setPharmacies] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function loadPharmacies(signal) {
    setIsLoading(true);
    setError("");

    try {
      const results = await getFeaturedPharmacies({
        location: "Pune",
        signal,
      });
      setPharmacies(results);
    } catch (requestError) {
      if (!signal?.aborted) setError(getApiErrorMessage(requestError));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadPharmacies(controller.signal);
    return () => controller.abort();
  }, []);

  return (
    <section className="bg-white py-20 sm:py-24" id="near-you">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
              Near you
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Featured pharmacies
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-500">
              Explore verified pharmacy partners and check their latest listed availability.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-500"
            to="/search?medicine=Paracetamol&location=Pune"
          >
            Search availability
            <Icon name="arrow" size={17} />
          </Link>
        </div>

        {isLoading ? (
          <div aria-label="Loading featured pharmacies" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" role="status">
            {[0, 1, 2].map((item) => (
              <div className="h-56 animate-pulse rounded-2xl bg-slate-100" key={item} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="font-semibold text-amber-900">Pharmacies could not be loaded</p>
            <p className="mt-2 text-sm leading-6 text-amber-800">{error}</p>
            <button
              className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-amber-900 shadow-sm"
              onClick={() => loadPharmacies()}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : pharmacies.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pharmacies.map((pharmacy) => (
              <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="font-semibold text-ink">No verified pharmacies found yet</p>
            <p className="mt-2 text-sm text-slate-500">
              Try searching another location or check back later.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  const navigate = useNavigate();

  function searchPopularMedicine(name) {
    const params = new URLSearchParams({ medicine: name, location: "Pune" });
    navigate(`/search?${params.toString()}`);
  }

  return (
    <main>
      <section
        className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#f2f9ff]"
        id="discover"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-16">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-brand-100 bg-brand-50 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-700 sm:text-sm">
              <span className="size-2 rounded-full bg-emerald-500" />
              Live inventory from verified pharmacies
            </div>
            <h1 className="max-w-2xl text-[2.9rem] font-semibold leading-[1.04] tracking-[-0.055em] text-ink sm:text-6xl lg:text-[4.35rem]">
              Find medicines
              <br />
              <span className="text-brand-500">near you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-500 sm:text-lg sm:leading-8">
              Search trusted local pharmacies, compare availability and prices,
              and get the care you need—without the extra trips.
            </p>
            <div className="mt-8 max-w-[720px]">
              <SearchBar />
            </div>
          </div>
          <HeroIllustration />
        </div>
      </section>

      <section aria-label="MediFind at a glance" className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-100 px-5 sm:px-8 md:grid-cols-4 md:divide-y-0">
          {[
            ["Verified", "Pharmacy partners"],
            ["Live stock", "Availability updates"],
            ["Nearby", "Location-based search"],
            ["Clear", "Listed medicine prices"],
          ].map(([value, label]) => (
            <div className="px-3 py-7 text-center sm:px-6 sm:py-9" key={label}>
              <strong className="block text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {value}
              </strong>
              <span className="mt-2 block text-xs font-medium text-slate-500 sm:text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-24" id="popular">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
                Quick search
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Popular medicines
              </h2>
              <p className="mt-3 text-base leading-7 text-slate-500">
                Frequently searched essentials, one click away.
              </p>
            </div>
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-500"
              to="/search?medicine=Paracetamol&location=Pune"
            >
              Browse medicines
              <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {popularMedicines.map((medicine) => (
              <button
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5"
                key={medicine.name}
                onClick={() => searchPopularMedicine(medicine.name)}
                type="button"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-sm font-bold text-brand-700 transition group-hover:bg-brand-500 group-hover:text-white">
                  {medicine.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-base font-semibold text-ink">
                    {medicine.name}
                  </strong>
                  <span className="mt-1 block text-sm text-slate-500">
                    {medicine.category}
                  </span>
                </span>
                <Icon className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-500" name="arrow" size={18} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <FeaturedPharmacies />

      <section className="bg-surface py-20 sm:py-24" id="how">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <div className="max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
              Why MediFind
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              Healthcare access, made remarkably simple.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-500">
              We connect pharmacy inventory with the people who need it, so no
              one has to search from store to store.
            </p>
            <Link
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              to="/#discover"
            >
              Find a medicine
              <Icon name="arrow" size={17} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-6"
                key={benefit.number}
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon name={benefit.icon} size={21} />
                  </span>
                  <span className="text-sm font-bold tracking-widest text-brand-500/50">
                    {benefit.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-[2rem] bg-gradient-to-r from-[#0f6ca7] to-[#238fda] px-7 py-9 text-white sm:px-10 sm:py-11 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-100">
              For pharmacy owners
            </p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Put your pharmacy on the map.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-50 sm:text-base">
              Reach nearby customers and help keep medicine availability
              transparent across your community.
            </p>
            <Link
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-blue-100"
              to="/pharmacy/login"
            >
              Open pharmacy portal
              <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/20 bg-white/10 px-5 py-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white/15">
              <Icon name="box" size={22} />
            </span>
            <span>
              <strong className="block text-sm">Live inventory</strong>
              <span className="mt-1 block text-xs text-blue-100">
                Shared by pharmacy partners
              </span>
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

