import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { useAdminDashboard } from "../../layouts/AdminLayout.jsx";

export default function AdminDashboardPage() {
  const { dashboard } = useAdminDashboard();
  const statistics = dashboard.systemStatistics;
  const primaryStats = [
    {
      label: "Total users",
      value: dashboard.totalUsers,
      icon: "users",
      tone: "bg-brand-50 text-brand-700",
      link: "/admin/users",
    },
    {
      label: "Total pharmacies",
      value: dashboard.totalPharmacies,
      icon: "cross",
      tone: "bg-violet-50 text-violet-700",
      link: "/admin/pharmacies",
    },
    {
      label: "Pending approvals",
      value: dashboard.pendingPharmacyApprovals,
      icon: "clock",
      tone: "bg-amber-50 text-amber-800",
      link: "/admin/pharmacies?status=pending",
    },
    {
      label: "Total medicines",
      value: dashboard.totalMedicines,
      icon: "pill",
      tone: "bg-emerald-50 text-emerald-700",
    },
  ];

  const systemStats = [
    ["Active users", statistics.activeUsers],
    ["Disabled users", statistics.disabledUsers],
    ["Customers", statistics.customerCount],
    ["Pharmacy owners", statistics.pharmacyOwnerCount],
    ["Approved pharmacies", statistics.approvedPharmacies],
    ["Rejected pharmacies", statistics.rejectedPharmacies],
    ["Active medicines", statistics.activeMedicines],
    ["Available stock listings", statistics.availableStockListings],
    ["Available stock units", statistics.availableStockUnits],
  ];

  return (
    <div>
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
          Admin dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Monitor MediFind activity and review pharmacy registrations.
        </p>
      </div>

      <section aria-label="Platform overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryStats.map((stat) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={stat.label}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <strong className="mt-3 block text-3xl font-semibold tracking-tight text-ink">
                  {stat.value.toLocaleString("en-IN")}
                </strong>
              </div>
              <span className={`flex size-11 items-center justify-center rounded-xl ${stat.tone}`}>
                <Icon name={stat.icon} size={21} />
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-7 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
                System statistics
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">Platform activity</h2>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Icon name="dashboard" size={19} />
            </span>
          </div>
          <dl className="mt-5 grid gap-x-6 sm:grid-cols-2">
            {systemStats.map(([label, value]) => (
              <div
                className="flex items-center justify-between gap-3 border-t border-slate-100 py-3"
                key={label}
              >
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="text-sm font-semibold text-ink">
                  {value.toLocaleString("en-IN")}
                </dd>
              </div>
            ))}
          </dl>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
            Admin actions
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink">Manage the network</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Review pharmacy applications and manage customer or pharmacy-owner accounts.
          </p>
          <div className="mt-6 space-y-3">
            <Link
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/50"
              to="/admin/pharmacies?status=pending"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon name="clock" size={19} />
                </span>
                <span>
                  <strong className="block text-sm text-ink">Review pending pharmacies</strong>
                  <span className="mt-1 block text-xs text-slate-500">
                    {dashboard.pendingPharmacyApprovals} awaiting review
                  </span>
                </span>
              </span>
              <Icon className="text-slate-400" name="arrow" size={17} />
            </Link>
            <Link
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/50"
              to="/admin/users"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon name="users" size={19} />
                </span>
                <span>
                  <strong className="block text-sm text-ink">Manage user accounts</strong>
                  <span className="mt-1 block text-xs text-slate-500">
                    View customers and pharmacy owners
                  </span>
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
