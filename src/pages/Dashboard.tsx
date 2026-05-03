import { useState, ChangeEvent, useEffect } from 'react';
import { Upload, Wand2, Image as ImageIcon, Sparkles, Layers, Box, Download, RotateCcw, Maximize2, Zap, Clock, Settings2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { aiService } from '../lib/ai';

/* ─── TYPES & DATA ─── */
type AspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';
type Quality = 'draft' | 'standard' | 'ultra';
const PRESETS = [
  { id: 'editorial', name: 'High-End Editorial', icon: Sparkles, description: 'Vogue tarzı moda çekimi' },
  { id: 'ecommerce', name: 'E-commerce White', icon: Box, description: 'Beyaz zemin, temiz ürün' },
  { id: 'jewelry', name: 'Jewelry Macro', icon: Layers, description: 'Takı & detay vurgusu' },
];
const RATIOS: AspectRatio[] = ['1:1','4:3','3:4','16:9','9:16'];
const QUALITIES: { id: Quality; label: string; sub: string }[] = [
  { id: 'draft', label: 'Draft', sub: '~8 sn' },
  { id: 'standard', label: 'Standard', sub: '~18 sn' },
  { id: 'ultra', label: 'Ultra HD', sub: '~45 sn' },
];

export const Dashboard = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].id);
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [quality, setQuality] = useState<Quality>('standard');
  const [history, setHistory] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8);
    
    if (error) {
      console.error("Veri çekme hatası:", error.message);
      return;
    }

    if (data && data.length > 0) {
      setHistory(data);
      // Eğer ekranda o an görsel yoksa (yeni giriş yapıldıysa) son görseli merkeze koy
      if (!result) {
        setResult(data[0].image_url);
      }
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const f = e.target.files[0];
      setFile(f); setPreviewUrl(URL.createObjectURL(f)); setResult(null);
    }
  };

  // Dashboard.tsx içindeki handleGenerate fonksiyonunu bu gerçek versiyonla değiştir:

  const handleGenerate = async () => {
    if (!file) return;

    setIsGenerating(true);
    setProgress(10);
    setResult(null);

    try {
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

      const { data: publicUrlData } = supabase.storage
        .from('generations')
        .getPublicUrl(uploadData.path);

      if (!publicUrlData.publicUrl) {
        throw new Error('Yuklenen gorsel icin public URL alinamadi.');
      }

      setProgress(30);

      const prompt = `${selectedPreset} style, ${customPrompt}, high-end commercial photography`;
      const prediction = await aiService.generateImage({
        prompt,
        inputImage: publicUrlData.publicUrl,
        aspectRatio: ratio,
        quality,
      });

      let currentPrediction = prediction;
      const maxAttempts = 90;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (currentPrediction.status === 'succeeded') break;
        if (currentPrediction.status === 'failed' || currentPrediction.status === 'canceled') {
          throw new Error(currentPrediction.error || `AI uretimi ${currentPrediction.status}.`);
        }

        await new Promise(resolve => setTimeout(resolve, 2500));
        currentPrediction = await aiService.checkStatus(prediction.id);
        setProgress(prev => Math.min(92, Math.max(prev + 2, 35)));
      }

      if (currentPrediction.status !== 'succeeded') {
        throw new Error('AI uretim zaman asimina ugradi. Replicate panelinden prediction durumunu kontrol edin.');
      }

      if (!currentPrediction.outputUrl) {
        console.error('Prediction detaylari:', currentPrediction.raw ?? currentPrediction);
        throw new Error('AI basarili dondu ama gorsel URL bilgisi bulunamadi.');
      }

      const { error: insertError } = await supabase.from('generations').insert([{
        image_url: currentPrediction.outputUrl,
        prompt: `${selectedPreset}: ${customPrompt}`,
        quality,
        ratio,
        status: 'completed'
      }]);

      if (insertError) throw insertError;

      setProgress(100);
      setResult(currentPrediction.outputUrl);
      await fetchHistory();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Bilinmeyen hata';
      alert(`Hata: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  };
  const reset = () => { setFile(null); setPreviewUrl(null); setResult(null); setProgress(0); };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0c] text-[#e8e6f0] overflow-hidden font-sans">
      <style>{`.panel { background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); border-radius: 20px; backdrop-filter: blur(12px); } .gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 32px rgba(139,92,246,.3); }`}</style>
      
      {/* HEADER */}
      <header className="flex items-center justify-between px-8 h-[60px] border-b border-white/5 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center"><Zap size={14} fill="white" /></div>
          <span className="font-bold text-lg tracking-tight">Neurovia <span className="text-blue-500 text-xs ml-1 px-2 py-0.5 bg-blue-500/10 rounded-full border border-blue-500/20 uppercase">Studio</span></span>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> API Connected
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-[280px_1fr_260px] gap-4 p-4 flex-1 min-h-0">
        
        {/* LEFT: SETTINGS */}
        <aside className="flex flex-col gap-4 overflow-y-auto pr-1">
          <div className="panel p-5">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-4">Style Preset</label>
            <div className="space-y-2">
              {PRESETS.map(p => {
                const Icon = p.icon;
                const active = selectedPreset === p.id;
                return (
                  <button key={p.id} onClick={() => setSelectedPreset(p.id)} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${active ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' : 'border-white/5 hover:bg-white/5 text-zinc-400'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${active ? 'bg-blue-500/20' : 'bg-white/5'}`}><Icon size={14} /></div>
                    <div><div className="text-xs font-bold">{p.name}</div><div className="text-[10px] opacity-50">{p.description}</div></div>
                    {active && <Check size={12} className="ml-auto" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="panel p-5 flex-1 flex flex-col">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-3">Custom Direction</label>
            <textarea value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} className="flex-1 w-full bg-black/40 border border-white/5 rounded-xl p-3 text-xs outline-none focus:border-blue-500/50 transition-all resize-none" placeholder="e.g. golden hour, soft shadows..." />
          </div>

          <button onClick={handleGenerate} disabled={isGenerating || !file} className="gen-btn w-full py-4 bg-blue-600 rounded-2xl font-bold text-sm shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            {isGenerating ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Wand2 size={16} /> Generate Image</>}
          </button>
          
          {(file || result) && <button onClick={reset} className="w-full py-2 text-zinc-500 text-xs hover:text-red-400 transition-colors flex items-center justify-center gap-2"><RotateCcw size={12}/> Reset Workspace</button>}
        </aside>

        {/* CENTER: WORKSTATION */}
        <main className="flex flex-col gap-3 min-h-0">
          {isGenerating && <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-blue-500 transition-all duration-500" style={{width: `${progress}%`}} /></div>}
          
          <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
            {/* INPUT */}
            <div className="panel relative flex items-center justify-center overflow-hidden border-dashed border-2">
              {!previewUrl ? (
                <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-white/[0.02]">
                  <Upload className="text-zinc-600 mb-3" size={32} />
                  <span className="text-sm font-medium text-zinc-500">Drop image here</span>
                  <input type="file" className="hidden" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative w-full h-full p-6 flex items-center justify-center">
                  <img src={previewUrl} className="max-w-full max-h-full object-contain" />
                  <button onClick={() => {setFile(null); setPreviewUrl(null)}} className="absolute top-4 right-4 p-2 bg-black/60 rounded-full hover:bg-red-500/20 text-white/50 hover:text-red-500 transition-all">✕</button>
                </div>
              )}
            </div>

            {/* OUTPUT */}
            <div className="panel bg-black/40 relative flex flex-col overflow-hidden">
              <div className="flex-1 flex items-center justify-center p-6 min-h-0">
                {isGenerating ? (
                  <div className="text-center"><div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" /><p className="text-[10px] font-bold tracking-widest text-blue-500 uppercase">AI Pipeline Active</p></div>
                ) : result ? (
                  <img src={result} className="max-w-full max-h-full object-contain fade-up" />
                ) : (
                  <div className="opacity-10 text-center"><ImageIcon size={48} className="mx-auto mb-2" /><p className="text-xs font-bold uppercase tracking-widest">Awaiting Output</p></div>
                )}
              </div>
              
              {result && !isGenerating && (
                <div className="p-4 border-t border-white/5 bg-black/20 flex gap-2">
                  <a href={result} download className="flex-1 py-3 bg-white text-black rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all"><Download size={14} /> Download Image</a>
                  <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-zinc-400"><Maximize2 size={14} /></button>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* RIGHT: HISTORY */}
        <aside className="flex flex-col gap-4 overflow-y-auto">
          <div className="panel p-5">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-4">Settings</label>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-zinc-600 mb-2 font-bold uppercase">Aspect Ratio</p>
                <div className="flex flex-wrap gap-2">
                  {RATIOS.map(r => (
                    <button key={r} onClick={() => setRatio(r)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${ratio === r ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-white/5 border-transparent text-zinc-500'}`}>{r}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] text-zinc-600 mb-2 font-bold uppercase">Quality</p>
                <div className="space-y-1">
                  {QUALITIES.map(q => (
                    <button key={q.id} onClick={() => setQuality(q.id)} className={`w-full flex justify-between px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${quality === q.id ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-white/5 border-transparent text-zinc-500'}`}>
                      <span>{q.label}</span><span className="opacity-50">{q.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="panel p-5 flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2"><Clock size={12} /> Recent</label>
            </div>
            <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-1">
              {history.map(item => (
                <button key={item.id} onClick={() => setResult(item.image_url)} className="aspect-square rounded-lg overflow-hidden border border-white/5 hover:border-blue-500/50 transition-all bg-black">
                  <img src={item.image_url} className="w-full h-full object-cover opacity-60 hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};