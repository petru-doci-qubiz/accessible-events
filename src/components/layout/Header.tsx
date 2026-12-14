import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ChevronDownIcon, DiamondIcon } from "@/components/ui/icons";

// Top-level nav links. The current page gets aria-current="page" from NavLink
// and is marked visually by weight + underline, not by colour alone.
const NAV_LINK_BASE = "rounded underline-offset-8 decoration-2";
const NAV_LINK_IDLE = "text-slate-600 hover:text-brand-600";
const NAV_LINK_ACTIVE = "font-semibold text-brand-700 underline";

function navLinkClasses({ isActive }: { isActive: boolean }) {
  return `${NAV_LINK_BASE} ${isActive ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`;
}

const MENU_LINK_BASE =
  "block border-l-4 px-3 py-2 text-sm focus-visible:-outline-offset-2";

function menuLinkClasses({ isActive }: { isActive: boolean }) {
  return `${MENU_LINK_BASE} ${
    isActive
      ? "border-brand-700 bg-brand-50 font-semibold text-brand-700"
      : "border-transparent text-slate-600 hover:bg-brand-50 hover:text-brand-600"
  }`;
}

export function Header() {
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inAdminSection = pathname.startsWith("/admin");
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
      {/* Wraps instead of overflowing on narrow screens / at 400% zoom (WCAG 1.4.10). */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 rounded text-brand-600"
        >
          <DiamondIcon className="h-6 w-6" />
          <span className="text-lg font-semibold">Eventer</span>
        </Link>

        <nav
          aria-label="Main"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
        >
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={navLinkClasses}>
                Dashboard
              </NavLink>
              <NavLink to="/events" className={navLinkClasses}>
                Events
              </NavLink>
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
                className={`flex items-center gap-1 ${NAV_LINK_BASE} ${
                  inAdminSection ? NAV_LINK_ACTIVE : NAV_LINK_IDLE
                }`}
              >
                Admin
                {inAdminSection && (
                  <span className="sr-only">(current section)</span>
                )}
                <ChevronDownIcon />
              </button>
              {adminMenuOpen && (
                <div
                  id="admin-menu"
                  className="absolute right-0 top-full z-20 w-32 pt-2"
                >
                  <ul className="rounded-md border border-slate-200 bg-white py-1 shadow-lg">
                    <li>
                      <NavLink
                        to="/admin/users"
                        onClick={() => setAdminMenuOpen(false)}
                        className={menuLinkClasses}
                      >
                        Users
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/events"
                        onClick={() => setAdminMenuOpen(false)}
                        className={menuLinkClasses}
                      >
                        Events
                      </NavLink>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          )}
          {isAuthenticated ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-slate-600">{currentUser?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded border border-slate-500 bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClasses}>
                Log in
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `rounded bg-brand-600 px-3 py-1.5 text-white hover:bg-brand-700 ${
                    isActive ? "font-semibold ring-2 ring-brand-700 ring-offset-2" : ""
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
