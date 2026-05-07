import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Zap,
  Image,
  Wand2,
  Globe,
  Lock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Layers,
  Cpu,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLaunch = () => {
    navigate(isAuthenticated ? '/dashboard' : '/auth');
  };
  return (
    <div className="min-h-dvh bg-[#0a0a0c] text-[#e8e6f0]">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#0a0a0c]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <BrainCircuit size={24} />
            </div>
            <strong className="text-xl tracking-tight">Neurovia</strong>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/auth"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-300 transition-colors hover:text-white"
            >
              Sign In
            </Link>
            <button
              onClick={handleLaunch}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 hover:shadow-blue-500/30"
            >
              Launch Studio
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(59,130,246,.12),transparent)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(139,92,246,.06),transparent_50%)]" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-4 py-1.5 text-xs font-semibold text-blue-400">
            <Zap size={12} />
            AI-Powered Visual Generation
          </div>

          <h1 className="mb-6 text-5xl font-bold leading-[1.08] tracking-tight sm:text-7xl lg:text-8xl">
            Create stunning
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
              {' '}product photos{' '}
            </span>
            in seconds
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-zinc-400 sm:text-xl">
            Transform ordinary images into premium commercial-grade visuals with AI.
            E-commerce, editorial, jewelry & more. No studio required.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <button
              onClick={handleLaunch}
              className="group flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold shadow-2xl shadow-blue-600/20 transition-all hover:bg-blue-500 hover:shadow-blue-500/30"
            >
              Start Creating Free
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="#features"
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-base font-semibold text-zinc-300 transition-all hover:bg-white/10 hover:text-white"
            >
              See Features
            </a>
          </div>

          <div className="mx-auto mt-16 max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-2 shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 rounded-t-xl bg-white/5 px-4 py-2">
              <div className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
              <span className="ml-3 text-[10px] text-zinc-500">app.neurovia.ai</span>
            </div>
            <div className="grid min-h-[320px] place-items-center rounded-xl bg-[#0d0d11] sm:min-h-[420px]">
              <div className="text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/10">
                  <Wand2 size={28} className="text-blue-400" />
                </div>
                <p className="text-sm font-medium text-zinc-500">AI Studio Interface</p>
                <p className="mt-1 text-xs text-zinc-600">Upload. Prompt. Generate. Download.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logos */}
      <section className="border-y border-white/5 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="mb-8 text-xs font-semibold uppercase tracking-widest text-zinc-600">Powered by industry-leading AI models</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-zinc-600">
            {['Replicate', 'fal.ai', 'FLUX', 'Seedream', 'Ideogram', 'Qwen'].map((name) => (
              <span key={name} className="text-lg font-bold opacity-40 sm:text-xl">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/5 px-4 py-1.5 text-xs font-semibold text-violet-400">
              <Sparkles size={12} />
              Features
            </div>
            <h2 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Everything you need for
              <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent"> commercial visuals</span>
            </h2>
            <p className="text-lg text-zinc-400">
              Professional-grade AI image generation, simplified into one powerful studio.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Image,
                title: 'Multi-Model Engine',
                description: 'Access 8+ AI models from Replicate and fal.ai. Choose the best model for your use case.',
                color: 'blue',
              },
              {
                icon: Wand2,
                title: 'Smart Presets',
                description: 'Editorial, E-commerce White, Jewelry Macro — one-click presets that set the perfect prompt.',
                color: 'violet',
              },
              {
                icon: Cpu,
                title: 'Advanced Controls',
                description: 'Per-model sliders, toggles, and selects. Full control over resolution, guidance, quality, and more.',
                color: 'emerald',
              },
              {
                icon: Layers,
                title: 'Aspect Ratio & Quality',
                description: '1:1, 4:3, 3:4, 16:9, 9:16 ratios with Draft 1K to Ultra HD 4K quality options.',
                color: 'amber',
              },
              {
                icon: Download,
                title: 'Generation History',
                description: 'Browse, preview, and manage all your past creations. Download or revisit anytime.',
                color: 'rose',
              },
              {
                icon: Zap,
                title: 'Multi-Provider Ready',
                description: 'Seamless switching between AI providers. No vendor lock-in, always the best result.',
                color: 'cyan',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              const colorMap: Record<string, { bg: string; icon: string }> = {
                blue: { bg: 'bg-blue-500/10', icon: 'text-blue-400' },
                violet: { bg: 'bg-violet-500/10', icon: 'text-violet-400' },
                emerald: { bg: 'bg-emerald-500/10', icon: 'text-emerald-400' },
                amber: { bg: 'bg-amber-500/10', icon: 'text-amber-400' },
                rose: { bg: 'bg-rose-500/10', icon: 'text-rose-400' },
                cyan: { bg: 'bg-cyan-500/10', icon: 'text-cyan-400' },
              };
              const colors = colorMap[feature.color];

              return (
                <div
                  key={feature.title}
                  className="group rounded-3xl border border-white/5 bg-white/[0.02] p-8 transition-all hover:border-white/10 hover:bg-white/[0.04]"
                >
                  <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${colors.bg}`}>
                    <Icon size={22} className={colors.icon} />
                  </div>
                  <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-white/5 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 size={12} />
              How It Works
            </div>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Three steps to your
              <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent"> perfect image</span>
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Upload or Start Fresh',
                description: 'Drop a product photo or use text-to-image mode. We accept JPG, PNG, and WebP.',
              },
              {
                step: '02',
                title: 'Choose Model & Style',
                description: 'Pick from presets or write your own prompt. Select the AI model that fits your needs.',
              },
              {
                step: '03',
                title: 'Generate & Download',
                description: 'Hit generate, watch the progress, and download your premium image in seconds.',
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-5xl font-black text-zinc-800">{item.step}</span>
                  <div className="h-px flex-1 bg-white/5" />
                </div>
                <h3 className="mb-2 text-xl font-bold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-zinc-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="border-t border-white/5 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 to-violet-600/10 p-8 text-center sm:p-12">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Ready to transform your visuals?</h2>
            <p className="mx-auto mb-8 max-w-lg text-zinc-400">
              Start creating professional-grade product images today. Free to try, powerful when you scale.
            </p>
            <button
              onClick={handleLaunch}
              className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold shadow-2xl shadow-blue-600/20 transition-all hover:bg-blue-500"
            >
              Get Started Free
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600/20 p-1.5 text-blue-400">
              <BrainCircuit size={18} />
            </div>
            <span className="text-sm font-semibold">Neurovia</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Lock size={12} />
              Secure & Private
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Globe size={12} />
              Global Infrastructure
            </div>
          </div>
          <p className="text-xs text-zinc-600">&copy; 2026 Neurovia. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
