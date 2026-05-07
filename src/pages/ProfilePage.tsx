import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Camera,
  LogOut,
  CreditCard,
  Zap,
  Image as ImageIcon,
  Settings,
  Loader,
  Check,
  X,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getCredits, type CreditInfo } from '../lib/credits';
import { supabase } from '../lib/supabase';

export const ProfilePage = () => {
  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth();
  const { resolvedTheme } = useTheme();
  const navigate = useNavigate();
  const isDark = resolvedTheme === 'dark';

  const [credits, setCredits] = useState<CreditInfo | null>(null);
  const [creditsLoading, setCreditsLoading] = useState(true);
  const [generationCount, setGenerationCount] = useState(0);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      loadCredits();
      loadGenerationCount();
      loadProfile();
    }
  }, [user]);

  const loadCredits = async () => {
    setCreditsLoading(true);
    const data = await getCredits(user?.id);
    setCredits(data);
    setCreditsLoading(false);
  };

  const loadGenerationCount = async () => {
    const { count } = await supabase
      .from('generations')
      .select('*', { count: 'exact', head: true });

    if (count !== null) setGenerationCount(count);
  };

  const loadProfile = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('profiles')
      .select('bio')
      .eq('id', user.id)
      .single();

    if (data?.bio) setBio(data.bio);
  };

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('profiles').upsert(
        { id: user.id, name, bio, updated_at: new Date().toISOString() },
        { onConflict: 'id' },
      );
      if (error) throw error;
      setToast({ type: 'success', message: 'Profile saved.' });
      setEditing(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save';
      setToast({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#0a0a0c]">
        <Loader size={32} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate('/auth', { replace: true });
    return null;
  }

  return (
    <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0]">
      {toast && (
        <div className={`fixed right-4 top-4 z-[70] flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl ${
          toast.type === 'success'
            ? 'border-green-500/20 bg-green-500/10 text-green-300'
            : 'border-red-500/20 bg-red-500/10 text-red-300'
        }`}>
          {toast.type === 'success' ? <Check size={14} /> : <X size={14} />}
          {toast.message}
        </div>
      )}

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className={`mb-8 rounded-3xl border p-6 sm:p-8 ${
          isDark ? 'border-white/5 bg-white/[0.02]' : 'border-gray-200 bg-white'
        }`}>
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative">
              <div className={`flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold ${
                isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-100 text-blue-600'
              }`}>
                {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || '?'}
              </div>
              <button className="absolute -bottom-1 -right-1 rounded-full bg-blue-600 p-2 text-white shadow-lg transition-colors hover:bg-blue-500">
                <Camera size={14} />
              </button>
            </div>
            <div className="text-center sm:text-left">
              <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {user?.name || 'User'}
              </h1>
              <div className={`mt-1 flex items-center justify-center gap-2 text-sm sm:justify-start ${
                isDark ? 'text-zinc-400' : 'text-gray-500'
              }`}>
                <Mail size={14} />
                {user?.email}
              </div>
            </div>
            <div className="flex gap-2 sm:ml-auto">
              <button
                onClick={() => setEditing(!editing)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  isDark
                    ? 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                    : 'border border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Settings size={14} />
                {editing ? 'Cancel' : 'Edit'}
              </button>
              <button
                onClick={signOut}
                className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition-all hover:bg-red-500/20"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>

          {editing && (
            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <div>
                <label className={`mb-2 block text-xs font-semibold ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:border-blue-500/50 ${
                    isDark
                      ? 'border-white/10 bg-white/5 text-zinc-100 placeholder:text-zinc-600'
                      : 'border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400'
                  }`}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className={`mb-2 block text-xs font-semibold ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:border-blue-500/50 ${
                    isDark
                      ? 'border-white/10 bg-white/5 text-zinc-100 placeholder:text-zinc-600'
                      : 'border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400'
                  }`}
                  placeholder="Tell us about yourself..."
                />
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 disabled:opacity-50"
              >
                {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
                Save Changes
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Credits Card */}
          <div className={`rounded-3xl border p-6 ${
            isDark ? 'border-white/5 bg-white/[0.02]' : 'border-gray-200 bg-white'
          }`}>
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
                <CreditCard size={20} />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Credits</h2>
                <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Your usage and remaining balance</p>
              </div>
            </div>

            {creditsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader size={20} className="animate-spin text-zinc-500" />
              </div>
            ) : credits ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{credits.total}</p>
                    <p className={`text-[10px] font-medium uppercase tracking-wider ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Total</p>
                  </div>
                  <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <p className="text-2xl font-bold text-blue-400">{credits.used}</p>
                    <p className={`text-[10px] font-medium uppercase tracking-wider ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Used</p>
                  </div>
                  <div className={`rounded-2xl p-4 text-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <p className={`text-2xl font-bold ${credits.remaining > 0 ? 'text-emerald-400' : 'text-red-400'}`}>{credits.remaining}</p>
                    <p className={`text-[10px] font-medium uppercase tracking-wider ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Remaining</p>
                  </div>
                </div>

                <div className={`h-2 w-full overflow-hidden rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-amber-500 transition-all duration-500"
                    style={{ width: `${credits.total > 0 ? (credits.used / credits.total) * 100 : 0}%` }}
                  />
                </div>

                <p className={`text-center text-xs ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>
                  {credits.remaining > 0
                    ? `You have ${credits.remaining} credits remaining`
                    : 'You have used all your credits'}
                </p>
              </div>
            ) : (
              <p className={`py-8 text-center text-sm ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Could not load credits.</p>
            )}
          </div>

          {/* Stats Card */}
          <div className={`rounded-3xl border p-6 ${
            isDark ? 'border-white/5 bg-white/[0.02]' : 'border-gray-200 bg-white'
          }`}>
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
                <Zap size={20} />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Statistics</h2>
                <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Your activity overview</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className={`flex items-center justify-between rounded-2xl p-4 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3">
                  <ImageIcon size={18} className="text-zinc-500" />
                  <div>
                    <p className={`text-sm font-medium ${isDark ? 'text-zinc-200' : 'text-gray-700'}`}>Total Generations</p>
                    <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>All time</p>
                  </div>
                </div>
                <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{generationCount}</span>
              </div>

              <div className={`flex items-center justify-between rounded-2xl p-4 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3">
                  <CreditCard size={18} className="text-zinc-500" />
                  <div>
                    <p className={`text-sm font-medium ${isDark ? 'text-zinc-200' : 'text-gray-700'}`}>Credits Used</p>
                    <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-gray-400'}`}>Of {credits?.total ?? 50}</p>
                  </div>
                </div>
                <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{credits?.used ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
