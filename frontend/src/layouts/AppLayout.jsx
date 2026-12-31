import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Receipt,
  Table2,
  History,
  LogOut,
  Building2,
} from "lucide-react";
import { getUser, logout } from "../services/auth";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/sales", label: "Sales", icon: ShoppingCart },
  { to: "/expenses", label: "Expenses", icon: Receipt },
{ to: "/units", label: "Units", icon: Building2 },
  { to: "/workspace", label: "Workspace", icon: Table2 },
  { to: "/activity", label: "Activity", icon: History },
];

const TITLES = {
  "/dashboard": "Dashboard",
  "/inventory": "Inventory",
  "/sales": "Sales",
  "/expenses": "Expenses",
  "/workspace": "Data Workspace",
  "/activity": "Activity Log",
};

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const title = TITLES[location.pathname] || "BizFlow";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          Biz<span>Flow</span>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                "sidebar-link" + (isActive ? " active" : "")
              }
              aria-label={label}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <h1>{title}</h1>
          <div className="topbar-user">
            <span>{user?.username || "User"}</span>
            <button
              className="btn btn-sm"
              onClick={handleLogout}
              aria-label="Logout"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}