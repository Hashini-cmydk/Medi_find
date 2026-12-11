import { Link } from "react-router-dom";
import Icon from "../components/common/Icon.jsx";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <Icon name="search" size={25} />
      </span>
      <h1 className="mt-5 text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for does not exist.
      </p>
      <Link
        className="mt-6 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        to="/"
      >
        Return to MediFind
      </Link>
    </main>
  );
}

