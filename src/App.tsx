import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { BrainCircuit, History as HistoryIcon, LayoutDashboard } from "lucide-react";
import { Dashboard } from "./pages/Dashboard";
import { History } from "./pages/History";

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold transition-all lg:justify-start lg:px-4 ${
        isActive
          ? "bg-blue-600 text-white shadow-lg shadow-blue-950/20"
          : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:text-zinc-600"
      }`
    }
  >
    <Icon size={20} className="shrink-0" />
    <span className="truncate">{label}</span>
  </NavLink>
);

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0] lg:flex">
        <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-white/10 bg-white p-6 text-zinc-900 lg:flex">
          <div className="flex items-center gap-3 px-2">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <BrainCircuit size={24} />
            </div>
            <strong className="text-xl tracking-tight">Neurovia</strong>
          </div>

          <nav className="flex flex-col gap-2">
            <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
            <NavItem to="/history" icon={HistoryIcon} label="Geçmiş" />
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-24 lg:pb-0">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0a0a0c]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-md gap-2">
            <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
            <NavItem to="/history" icon={HistoryIcon} label="Geçmiş" />
          </div>
        </nav>
      </div>
    </BrowserRouter>
  );
}
