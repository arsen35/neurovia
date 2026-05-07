import { BrowserRouter, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { BrainCircuit, History as HistoryIcon, LayoutDashboard, Settings, Sparkles, Mic, User } from "lucide-react";
import { Dashboard } from "./pages/Dashboard";
import { History } from "./pages/History";
import { LandingPage } from "./pages/LandingPage";
import { SettingsPage } from "./pages/SettingsPage";
import { VideoGenerator } from "./pages/VideoGenerator";
import { AuthPage } from "./pages/AuthPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold transition-all lg:justify-start lg:px-4 ${
          isActive
            ? "bg-blue-600 text-white shadow-lg shadow-blue-950/20"
            : isDark
              ? "text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        }`
      }
    >
      <Icon size={20} className="shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  );
};

function AppLayout() {
  const { resolvedTheme } = useTheme();
  const { isDemo } = useAuth();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0] lg:flex dark:bg-[#0a0a0c] light:bg-gray-100 light:text-gray-900">
      <aside className={`hidden w-64 shrink-0 flex-col gap-8 border-r p-6 lg:flex ${
        isDark 
          ? 'border-white/10 bg-[#0a0a0c] text-zinc-200' 
          : 'border-gray-200 bg-white text-gray-900'
      }`}>
        <div className="flex items-center gap-3 px-2">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <BrainCircuit size={24} />
          </div>
          <strong className="text-xl tracking-tight">Neurovia</strong>
        </div>
        {isDemo && (
          <div className="mx-2 rounded-full bg-amber-500/15 px-3 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-amber-400">
            Demo Mode
          </div>
        )}

        <nav className="flex flex-col gap-2">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/video-generator" icon={Mic} label="Video Generator" />
          <NavItem to="/history" icon={HistoryIcon} label="History" />
          <NavItem to="/profile" icon={User} label="Profile" />
          <NavItem to="/settings" icon={Settings} label="Settings" />
        </nav>

        <div className="mt-auto">
          <NavLink
            to="/"
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
              isDark
                ? 'border-white/10 text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                : 'border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Sparkles size={16} />
            <span>Upgrade to Pro</span>
          </NavLink>
        </div>
      </aside>

      <main className="min-w-0 flex-1 pb-24 lg:pb-0">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0a0a0c]/95 px-4 py-3 backdrop-blur-xl lg:hidden dark:bg-[#0a0a0c]/95 light:bg-white/95">
        <div className="mx-auto flex max-w-md items-center gap-2">
          {isDemo && (
            <div className="shrink-0 rounded-full bg-amber-500/15 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-amber-400">
              DEMO
            </div>
          )}
          <div className="flex gap-2">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Studio" />
          <NavItem to="/video-generator" icon={Mic} label="Video" />
          <NavItem to="/history" icon={HistoryIcon} label="History" />
          <NavItem to="/profile" icon={User} label="Profile" />
          <NavItem to="/settings" icon={Settings} label="Settings" />
        </div>
          </div>
        </nav>
    </div>
  );
}

function AppWithTheme() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/video-generator" element={<VideoGenerator />} />
                <Route path="/history" element={<History />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export const App = AppWithTheme;
