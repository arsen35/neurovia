import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, BrainCircuit, Eye, EyeOff, Loader, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [confirmationSent, setConfirmationSent] = useState(false);
  const { signIn, signUp, isLoading, isAuthenticated, isDemo, demoSignIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConfirmationSent(false);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError('Ad/Soyad gereklidir');
          return;
        }
        await signUp(email, password, name);
        // If no session returned, email confirmation is required
        setConfirmationSent(true);
      } else {
        await signIn(email, password);
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Bir hata oluştu';

      if (raw.toLowerCase().includes('signups not allowed') || raw.toLowerCase().includes('signup')) {
        setError(
          'Kayitlar su an kapali. Supabase Dashboard\'dan "Authentication → Settings → Allow new signups" ayarini aktif edin. ' +
          'Yerel gelistirme icin "supabase start" ile kendi Supabase instance\'inizi kullanabilirsiniz.'
        );
      } else if (raw.toLowerCase().includes('invalid login') || raw.toLowerCase().includes('invalid credentials')) {
        setError('E-posta veya sifre hatali. Lutfen tekrar deneyin.');
      } else {
        setError(raw);
      }
    }
  };

  return (
    <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0]">
      <style>{`
        .panel {
          background: rgba(255,255,255,.035);
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 18px;
          backdrop-filter: blur(12px);
        }
      `}</style>

      <div className="flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <BrainCircuit size={24} className="text-white" />
            </div>
            <strong className="text-2xl tracking-tight">Neurovia</strong>
          </div>

          {/* Card */}
          <div className="panel p-6 sm:p-8">
            <h1 className="mb-2 text-center text-2xl font-bold">
              {isSignUp ? 'Hesap Oluştur' : 'Giriş Yap'}
            </h1>
            <p className="mb-6 text-center text-sm text-zinc-400">
              {isSignUp
                ? 'Neurovia ile başlayın ve AI sanat üreticiliğini keşfedin'
                : 'Devam etmek için giriş yapın'}
            </p>

            {error && (
              <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            {confirmationSent && (
              <div className="mb-4 rounded-lg border border-blue-500/20 bg-blue-500/10 p-4 text-center">
                <p className="text-sm font-medium text-blue-300">Hesabiniz olusturuldu!</p>
                <p className="mt-1 text-xs text-blue-400/80">
                  E-posta adresinize bir dogrulama baglantisi gonderildi. Lutfen e-postanizi kontrol edin ve hesabinizi onaylayin.
                </p>
              </div>
            )}

            {!confirmationSent && (
              <>
                <form onSubmit={handleSubmit} className="grid gap-4">
                  {isSignUp && (
                    <label className="grid gap-2">
                      <span className="text-xs font-semibold uppercase text-zinc-400">Ad / Soyad</span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50 focus:bg-white/10"
                        disabled={isLoading}
                      />
                    </label>
                  )}

                  <label className="grid gap-2">
                    <span className="text-xs font-semibold uppercase text-zinc-400">Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50 focus:bg-white/10"
                      disabled={isLoading}
                      required
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-xs font-semibold uppercase text-zinc-400">Şifre</span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 pr-10 outline-none transition-all placeholder:text-zinc-600 focus:border-blue-500/50 focus:bg-white/10"
                        disabled={isLoading}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-300"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading && <Loader size={18} className="animate-spin" />}
                    {isSignUp ? 'Hesap Oluştur' : 'Giriş Yap'}
                  </button>
                </form>

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs text-zinc-500">veya</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  className="w-full rounded-lg border border-white/10 bg-white/5 py-3 font-semibold transition-all hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  Google ile {isSignUp ? 'Kayıt Ol' : 'Giriş Yap'}
                </button>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/5" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-[#0a0a0c] px-3 text-zinc-600">veya</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Zap size={16} className="text-amber-400" />
                    <span className="text-sm font-semibold text-amber-300">Demo Modu</span>
                  </div>
                  <p className="mb-3 text-xs text-zinc-400">
                    Supabase baglantisi olmadan uygulamayi kesfetmek icin tek tikla giris yapin.
                  </p>
                  <button
                    type="button"
                    onClick={() => demoSignIn('demo@neurovia.ai', 'Demo User')}
                    className="w-full rounded-xl bg-amber-600 py-2.5 text-xs font-bold text-white transition-all hover:bg-amber-500"
                  >
                    Demo ile Giris Yap
                  </button>
                </div>

                <p className="mt-6 text-center text-sm text-zinc-400">
                  {isSignUp ? 'Zaten bir hesabın var mı?' : 'Hesabın yok mu?'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setError('');
                    }}
                    className="font-semibold text-blue-400 transition-colors hover:text-blue-300"
                  >
                    {isSignUp ? 'Giriş Yap' : 'Kayıt Ol'}
                  </button>
                </p>
              </>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Devam ederek{' '}
            <a href="#" className="text-blue-400 hover:text-blue-300">
              Kullanım Koşulları
            </a>{' '}
            ve{' '}
            <a href="#" className="text-blue-400 hover:text-blue-300">
              Gizlilik Politikası
            </a>
            nı kabul edersiniz.
          </p>
        </div>
      </div>
    </div>
  );
};
