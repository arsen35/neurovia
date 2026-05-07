import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Maximize2,
  RotateCcw,
  Upload,
  Wand2,
  X,
  Mic,
  Zap,
  Star,
  Settings2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { aiService } from '../lib/ai';
import { getDefaultAdvancedValues, getModelById, IMAGE_MODELS } from '../lib/modelCatalog';
import { hasCreditsRemaining, incrementCreditsUsed, getCredits } from '../lib/credits';
import { useAuth } from '../context/AuthContext';
import type { Generation } from '../types/generation';

const VIDEO_TEMPLATES = [
  {
    id: 'speaking-head',
    name: 'Speaking Head',
    description: 'Konuşan insan başı',
    icon: '👤',
    prompt: 'Professional speaking person, clear facial expressions, studio lighting, serious to friendly tone',
  },
  {
    id: 'product-showcase',
    name: 'Product',
    description: 'Ürün tanıtımı',
    icon: '📦',
    prompt: 'Professional product showcase, rotating view, premium lighting, clean background, high quality',
  },
  {
    id: 'tutorial',
    name: 'Tutorial',
    description: 'Eğitim videosu',
    icon: '🎓',
    prompt: 'Educational tutorial, clear instructions, friendly presenter, bright well-lit environment',
  },
  {
    id: 'storytelling',
    name: 'Story',
    description: 'Hikaye anlatımı',
    icon: '📖',
    prompt: 'Cinematic storytelling, emotional expressions, dramatic lighting, professional quality',
  },
  {
    id: 'announcer',
    name: 'Announcer',
    description: 'Duyuru yapıcı',
    icon: '📣',
    prompt: 'Professional announcer, energetic presentation, studio setup, engaging delivery',
  },
  {
    id: 'interview',
    name: 'Interview',
    description: 'Röportaj',
    icon: '🎤',
    prompt: 'Professional interview, natural gestures, clear dialogue, engaging conversation',
  },
];

