import { useState } from 'react';
import {
  BrainCircuit,
  User,
  Bell,
  Palette,
  Globe,
  Shield,
  Key,
  Database,
  Trash2,
  Check,
  AlertTriangle,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Monitor,
  ChevronRight,
} from 'lucide-react';

type Section = 'profile' | 'preferences' | 'api' | 'data' | 'security';

export const SettingsPage = () => {
  const [activeSection, setActiveSection] = useState<Section>('profile');
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState<'dark' | 'light' | 'system'>('dark');
  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);

  const [replicateKey, setReplicateKey] = useState('');
  const [falKey, setFalKey] = useState('');

  const handleSave = (message: string) => {
    setSavedToast(message);
    setTimeout(() => setSavedToast(null), 3000);
  };

  const toggleKeyVisibility = (key: string) => {
    setShowKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sections: { id: Section; icon: typeof User; label: string }[] = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'preferences', icon: Palette, label: 'Preferences' },
    { id: 'api', icon: Key, label: 'API Keys' },
    { id: 'data', icon: Database, label: 'Data & Storage' },
    { id: 'security', icon: Shield, label: 'Security' },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="mb-1 text-xl font-bold">Profile Settings</h2>
              <p className="text-sm text-zinc-400">Manage your personal information and account details.</p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/20 text-blue-400">
                  <User size={28} />
                </div>
                <div>
                  <h3 className="font-semibold">Profile Photo</h3>
                  <p className="text-xs text-zinc-400">PNG, JPG up to 5MB</p>
                </div>
              </div>
              <button className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition-all hover:bg-white/10">
                Change Photo
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-zinc-400">Full Name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-zinc-400">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-zinc-400">Bio</label>
              <textarea
                rows={3}
                placeholder="Tell us about yourself..."
                className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
              />
            </div>

            <button
              onClick={() => handleSave('Profile updated successfully')}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500"
            >
              Save Changes
            </button>
          </div>
        );

      case 'preferences':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="mb-1 text-xl font-bold">Preferences</h2>
              <p className="text-sm text-zinc-400">Customize your Neurovia experience.</p>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Palette size={18} className="text-violet-400" />
                  <h3 className="font-semibold">Appearance</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light' as const, icon: Sun, label: 'Light' },
                    { value: 'dark' as const, icon: Moon, label: 'Dark' },
                    { value: 'system' as const, icon: Monitor, label: 'System' },
                  ].map((theme) => {
                    const Icon = theme.icon;
                    return (
                      <button
                        key={theme.value}
                        onClick={() => setDarkMode(theme.value)}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-all ${
                          darkMode === theme.value
                            ? 'border-blue-500/50 bg-blue-500/10 text-blue-400'
                            : 'border-white/5 bg-white/5 text-zinc-400 hover:bg-white/10'
                        }`}
                      >
                        <Icon size={20} />
                        <span>{theme.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Globe size={18} className="text-emerald-400" />
                  <h3 className="font-semibold">Language</h3>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all focus:border-blue-500/50"
                >
                  <option value="en">English</option>
                  <option value="tr">Türkçe</option>
                  <option value="de">Deutsch</option>
                  <option value="fr">Français</option>
                  <option value="es">Español</option>
                  <option value="ja">日本語</option>
                  <option value="zh">中文</option>
                </select>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Bell size={18} className="text-amber-400" />
                  <h3 className="font-semibold">Notifications</h3>
                </div>
                <div className="space-y-4">
                  <label className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Generation Notifications</p>
                      <p className="text-xs text-zinc-400">Get notified when your images are ready</p>
                    </div>
                    <div
                      onClick={() => setNotifications(!notifications)}
                      className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
                        notifications ? 'bg-blue-600' : 'bg-white/10'
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                          notifications ? 'translate-x-5.5 left-0.5' : 'translate-x-0 left-0'
                        }`}
                      />
                    </div>
                  </label>
                  <label className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Email Updates</p>
                      <p className="text-xs text-zinc-400">Product updates and tips</p>
                    </div>
                    <div
                      onClick={() => setEmailUpdates(!emailUpdates)}
                      className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
                        emailUpdates ? 'bg-blue-600' : 'bg-white/10'
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                          emailUpdates ? 'translate-x-5.5 left-0.5' : 'translate-x-0 left-0'
                        }`}
                      />
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleSave('Preferences saved')}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500"
            >
              Save Preferences
            </button>
          </div>
        );

      case 'api':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="mb-1 text-xl font-bold">API Keys</h2>
              <p className="text-sm text-zinc-400">
                Connect your own AI provider keys for direct access. Keys are stored securely and never shared.
              </p>
            </div>

            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={16} className="mt-0.5 text-blue-400" />
                <div className="text-sm text-zinc-300">
                  <p className="font-medium">Bring Your Own Key (BYOK)</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Neurovia supports Replicate and fal.ai. Add your API keys below to use these providers directly.
                    Your keys are encrypted and stored securely.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Replicate API Key</h3>
                    <p className="text-xs text-zinc-400">Get your key at replicate.com/account/api-tokens</p>
                  </div>
                  <button
                    onClick={() => toggleKeyVisibility('replicate')}
                    className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/5"
                  >
                    {showKeys['replicate'] ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <input
                  type={showKeys['replicate'] ? 'text' : 'password'}
                  value={replicateKey}
                  onChange={(e) => setReplicateKey(e.target.value)}
                  placeholder="r8_..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                />
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">fal.ai API Key</h3>
                    <p className="text-xs text-zinc-400">Get your key at fal.ai/dashboard/keys</p>
                  </div>
                  <button
                    onClick={() => toggleKeyVisibility('fal')}
                    className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/5"
                  >
                    {showKeys['fal'] ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <input
                  type={showKeys['fal'] ? 'text' : 'password'}
                  value={falKey}
                  onChange={(e) => setFalKey(e.target.value)}
                  placeholder="fal-..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleSave('API keys saved')}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500"
              >
                Save Keys
              </button>
              <button className="rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-medium text-zinc-300 transition-all hover:bg-white/10">
                Test Connection
              </button>
            </div>
          </div>
        );

      case 'data':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="mb-1 text-xl font-bold">Data & Storage</h2>
              <p className="text-sm text-zinc-400">Manage your generated images and stored data.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Total Generations', value: '0', sub: 'images created' },
                { label: 'Storage Used', value: '0 MB', sub: 'of 500 MB' },
                { label: 'API Calls (30d)', value: '0', sub: 'this month' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
                  <p className="text-xs text-zinc-400">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                  <p className="mt-1 text-xs text-zinc-500">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <h3 className="mb-2 font-semibold">Export Data</h3>
              <p className="mb-4 text-sm text-zinc-400">
                Download all your generation history and settings in JSON format.
              </p>
              <button className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-300 transition-all hover:bg-white/10">
                Export JSON
              </button>
            </div>

            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
              <div className="flex items-start gap-4">
                <Trash2 size={20} className="mt-0.5 text-red-400" />
                <div className="flex-1">
                  <h3 className="mb-1 font-semibold text-red-400">Danger Zone</h3>
                  <p className="mb-4 text-sm text-zinc-400">
                    Permanently delete all your generated images and data. This action cannot be undone.
                  </p>
                  <button className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-medium text-red-400 transition-all hover:bg-red-500/20">
                    Delete All Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="mb-1 text-xl font-bold">Security</h2>
              <p className="text-sm text-zinc-400">Manage your password and account security settings.</p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <h3 className="mb-4 font-semibold">Change Password</h3>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-400">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-400">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-400">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50"
                  />
                </div>
              </div>
              <button
                onClick={() => handleSave('Password updated')}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500"
              >
                Update Password
              </button>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Two-Factor Authentication</h3>
                  <p className="text-sm text-zinc-400">Add an extra layer of security to your account.</p>
                </div>
                <button className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-400">
                  Enable
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <h3 className="mb-4 font-semibold">Active Sessions</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                    <div>
                      <p className="text-sm font-medium">Current Session</p>
                      <p className="text-xs text-zinc-400">Chrome on macOS — Now</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-green-400">Active</span>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0]">
      {savedToast && (
        <div className="fixed right-4 top-4 z-[70] flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-300 shadow-xl">
          <Check size={14} />
          {savedToast}
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-white/5 bg-black/75 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20">
            <BrainCircuit size={16} className="text-blue-400" />
          </div>
          <h1 className="text-lg font-bold">Settings</h1>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                      activeSection === section.id
                        ? 'bg-blue-600/10 text-blue-400'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`}
                  >
                    <Icon size={16} />
                    {section.label}
                    <ChevronRight size={14} className="ml-auto hidden lg:block" />
                  </button>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 max-w-2xl">{renderSection()}</main>
        </div>
      </div>
    </div>
  );
};
