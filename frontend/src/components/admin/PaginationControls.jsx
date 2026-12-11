import Icon from "../common/Icon.jsx";

export default function PaginationControls({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-between gap-3">
      <button
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        type="button"
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        Previous
      </button>
      <span className="text-sm text-slate-500">
        Page <strong className="text-ink">{page}</strong> of{" "}
        <strong className="text-ink">{totalPages}</strong>
      </span>
      <button
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-brand-200 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        type="button"
      >
        Next
        <Icon name="arrow" size={16} />
      </button>
    </nav>
  );
}