export const VideoGenerator = () => {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [selectedModelId, setSelectedModelId] = useState(
    IMAGE_MODELS.find((m) => m.supportsAudioOutput)?.id || IMAGE_MODELS[0].id
  );
  const [advancedValues, setAdvancedValues] = useState<Record<string, string | number | boolean>>({});
  const [history, setHistory] = useState<Generation[]>([]);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const selectedModel = useMemo(() => getModelById(selectedModelId), [selectedModelId]);
  const videoModels = IMAGE_MODELS.filter((m) => m.supportsAudioOutput);

  useEffect(() => {
    setAdvancedValues({
      ...getDefaultAdvancedValues(selectedModel),
      duration: 5,
      fps: 24,
    });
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
      setToast({ type: 'error', message: 'Geçmiş videolar yüklenemedi.' });
      return;
    }

    if (data && data.length > 0) {
      const videoGenerations = data.filter((d: any) => d.video_url) as Generation[];
      setHistory(videoGenerations);
      if (!result && videoGenerations.length > 0) setResult(videoGenerations[0].video_url || videoGenerations[0].image_url);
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

  const applyTemplate = (template: typeof VIDEO_TEMPLATES[0]) => {
    setSelectedTemplate(template.id);
    setCustomPrompt(template.prompt);
  };

  const uploadInputMedia = async () => {
    if (!file) return undefined;

    const isVideoFile = file.type && file.type.startsWith('video/');
    const isImageFile = file.type && file.type.startsWith('image/');

    if (!isVideoFile && !isImageFile) {
      throw new Error('Desteklenmeyen dosya tipi.');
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
    if (!publicUrlData.publicUrl) throw new Error('Public URL alınamadı.');

    return publicUrlData.publicUrl;
  };

  const handleGenerate = async () => {
    const prompt = customPrompt.trim();

    if (!prompt) {
      setToast({ type: 'error', message: 'Prompt boş olamaz.' });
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

      const isVideoFile = file?.type && file.type.startsWith('video/');
      const isImageFile = file?.type && file.type.startsWith('image/');

      const prediction = await aiService.generateImage({
        prompt,
        inputImage: isImageFile ? inputMedia : undefined,
        inputVideo: isVideoFile ? inputMedia : undefined,
        aspectRatio: '16:9',
        quality: 'standard',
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
          throw new Error(currentPrediction.error || 'Video generation failed.');
        }

        await new Promise((resolve) => setTimeout(resolve, 2500));
        currentPrediction = await aiService.checkStatus(prediction.id);
        setProgress((prev) => Math.min(92, Math.max(prev + 2, 35)));
      }

      if (currentPrediction.status !== 'succeeded') {
        throw new Error('Video rendering timeout.');
      }

      if (!currentPrediction.outputUrl) {
        throw new Error('Video URL not found.');
      }

      const { error: insertError } = await supabase.from('generations').insert([
        {
          image_url: currentPrediction.outputUrl,
          video_url: currentPrediction.outputUrl,
          prompt: prompt,
          quality: 'standard',
          ratio: '16:9',
          duration: advancedValues.duration as number | undefined,
          fps: advancedValues.fps as number | undefined,
          status: 'completed',
        },
      ]);

      if (insertError) throw insertError;

      setProgress(100);
      setResult(currentPrediction.outputUrl);
      await incrementCreditsUsed(user?.id);
      setToast({ type: 'success', message: 'Video created successfully!' });
      await fetchHistory();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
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
    setPreviewVideo(null);
    setSelectedTemplate(null);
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
          box-shadow: 0 8px 32px rgba(239,68,68,.3);
        }
      `}</style>

      {toast && (
        <div className="fixed right-4 top-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 rounded-2xl border border-white/10 bg-zinc-950/95 p-4 text-sm shadow-2xl shadow-black/40 backdrop-blur-xl sm:right-6 sm:top-6">
          <div className={`mt-0.5 rounded-full p-1 ${toast.type === 'error' ? 'bg-red-500/15 text-red-300' : 'bg-green-500/15 text-green-300'}`}>
            <AlertCircle size={16} />
          </div>
          <p className="min-w-0 flex-1 leading-5 text-zinc-200">{toast.message}</p>
          <button onClick={() => setToast(null)} className="rounded-full p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200">
            <X size={15} />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-white/5 bg-black/75 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-pink-600">
            <Mic size={15} fill="white" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-bold tracking-tight sm:text-lg">
              Video Generator <span className="ml-1 rounded-full border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] uppercase text-red-400">Pro</span>
            </span>
          </div>
        </div>
        <div className="hidden items-center gap-2 text-xs font-medium text-zinc-500 sm:flex">
          <div className="h-2 w-2 rounded-full bg-green-500" /> Seedance 2.0 & Veo 3 Ready
        </div>
      </header>

      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:p-4 xl:gap-5">
        <aside className="flex min-w-0 flex-col gap-4">
          <div className="panel p-4 sm:p-5">
            <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Prompt</label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="min-h-40 w-full resize-none rounded-xl border border-white/5 bg-black/40 p-3 text-sm outline-none transition-all placeholder:text-zinc-700 focus:border-red-500/50"
              placeholder="Describe your video idea... Professional speaker, product demo, story scene, etc."
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="gen-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-pink-600 py-4 text-sm font-bold shadow-lg shadow-red-900/20 transition-all disabled:cursor-not-allowed disabled:opacity-30"
          >
            {isGenerating ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <><Wand2 size={16} /> Generate Video</>}
          </button>

          {(file || result) && (
            <button onClick={reset} className="flex w-full items-center justify-center gap-2 py-2 text-xs text-zinc-500 transition-colors hover:text-red-400">
              <RotateCcw size={12} /> Reset
            </button>
          )}

          <div className="panel p-4 sm:p-5">
            <label className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              <Zap size={12} /> Model
            </label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="mb-3 w-full rounded-xl border border-white/10 bg-black/60 px-3 py-3 text-xs font-bold text-zinc-100 outline-none focus:border-red-500/60"
            >
              {videoModels.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.shortLabel} - {model.provider}
                </option>
              ))}
            </select>
            <div className="rounded-xl border border-white/5 bg-black/30 p-3">
              <p className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                {selectedModel.supportsAudioOutput && <Star size={12} className="text-amber-400" />}
                {selectedModel.label}
              </p>
              <p className="mt-1 text-[10px] leading-4 text-zinc-500">{selectedModel.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-300">{selectedModel.provider}</span>
                <span className="rounded-full bg-white/5 px-2 py-1 text-zinc-400">{selectedModel.priceText}</span>
              </div>
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="mb-4 flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-[10px] font-bold uppercase text-zinc-400 transition-all hover:bg-white/10"
            >
              <span className="flex items-center gap-2">
                <Settings2 size={12} /> Advanced
              </span>
              <span className="text-xs">{showAdvanced ? '−' : '+'}</span>
            </button>

            {showAdvanced && (
              <div className="grid gap-3">
                <label className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                  <span className="flex justify-between">
                    Duration
                    <span className="text-red-300">{advancedValues.duration ?? 5}s</span>
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    step="1"
                    value={(advancedValues.duration as number) ?? 5}
                    onChange={(e) => updateAdvancedValue('duration', Number(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </label>
                <label className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                  <span className="flex justify-between">
                    FPS
                    <span className="text-red-300">{advancedValues.fps ?? 24}</span>
                  </span>
                  <input
                    type="range"
                    min="8"
                    max="60"
                    step="1"
                    value={(advancedValues.fps as number) ?? 24}
                    onChange={(e) => updateAdvancedValue('fps', Number(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </label>
                {selectedModel.controls.map((control) => {
                  const value = advancedValues[control.id] ?? control.defaultValue;
                  if (control.type === 'select') {
                    return (
                      <label key={control.id} className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                        {control.label}
                        <select
                          value={String(value)}
                          onChange={(e) => updateAdvancedValue(control.id, e.target.value)}
                          className="rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-xs normal-case text-zinc-100 outline-none focus:border-red-500/60"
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
                          className="h-4 w-4 accent-red-500"
                        />
                      </label>
                    );
                  }
                  const numericValue = Number(value);
                  return (
                    <label key={control.id} className="grid gap-2 text-[10px] font-bold uppercase text-zinc-600">
                      <span className="flex justify-between">
                        {control.label}
                        <span className="text-red-300">{control.display ? control.display(numericValue) : numericValue}</span>
                      </span>
                      <input
                        type="range"
                        min={control.min}
                        max={control.max}
                        step={control.step}
                        value={numericValue}
                        onChange={(e) => updateAdvancedValue(control.id, Number(e.target.value))}
                        className="w-full accent-red-500"
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="panel flex min-h-0 flex-col p-4 sm:p-5">
              <label className="mb-3 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Recent</label>
              <div className="grid grid-cols-3 gap-2 overflow-y-auto pr-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setResult(item.video_url || item.image_url)}
                    className="aspect-video overflow-hidden rounded-lg border border-white/5 bg-black transition-all hover:border-red-500/50"
                  >
                    {item.video_url ? (
                      <video src={item.video_url} className="h-full w-full object-cover opacity-70 hover:opacity-100" />
                    ) : (
                      <img src={item.image_url} className="h-full w-full object-cover opacity-70 hover:opacity-100" alt="" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        <main className="flex min-w-0 flex-col gap-4">
          {isGenerating && (
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
              <div className="h-full bg-gradient-to-r from-red-500 to-pink-500 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel relative flex min-h-[320px] items-center justify-center overflow-hidden border-2 border-dashed">
              {!previewUrl ? (
                <label className="flex h-full min-h-[320px] w-full cursor-pointer flex-col items-center justify-center px-6 text-center transition-colors hover:bg-white/[0.02]">
                  <Upload className="mb-3 text-zinc-600" size={32} />
                  <span className="text-sm font-medium text-zinc-500">Drop media here</span>
                  <span className="mt-1 text-[10px] text-zinc-700">Optional</span>
                  <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative flex h-full min-h-[320px] w-full items-center justify-center p-4 sm:p-6">
                  {file?.type?.startsWith('video/') ? (
                    <video src={previewUrl} className="max-h-full max-w-full object-contain" controls muted />
                  ) : (
                    <img src={previewUrl} className="max-h-full max-w-full object-contain" alt="preview" />
                  )}
                  <button
                    onClick={() => {
                      setFile(null);
                      setPreviewUrl(null);
                    }}
                    className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-2 text-sm text-white/70 transition-all hover:bg-red-500/20 hover:text-red-300"
                  >
                    x
                  </button>
                </div>
              )}
            </div>

            <div className="panel relative flex min-h-[320px] flex-col overflow-hidden bg-black/40">
              <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
                {isGenerating ? (
                  <div className="text-center">
                    <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-red-500/20 border-t-red-500" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-500">Rendering...</p>
                  </div>
                ) : result ? (
                  <video src={result} className="max-h-full max-w-full object-contain" controls autoPlay muted />
                ) : (
                  <div className="text-center opacity-10">
                    <Mic size={48} className="mx-auto mb-2" />
                    <p className="text-xs font-bold uppercase tracking-widest">Awaiting Video</p>
                  </div>
                )}
              </div>

              {result && !isGenerating && (
                <div className="flex gap-2 border-t border-white/5 bg-black/20 p-3 sm:p-4">
                  <a href={result} download className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-black transition-all hover:bg-zinc-200">
                    <Download size={14} /> Download
                  </a>
                  <button onClick={() => setPreviewVideo(result)} className="rounded-xl bg-white/5 p-3 text-zinc-400 transition-all hover:bg-white/10">
                    <Maximize2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-zinc-500">Quick Templates</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {VIDEO_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  onClick={() => applyTemplate(template)}
                  className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center transition-all ${
                    selectedTemplate === template.id
                      ? 'border-red-500 bg-red-500/20'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xl">{template.icon}</span>
                  <span className="text-xs font-bold">{template.name}</span>
                  <span className="text-[9px] text-zinc-500">{template.description}</span>
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      {previewVideo && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <button
            onClick={() => setPreviewVideo(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
          >
            <X size={18} />
          </button>
          <div className="flex max-h-[88dvh] w-full max-w-6xl flex-col gap-3">
            <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black">
              <video src={previewVideo} className="h-full max-h-[78dvh] w-full object-contain" controls autoPlay muted />
            </div>
            <a href={previewVideo} download className="mx-auto flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-black transition-colors hover:bg-zinc-200">
              <Download size={14} /> Download Video
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
