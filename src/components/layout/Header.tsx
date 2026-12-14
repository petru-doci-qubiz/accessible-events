import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function Header() {
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  const adminButtonRef = useRef<HTMLButtonElement>(null);

  // Close the admin menu on a click anywhere outside it.
  useEffect(() => {
    if (!adminMenuOpen) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (!adminMenuRef.current?.contains(event.target as Node)) {
        setAdminMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [adminMenuOpen]);

  // Close it when keyboard focus leaves the menu (e.g. Tab past the last link).
  const handleAdminBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) {
      setAdminMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 rounded text-brand-600"
        >
          <span aria-hidden="true" className="text-2xl">
            ◆
          </span>
          <span className="text-lg font-semibold">Eventer</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-5 text-sm">
          {isAuthenticated && (
            <>
              <Link
                to="/dashboard"
                className="rounded text-slate-600 hover:text-brand-600"
              >
                Dashboard
              </Link>
              <Link
                to="/events"
                className="rounded text-slate-600 hover:text-brand-600"
              >
                Events
              </Link>
            </>
          )}
          {isAdmin && (
            <div
              ref={adminMenuRef}
              className="relative"
              onBlur={handleAdminBlur}
              onKeyDown={(event) => {
                if (event.key === "Escape" && adminMenuOpen) {
                  setAdminMenuOpen(false);
                  adminButtonRef.current?.focus();
                }
              }}
            >
              <button
                ref={adminButtonRef}
                type="button"
                aria-expanded={adminMenuOpen}
                aria-controls="admin-menu"
                onClick={() => setAdminMenuOpen((current) => !current)}
                className="flex items-center gap-1 rounded text-slate-600 hover:text-brand-600"
              >
                Admin
                <span aria-hidden="true">▾</span>
              </button>
              {adminMenuOpen && (
                <div
                  id="admin-menu"
                  className="absolute right-0 top-full z-20 w-32 pt-2"
                >
                  <ul className="rounded-md border border-slate-200 bg-white py-1 shadow-lg">
                    <li>
                      <Link
                        to="/admin/users"
                        onClick={() => setAdminMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-600 hover:bg-brand-50 hover:text-brand-600 focus-visible:-outline-offset-2"
                      >
                        Users
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/admin/events"
                        onClick={() => setAdminMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-slate-600 hover:bg-brand-50 hover:text-brand-600 focus-visible:-outline-offset-2"
                      >
                        Events
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          )}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-slate-400">{currentUser?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded text-slate-600 hover:text-brand-600"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded bg-brand-500 px-3 py-1.5 text-white hover:bg-brand-600"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
