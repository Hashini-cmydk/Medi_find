export default function MedicineFilter({
  category,
  availability,
  onCategoryChange,
  onAvailabilityChange,
  disabled = false,
}) {
  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-400";

  return (
    <>
      <label className="block text-sm font-semibold text-slate-700">
        Medicine category
        <input
          className={inputClass}
          disabled={disabled}
          maxLength={100}
          onChange={(event) => onCategoryChange(event.target.value)}
          placeholder="e.g. Pain relief"
          type="text"
          value={category}
        />
      </label>
      <label className="block text-sm font-semibold text-slate-700">
        Availability
        <select
          className={inputClass}
          onChange={(event) => onAvailabilityChange(event.target.value)}
          value={availability}
        >
          <option value="all">All medicines</option>
          <option value="available">Available nearby</option>
          <option value="unavailable">Out of stock nearby</option>
        </select>
      </label>
    </>
  );
}
