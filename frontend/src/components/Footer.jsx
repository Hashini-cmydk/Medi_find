import { Link } from "react-router-dom";
import Icon from "./common/Icon.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white" id="about">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Link aria-label="MediFind home" className="inline-flex items-center gap-3" to="/">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Icon name="pill" size={22} />
            </span>
            <span className="text-xl font-bold tracking-tight text-ink">
              Medi<span className="text-brand-500">Find</span>
            </span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">
            Making medicine access faster, simpler, and more transparent.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-slate-500">
          <Link className="transition hover:text-brand-700" to="/#how">
            How it works
          </Link>
          <Link className="transition hover:text-brand-700" to="/#discover">
            Search medicines
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-100 px-5 py-4 text-center text-xs text-slate-400 sm:px-8">
        © {new Date().getFullYear()} MediFind Health Technologies.
      </div>
    </footer>
  );
}

