import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./common/Icon.jsx";
import LoginDialog from "./common/LoginDialog.jsx";

export default function Navbar() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link aria-label="MediFind home" className="flex items-center gap-3" to="/">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/20">
              <Icon name="pill" size={25} />
            </span>
            <span className="text-[1.4rem] font-bold tracking-tight text-ink">
              Medi<span className="text-brand-500">Find</span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className={`${menuOpen ? "absolute inset-x-0 top-[76px] flex border-b border-slate-100 bg-white px-5 py-5 shadow-lg" : "hidden"} flex-col gap-5 md:static md:flex md:flex-row md:items-center md:gap-10 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            <Link className="text-sm font-medium text-slate-600 transition hover:text-brand-700" onClick={closeMenu} to="/#discover">
              Discover
            </Link>
            <Link className="text-sm font-medium text-slate-600 transition hover:text-brand-700" onClick={closeMenu} to="/#how">
              How it works
            </Link>
            <Link className="text-sm font-medium text-slate-600 transition hover:text-brand-700" onClick={closeMenu} to="/#about">
              About
            </Link>
            {user?.role !== "admin" && (
              <Link
                className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
                onClick={closeMenu}
                to={user?.role === "pharmacy" ? "/pharmacy/dashboard" : "/pharmacy/login"}
              >
                {user?.role === "pharmacy" ? "Pharmacy dashboard" : "Pharmacy portal"}
              </Link>
            )}
            {!user || user.role === "customer" ? (
              <Link
                className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
                onClick={closeMenu}
                to="/pharmacy/register"
              >
                Register pharmacy
              </Link>
            ) : null}
            <Link
              className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
              onClick={closeMenu}
              to={user?.role === "admin" ? "/admin/dashboard" : "/admin/login"}
            >
              {user?.role === "admin" ? "Admin dashboard" : "Admin portal"}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-sm font-medium text-slate-600 sm:inline">
                  Hi, {user.name.split(" ")[0]}
                </span>
                <button
                  className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  onClick={signOut}
                  type="button"
                >
                  Log out
                </button>
              </>
            ) : (
              <button
                className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 md:inline-flex"
                onClick={() => setLoginOpen(true)}
                type="button"
              >
                Log in
              </button>
            )}
            <Link
              className="hidden items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 sm:inline-flex"
              to="/#discover"
            >
              Find a medicine
            </Link>
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setMenuOpen((isOpen) => !isOpen)}
              type="button"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}

