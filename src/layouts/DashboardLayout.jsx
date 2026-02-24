import {
  BookOpenText,
  ClipboardCheck,
  Grid2X2,
  GraduationCap,
  UserCircle2
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/app/dashboard", label: "Dashboard", icon: Grid2X2 },
  { to: "/app/practice", label: "Practice", icon: GraduationCap },
  { to: "/app/assessments", label: "Assessments", icon: ClipboardCheck },
  { to: "/app/resources", label: "Resources", icon: BookOpenText },
  { to: "/app/profile", label: "Profile", icon: UserCircle2 }
];

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <div className="grid min-h-screen md:grid-cols-[260px_1fr]">
        <aside className="border-r border-indigo-100 bg-white px-6 py-8">
          <h2 className="mb-8 text-xl font-bold text-primary">Placement Prep</h2>
          <nav className="space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-slate-600 hover:bg-indigo-50 hover:text-primary"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="flex items-center justify-between border-b border-indigo-100 bg-white px-8 py-5">
            <h1 className="text-2xl font-semibold text-slate-900">Placement Prep</h1>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-primary">
              U
            </div>
          </header>
          <main className="flex-1 p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
