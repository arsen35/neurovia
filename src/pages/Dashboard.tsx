import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Box,
  Check,
  Clock,
  Cpu,
  Download,
  Image as ImageIcon,
  Layers,
  Maximize2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { aiService } from '../lib/ai';
import { getDefaultAdvancedValues, getModelById, IMAGE_MODELS } from '../lib/modelCatalog';
import { hasCreditsRemaining, incrementCreditsUsed, getCredits } from '../lib/credits';
import { useAuth } from '../context/AuthContext';
import type { AspectRatio, Generation, Quality } from '../types/generation';

const PRESETS = [
  {
    id: 'editorial',
    name: 'High-End Editorial',
    icon: Sparkles,
    description: 'Moda cekimi',
    prompt:
      'luxury fashion editorial product photography, refined styling, cinematic softbox lighting, premium magazine finish, elegant composition, crisp details',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce White',
    icon: Box,
    description: 'Beyaz zemin',
    prompt:
      'clean ecommerce product photography on seamless white studio background, accurate color, natural product proportions, soft commercial shadows, catalog ready',
  },
  {
    id: 'jewelry',
    name: 'Jewelry Macro',
    icon: Layers,
    description: 'Taki detayi',
    prompt:
      'macro luxury jewelry photography, precise reflections, polished metal and gemstone detail, controlled highlights, premium dark-to-neutral studio lighting',
  },
];

const RATIOS: AspectRatio[] = ['1:1', '4:3', '3:4', '16:9', '9:16'];

const QUALITIES: { id: Quality; label: string; sub: string }[] = [
  { id: 'draft', label: 'Draft', sub: '1K' },
  { id: 'standard', label: 'Standard', sub: '2K' },
  { id: 'ultra', label: 'Ultra HD', sub: '4K' },
];

