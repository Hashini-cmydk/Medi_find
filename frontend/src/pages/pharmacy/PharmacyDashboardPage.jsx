import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { usePharmacyDashboard } from "../../layouts/PharmacyLayout.jsx";

function formatAddress(address) {
  return [address?.street, address?.city, address?.state, address?.postalCode]
    .filter(Boolean)
    .join(", ");
}

export default function PharmacyDashboardPage() {
  const { dashboard } = usePharmacyDashboard();
  const { pharmacy, summary } = dashboard;

  const statistics = [
    {
      label: "Listed medicines",
      value: summary.totalMedicines,
      icon: "pill",
      tone: "bg-brand-50 text-brand-700",
      description: "Products in your inventory",
    },
    {
      label: "Available medicines",
      value: summary.availableMedicines,
      icon: "check",
      tone: "bg-emerald-50 text-emerald-700",
      description: "Currently available to customers",
    },
    {
      label: "Units in stock",
      value: summary.availableStockCount,
      icon: "box",
      tone: "bg-violet-50 text-violet-700",
      description: "Units with available stock",
    },
  ];

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
            Pharmacy workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here’s an overview of {pharmacy.name}.
          </p>
        </div>
        <Link
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          to="/pharmacy/medicines/add"
        >
          <Icon name="plus" size={18} />
          Add medicine
        </Link>
      </div>

      <section aria-label="Inventory summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((statistic) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
            key={statistic.label}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">{statistic.label}</p>
                <strong className="mt-3 block text-3xl font-semibold tracking-tight text-ink">
                  {statistic.value.toLocaleString("en-IN")}
                </strong>
              </div>
              <span className={`flex size-11 items-center justify-center rounded-xl ${statistic.tone}`}>
                <Icon name={statistic.icon} size={21} />
              </span>
            </div>
            <p className="mt-4 text-xs text-slate-400">{statistic.description}</p>
          </article>
        ))}
      </section>

      <section className="mt-7 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
                Pharmacy profile
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">{pharmacy.name}</h2>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                pharmacy.approvalStatus === "approved"
                  ? "bg-emerald-50 text-emerald-700"
                  : pharmacy.approvalStatus === "rejected"
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-800"
              }`}
            >
              {pharmacy.approvalStatus}
            </span>
          </div>
          <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Owner
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-700">
                {pharmacy.owner?.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                License number
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-700">
                {pharmacy.licenseNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Contact number
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-700">
                {pharmacy.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Address
              </dt>
              <dd className="mt-1.5 text-sm leading-6 text-slate-700">
                {formatAddress(pharmacy.address)}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
            Quick actions
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink">Manage inventory</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Keep medicine details, prices, and stock quantities current.
          </p>
          <div className="mt-6 space-y-3">
            <Link
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/50"
              to="/pharmacy/medicines/add"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon name="plus" size={19} />
                </span>
                <span>
                  <strong className="block text-sm text-ink">Add a medicine</strong>
                  <span className="mt-1 block text-xs text-slate-500">List a new product</span>
                </span>
              </span>
              <Icon className="text-slate-400" name="arrow" size={17} />
            </Link>
            <Link
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/50"
              to="/pharmacy/medicines"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon name="box" size={19} />
                </span>
                <span>
                  <strong className="block text-sm text-ink">View medicines</strong>
                  <span className="mt-1 block text-xs text-slate-500">Update stock and prices</span>
                </span>
              </span>
              <Icon className="text-slate-400" name="arrow" size={17} />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
