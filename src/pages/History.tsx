import { useEffect, useState } from 'react';
import { Calendar, Download, ExternalLink, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Generation } from '../types/generation';

export const History = () => {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Generation | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setGenerations(data as Generation[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const deleteItem = async (id: string) => {
    if (!confirm('Bu üretimi silmek istediğinize emin misiniz?')) return;
    const { error } = await supabase.from('generations').delete().eq('id', id);
    if (!error) {
      if (selected?.id === id) setSelected(null);
      fetchHistory();
    }
  };

  return (
    <div className="min-h-dvh bg-[#0a0a0c] p-4 text-[#e8e6f0] sm:p-6 lg:p-8">
      <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">Üretim Geçmişi</h1>
          <p className="max-w-xl text-sm leading-6 text-zinc-500">
            Neurovia üzerinden üretilen tüm görsellerin arşivi.
          </p>
        </div>
        <div className="w-fit rounded-full border border-white/5 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-500">
          Toplam: {generations.length} Üretim
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : generations.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/5 px-6 py-16 text-center">
          <ImageIcon size={48} className="mb-4 text-zinc-700" />
          <p className="text-zinc-500">Henüz bir üretim yapılmadı.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {generations.map((gen) => (
            <div
              key={gen.id}
              className="group overflow-hidden rounded-2xl border border-white/5 bg-black/40 transition-all hover:border-blue-500/30"
            >
              <button
                onClick={() => setSelected(gen)}
                className="block aspect-square w-full overflow-hidden bg-zinc-900 text-left"
                aria-label="Üretim detayını aç"
              >
                <img
                  src={gen.image_url}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>

              <div className="p-3 sm:p-4">
                <div className="mb-2 flex items-center gap-2 text-[10px] text-zinc-500">
                  <Calendar size={10} />
                  {new Date(gen.created_at).toLocaleDateString('tr-TR')}
                </div>
                <p className="mb-3 line-clamp-2 min-h-8 text-[10px] italic text-white/70">"{gen.prompt}"</p>

                <div className="flex gap-2">
                  <a
                    href={gen.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center rounded-lg bg-white/5 p-3 text-zinc-400 transition-colors hover:bg-white/10"
                    aria-label="Görseli yeni sekmede aç"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    onClick={() => deleteItem(gen.id)}
                    className="rounded-lg bg-red-500/10 p-3 text-red-500 transition-colors hover:bg-red-500/20"
                    aria-label="Üretimi sil"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
          <button
            onClick={() => setSelected(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
            aria-label="Detayı kapat"
          >
            <X size={18} />
          </button>

          <div className="grid max-h-[88dvh] w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d11] shadow-2xl shadow-black/50 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="flex min-h-[300px] items-center justify-center bg-black p-3 sm:p-5">
              <img src={selected.image_url} className="max-h-[72dvh] max-w-full object-contain" alt="Üretim detay görseli" />
            </div>

            <aside className="flex flex-col gap-5 border-t border-white/10 p-5 lg:border-l lg:border-t-0">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Prompt</p>
                <p className="text-sm leading-6 text-zinc-200">{selected.prompt || 'Prompt kaydı yok.'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="mb-1 text-[10px] uppercase text-zinc-500">Oran</p>
                  <strong>{selected.ratio || '-'}</strong>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="mb-1 text-[10px] uppercase text-zinc-500">Kalite</p>
                  <strong>{selected.quality || '-'}</strong>
                </div>
                <div className="col-span-2 rounded-2xl bg-white/5 p-3">
                  <p className="mb-1 text-[10px] uppercase text-zinc-500">Tarih</p>
                  <strong>{new Date(selected.created_at).toLocaleString('tr-TR')}</strong>
                </div>
              </div>

              <div className="mt-auto flex gap-2">
                <a href={selected.image_url} download className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-black transition-colors hover:bg-zinc-200">
                  <Download size={14} /> İndir
                </a>
                <a href={selected.image_url} target="_blank" rel="noreferrer" className="rounded-xl bg-white/5 p-3 text-zinc-300 transition-colors hover:bg-white/10" aria-label="Yeni sekmede aç">
                  <ExternalLink size={15} />
                </a>
                <button onClick={() => deleteItem(selected.id)} className="rounded-xl bg-red-500/10 p-3 text-red-400 transition-colors hover:bg-red-500/20" aria-label="Üretimi sil">
                  <Trash2 size={15} />
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