export const Dashboard = () => {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [quality, setQuality] = useState<Quality>('standard');
  const [selectedModelId, setSelectedModelId] = useState(IMAGE_MODELS[0].id);
  const [advancedValues, setAdvancedValues] = useState<Record<string, string | number | boolean>>(
    getDefaultAdvancedValues(IMAGE_MODELS[0]),
  );
  const [history, setHistory] = useState<Generation[]>([]);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const selectedModel = useMemo(() => getModelById(selectedModelId), [selectedModelId]);

  useEffect(() => {
    setAdvancedValues(getDefaultAdvancedValues(selectedModel));
  }, [selectedModel]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8);

    if (error) {
      console.error('History fetch error:', error.message);
      setToast({ type: 'error', message: 'Gecmis gorseller yuklenemedi.' });
      return;
    }

    if (data && data.length > 0) {
      setHistory(data as Generation[]);
      if (!result) setResult(data[0].image_url);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const updateAdvancedValue = (id: string, value: string | number | boolean) => {
    setAdvancedValues((current) => ({ ...current, [id]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const f = e.target.files[0];
      setFile(f);
      setPreviewUrl(URL.createObjectURL(f));
      setResult(null);
    }
  };

  const uploadInputMedia = async () => {
    if (!file) return undefined;

    // Check if the model supports the file type (image or video)
    const isVideoFile = file.type && file.type.startsWith('video/');
    const isImageFile = file.type && file.type.startsWith('image/');

    if (isVideoFile && !selectedModel.supportsVideoInput) {
      throw new Error('Bu model video girişi desteklemez.');
    }
    if (isImageFile && !selectedModel.supportsImageInput) {
      throw new Error('Bu model görüntü girişi desteklemez.');
    }
    if (!isVideoFile && !isImageFile) {
      throw new Error('Desteklenmeyen dosya tipi. Lütfen bir görüntü veya video dosyası yükleyin.');
    }

    const safeName = file.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-');
    const fileName = `${crypto.randomUUID()}_${safeName}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('generations')
      .upload(fileName, file, { upsert: false });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage.from('generations').getPublicUrl(uploadData.path);
    if (!publicUrlData.publicUrl) throw new Error('Yüklenen media için public URL alınamadı.');

    return publicUrlData.publicUrl;
  };

  const handleGenerate = async () => {
    const preset = PRESETS.find((p) => p.id === selectedPreset) ?? PRESETS[0];
    const prompt = [preset.prompt, customPrompt.trim(), 'high-end commercial photography, no text, no watermark']
      .filter(Boolean)
      .join(', ');

    if (!prompt.trim()) {
      setToast({ type: 'error', message: 'Prompt bos olamaz.' });
      return;
    }

    // Check credits
    const creditInfo = await getCredits(user?.id);
    if (!hasCreditsRemaining(creditInfo)) {
      setToast({ type: 'error', message: 'Krediniz kalmadi. Profile sayfanizdan kredi durumunuzu kontrol edin.' });
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    setProgress(10);
    setResult(null);
    setToast(null);

    try {
      const inputMedia = await uploadInputMedia();
      setProgress(30);

      // Determine if input is image or video
      const isVideoFile = file?.type && file.type.startsWith('video/');
      const isImageFile = file?.type && file.type.startsWith('image/');

      const prediction = await aiService.generateImage({
        prompt,
        inputImage: isImageFile ? inputMedia : undefined,
        inputVideo: isVideoFile ? inputMedia : undefined,
        aspectRatio: ratio,
        quality,
        duration: advancedValues.duration as number | undefined,
        fps: advancedValues.fps as number | undefined,
        modelId: selectedModel.id,
        provider: selectedModel.provider,
        advanced: advancedValues,
      });

      let currentPrediction = prediction;
      const maxAttempts = selectedModel.provider === 'fal' ? 120 : 90;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (currentPrediction.status === 'succeeded') break;
        if (currentPrediction.status === 'failed' || currentPrediction.status === 'canceled') {
          throw new Error(currentPrediction.error || `AI generation ${currentPrediction.status}.`);
        }

        await new Promise((resolve) => setTimeout(resolve, 2500));
        currentPrediction = await aiService.checkStatus(prediction.id);
        setProgress((prev) => Math.min(92, Math.max(prev + 2, 35)));
      }

      if (currentPrediction.status !== 'succeeded') {
        throw new Error('AI uretimi zaman asimina ugradi. Provider panelinden prediction durumunu kontrol edin.');
      }

      if (!currentPrediction.outputUrl) {
        console.error('Prediction details:', currentPrediction.raw ?? currentPrediction);
        throw new Error('AI basarili dondu ama gorsel/video URL bilgisi bulunamadi.');
      }

      const { error: insertError } = await supabase.from('generations').insert([
        {
          image_url: currentPrediction.outputUrl, // For backward compatibility, store thumbnail or video thumbnail here
          video_url: selectedModel.supportsAudioOutput ? currentPrediction.outputUrl : undefined, // Store video URL if model supports audio/video
          prompt: `${selectedModel.shortLabel} - ${preset.name}: ${customPrompt.trim() || preset.description}`,
          quality,
          ratio,
          duration: advancedValues.duration as number | undefined,
          fps: advancedValues.fps as number | undefined,
          status: 'completed',
        },
      ]);

      if (insertError) throw insertError;

      setProgress(100);
      setResult(currentPrediction.outputUrl);
      await incrementCreditsUsed(user?.id);
      setToast({ type: 'success', message: 'Medya basariyla uretildi.' });
      await fetchHistory();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen hata';
      setToast({ type: 'error', message });
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setProgress(0);
    setPreviewImage(null);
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
        .gen-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(37,99,235,.3);
        }
      `}</style>

      {toast && (
        <div className="fixed right-4 top-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 rounded-2xl border border-white/10 bg-zinc-950/95 p-4 text-sm shadow-2xl shadow-black/40 backdrop-blur-xl sm:right-6 sm:top-6">
          <div className={`mt-0.5 rounded-full p-1 ${toast.type === 'error' ? 'bg-red-500/15 text-red-300' : 'bg-green-500/15 text-green-300'}`}>
            <AlertCircle size={16} />
          </div>
          <p className="min-w-0 flex-1 leading-5 text-zinc-200">{toast.message}</p>
          <button onClick={() => setToast(null)} className="rounded-full p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200" aria-label="Bildirimi kapat">
            <X size={15} />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-white/5 bg-black/75 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600">
            <Zap size={15} fill="white" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-bold tracking-tight sm:text-lg">
              Neurovia <span className="ml-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] uppercase text-blue-400">Studio</span>
            </span>
          </div>
        </div>
        <div className="hidden items-center gap-2 text-xs font-medium text-zinc-500 sm:flex">
          <div className="h-2 w-2 rounded-full bg-green-500" /> Multi-provider ready
        </div>
      </header>

      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[280px_minmax(0,1fr)_300px] lg:p-4 xl:gap-5">
        <aside className="order-2 flex min-w-0 flex-col gap-4 lg:order-1">
          <div className="panel p-4 sm:p-5">
            <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Style Preset</label>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {PRESETS.map((p) => {
                const Icon = p.icon;
                const active = selectedPreset === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPreset(p.id)}
                    className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active ? 'border-blue-500/50 bg-blue-600/10 text-blue-400' : 'border-white/5 text-zinc-400 hover:bg-white/5'
                    }`}
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-blue-500/20' : 'bg-white/5'}`}>
                      <Icon size={15} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{p.name}</div>
                      <div className="truncate text-[10px] opacity-60">{p.description}</div>
                    </div>
                    {active && <Check size={12} className="ml-auto shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="panel flex flex-col p-4 sm:p-5 lg:flex-1">
            <label className="mb-3 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Custom Direction</label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="min-h-32 w-full resize-none rounded-xl border border-white/5 bg-black/40 p-3 text-sm outline-none transition-all placeholder:text-zinc-700 focus:border-blue-500/50 lg:min-h-0 lg:flex-1"
              placeholder="golden hour, softer shadows, premium catalog framing..."
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="gen-btn sticky bottom-24 z-20 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 text-sm font-bold shadow-lg shadow-blue-900/20 transition-all disabled:cursor-not-allowed disabled:opacity-30 lg:static"
          >
            {isGenerating ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <><Wand2 size={16} /> Generate Image</>}
          </button>

          {(file || result) && (
            <button onClick={reset} className="flex w-full items-center justify-center gap-2 py-2 text-xs text-zinc-500 transition-colors hover:text-red-400">
              <RotateCcw size={12} /> Reset Workspace
            </button>
          )}
        </aside>

        <main className="order-1 flex min-w-0 flex-col gap-3 lg:order-2">
          {isGenerating && (
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
              <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          )}

          <div className="grid min-h-[680px] gap-4 md:grid-cols-2 lg:min-h-[calc(100dvh-112px)]">
            <div className="panel relative flex min-h-[300px] items-center justify-center overflow-hidden border-2 border-dashed">
              {!previewUrl ? (
                <label className="flex h-full min-h-[300px] w-full cursor-pointer flex-col items-center justify-center px-6 text-center transition-colors hover:bg-white/[0.02]">
                  <Upload className="mb-3 text-zinc-600" size={32} />
                  <span className="text-sm font-medium text-zinc-500">Drop image here</span>
                  <span className="mt-1 text-[10px] text-zinc-700">Optional for text-to-image models</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative flex h-full min-h-[300px] w-full items-center justify-center p-4 sm:p-6">
                  <img src={previewUrl} className="max-h-full max-w-full object-contain" alt="Uploaded preview" />
                  {!selectedModel.supportsImageInput && (
                    <div className="absolute left-4 top-4 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold text-amber-200">
                      This model ignores image input
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setFile(null);
                      setPreviewUrl(null);
                    }}
                    className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-2 text-sm text-white/70 transition-all hover:bg-red-500/20 hover:text-red-300"
                    aria-label="Yuklenen gorseli kaldir"
                  >
                    x
                  </button>
                </div>
              )}
            </div>

             <div className="panel relative flex min-h-[300px] flex-col overflow-hidden bg-black/40">
               <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
                 {isGenerating ? (
                   <div className="text-center">
                     <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />
                     <p className="text-[10px] font-bold uppercase tracking-widest text-blue-500">AI Pipeline Active</p>
                   </div>
                 ) : result ? (
                   selectedModel.supportsAudioOutput ? (
                     <video
                       src={result}
                       className="max-h-full max-w-full object-contain"
                       controls
                       autoPlay
                       muted
                     />
                   ) : (
                     <img src={result} className="max-h-full max-w-full object-contain" alt="Generated image" />
                   )
                 ) : (
                   <div className="text-center opacity-10">
                     <ImageIcon size={48} className="mx-auto mb-2" />
                     <p className="text-xs font-bold uppercase tracking-widest">Awaiting Output</p>
                   </div>
                 )}
               </div>

               {result && !isGenerating && (
                 <div className="flex gap-2 border-t border-white/5 bg-black/20 p-3 sm:p-4">
                   <a href={result} download className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-black transition-all hover:bg-zinc-200">
                     <Download size={14} /> Download {selectedModel.supportsAudioOutput ? 'Video' : 'Image'}
                   </a>
                   {!selectedModel.supportsAudioOutput && (
                     <button onClick={() => setPreviewImage(result)} className="rounded-xl bg-white/5 p-3 text-zinc-400 transition-all hover:bg-white/10" aria-label="Gorseli buyut">
                       <Maximize2 size={14} />
                     </button>
                   )}
                 </div>
               )}
             </div>
          </div>
        </main>

        <aside className="order-3 flex min-w-0 flex-col gap-4">
          <div className="panel p-4 sm:p-5">
            <label className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              <Cpu size={12} /> Model
            </label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="mb-3 w-full rounded-xl border border-white/10 bg-black/60 px-3 py-3 text-xs font-bold text-zinc-100 outline-none focus:border-blue-500/60"
            >
              {IMAGE_MODELS.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.shortLabel} - {model.provider}
                </option>
              ))}
            </select>
            <div className="rounded-xl border border-white/5 bg-black/30 p-3">
              <p className="text-xs font-bold text-zinc-200">{selectedModel.label}</p>
              <p className="mt-1 text-[10px] leading-4 text-zinc-500">{selectedModel.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-300">{selectedModel.provider}</span>
                <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-400">{selectedModel.priceText}</span>
              </div>
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Settings</label>
            <div className="grid gap-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase text-zinc-600">Aspect Ratio</p>
                <div className="grid grid-cols-5 gap-2">
                  {RATIOS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setRatio(r)}
                      className={`rounded-lg border px-2 py-2 text-[10px] font-bold transition-all ${
                        ratio === r ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-transparent bg-white/5 text-zinc-500'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase text-zinc-600">Quality</p>
                <div className="grid gap-2">
                  {QUALITIES.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setQuality(q.id)}
                      className={`flex justify-between rounded-lg border px-3 py-2 text-[10px] font-bold transition-all ${
                        quality === q.id ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-transparent bg-white/5 text-zinc-500'
                      }`}
                    >
                      <span>{q.label}</span>
                      <span className="opacity-50">{q.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

           <div className="panel p-4 sm:p-5">
             <label className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
               <SlidersHorizontal size={12} /> Advanced
             </label>
             <div className="grid gap-3">
               {selectedModel.supportsAudioOutput && (
                 <>
                   <label className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                     <span className="flex justify-between">
                       Duration (seconds)
                       <span className="text-blue-300">{advancedValues.duration ?? 5}s</span>
                     </span>
                     <input
                       type="range"
                       min="1"
                       max="30"
                       step="1"
                       value={(advancedValues.duration as number) ?? 5}
                       onChange={(e) => updateAdvancedValue('duration', Number(e.target.value))}
                       className="w-full accent-blue-500"
                     />
                   </label>
                   <label className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                     <span className="flex justify-between">
                       FPS (frames per second)
                       <span className="text-blue-300">{advancedValues.fps ?? 24} fps</span>
                     </span>
                     <input
                       type="range"
                       min="8"
                       max="60"
                       step="1"
                       value={(advancedValues.fps as number) ?? 24}
                       onChange={(e) => updateAdvancedValue('fps', Number(e.target.value))}
                       className="w-full accent-blue-500"
                     />
                   </label>
                 </>
               )}
               {selectedModel.controls.length === 0 && !selectedModel.supportsAudioOutput && (
                 <p className="text-xs text-zinc-600">This model has no extra controls.</p>
               )}
               {selectedModel.controls.map((control) => {
                 const value = advancedValues[control.id] ?? control.defaultValue;

                 if (control.type === 'select') {
                   return (
                     <label key={control.id} className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                       {control.label}
                       <select
                         value={String(value)}
                         onChange={(e) => updateAdvancedValue(control.id, e.target.value)}
                         className="rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-xs normal-case text-zinc-100 outline-none focus:border-blue-500/60"
                       >
                         {control.options.map((option) => (
                           <option key={option.value} value={option.value}>
                             {option.label}
                           </option>
                         ))}
                       </select>
                     </label>
                   );
                 }

                 if (control.type === 'toggle') {
                   return (
                     <label key={control.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-2 text-xs text-zinc-300">
                       <span>{control.label}</span>
                       <input
                         type="checkbox"
                         checked={Boolean(value)}
                         onChange={(e) => updateAdvancedValue(control.id, e.target.checked)}
                         className="h-4 w-4 accent-blue-500"
                       />
                     </label>
                   );
                 }

                 const numericValue = Number(value);
                 return (
                   <label key={control.id} className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                     <span className="flex justify-between">
                       {control.label}
                       <span className="text-blue-300">{control.display ? control.display(numericValue) : numericValue}</span>
                     </span>
                     <input
                       type="range"
                       min={control.min}
                       max={control.max}
                       step={control.step}
                       value={numericValue}
                       onChange={(e) => updateAdvancedValue(control.id, Number(e.target.value))}
                       className="w-full accent-blue-500"
                     />
                   </label>
                 );
               })}
             </div>
           </div>

          <div className="panel flex min-h-0 flex-col p-4 sm:p-5 lg:flex-1">
            <div className="mb-4 flex items-center justify-between">
              <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                <Clock size={12} /> Recent
              </label>
            </div>
            <div className="grid grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6 lg:grid-cols-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setResult(item.image_url)}
                  className="aspect-square overflow-hidden rounded-lg border border-white/5 bg-black transition-all hover:border-blue-500/50"
                >
                  <img src={item.image_url} className="h-full w-full object-cover opacity-70 transition-opacity hover:opacity-100" alt="" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {previewImage && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
            aria-label="Onizlemeyi kapat"
          >
            <X size={18} />
          </button>
          <div className="flex max-h-[88dvh] w-full max-w-6xl flex-col gap-3">
            <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black">
              <img src={previewImage} className="h-full max-h-[78dvh] w-full object-contain" alt="Large image preview" />
            </div>
            <a href={previewImage} download className="mx-auto flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-black transition-colors hover:bg-zinc-200">
              <Download size={14} /> Download Image
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
