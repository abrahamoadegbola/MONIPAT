import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import BUSINESS from "../../data/business";

const links = [
  { to: "/admin", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/admin/bookings", label: "Bookings", icon: "event_available" },
  { to: "/admin/orders", label: "Orders & Payments", icon: "receipt_long" },
  { to: "/admin/inventory", label: "Inventory", icon: "inventory_2" },
  { to: "/admin/treatments", label: "Treatments", icon: "spa" },
  { to: "/admin/offers", label: "Special Offers", icon: "sell" },
  { to: "/admin/staff", label: "Staff", icon: "group", superAdminOnly: true },
];

const itemClass = "flex items-center gap-3 px-3 py-3 rounded-lg font-body-md text-body-md transition-colors";
const navItemClass = ({ isActive }) =>
  `${itemClass} ${isActive ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low"}`;

// The sidebar's contents, shared by the desktop sidebar and the mobile drawer.
function NavContents({ visibleLinks, logout, user, onNavigate }) {
  return (
    <>
      <nav className="flex-grow px-3 py-6 space-y-1 overflow-y-auto">
        {visibleLinks.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={navItemClass} onClick={onNavigate}>
            <span className="material-symbols-outlined text-[20px]">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-5 border-t border-outline-variant/30 space-y-1">
        {user?.email && <p className="px-3 pb-2 text-xs text-on-surface-variant truncate">{user.email}</p>}
        <a href="/" className={`${itemClass} text-on-surface-variant hover:bg-surface-container-low`}>
          <span className="material-symbols-outlined text-[20px]">open_in_new</span>
          View Site
        </a>
        <NavLink
          to="/admin/accept-invite?change=1"
          onClick={onNavigate}
          className={`${itemClass} text-on-surface-variant hover:bg-surface-container-low`}
        >
          <span className="material-symbols-outlined text-[20px]">key</span>
          Change Password
        </NavLink>
        <button onClick={logout} className={`w-full ${itemClass} text-error hover:bg-error-container`}>
          <span className="material-symbols-outlined text-[20px]">logout</span>
          Sign Out
        </button>
      </div>
    </>
  );
}

export default function AdminLayout() {
  const { isAuthenticated, isStaff, isSuperAdmin, loading, logout, user } = useAdminAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock the page behind the open drawer.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="font-body-md text-body-md text-on-surface-variant">Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (!isStaff) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-gutter">
        <div className="w-full max-w-sm bg-surface border border-outline-variant/30 rounded-xl p-8 text-center space-y-4">
          <span className="material-symbols-outlined text-[40px] text-outline">lock</span>
          <h1 className="font-display-lg text-headline-sm text-primary">No admin access</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {user?.email} isn't on the clinic's staff list. Ask the clinic's super admin to invite you from Admin → Staff.
          </p>
          <button
            onClick={logout}
            className="w-full bg-primary text-on-primary py-3 rounded font-label-caps text-label-caps uppercase tracking-widest hover:bg-primary-container transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const visibleLinks = links.filter((l) => !l.superAdminOnly || isSuperAdmin);
  const current = visibleLinks.find((l) => (l.end ? location.pathname === l.to : location.pathname.startsWith(l.to)));

  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Desktop sidebar */}
      <aside className="w-64 flex-shrink-0 bg-surface border-r border-outline-variant/30 hidden md:flex flex-col sticky top-0 h-screen">
        <div className="px-6 py-6 border-b border-outline-variant/30">
          <span className="font-display-lg text-headline-sm text-primary">{BUSINESS.shortName}</span>
          <p className="font-label-caps text-label-caps text-outline uppercase tracking-widest mt-1">Admin</p>
        </div>
        <NavContents visibleLinks={visibleLinks} logout={logout} user={user} />
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-outline-variant/30 px-4 h-14 flex items-center gap-3">
        <button
          onClick={() => setMenuOpen(true)}
          className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-primary hover:bg-surface-container-low"
          aria-label="Open menu"
          aria-expanded={menuOpen}
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="min-w-0">
          <p className="font-label-caps text-[10px] text-outline uppercase tracking-widest leading-none">{BUSINESS.shortName} Admin</p>
          <p className="font-body-md text-body-md text-primary font-medium truncate leading-tight mt-0.5">
            {current?.label || "Admin"}
          </p>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`md:hidden fixed inset-0 z-50 ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setMenuOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[82%] max-w-xs bg-surface shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="px-5 h-14 flex items-center justify-between border-b border-outline-variant/30">
            <span className="font-display-lg text-headline-sm text-primary">{BUSINESS.shortName}</span>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-outline hover:bg-surface-container-low"
              aria-label="Close menu"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <NavContents visibleLinks={visibleLinks} logout={logout} user={user} onNavigate={() => setMenuOpen(false)} />
        </aside>
      </div>

      <div className="flex-grow min-w-0">
        <main className="px-4 sm:px-6 py-6 md:py-10 max-w-6xl mx-auto pb-[max(2rem,env(safe-area-inset-bottom))]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
