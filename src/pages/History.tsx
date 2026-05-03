import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Calendar, Image as ImageIcon, Download, Trash2, ExternalLink } from 'lucide-react';

export const History = () => {
  const [generations, setGenerations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) setGenerations(data);
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, []);

  const deleteItem = async (id: string) => {
    if (!confirm('Bu üretimi silmek istediğinize emin misiniz?')) return;
    const { error } = await supabase.from('generations').delete().eq('id', id);
    if (!error) fetchHistory();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#e8e6f0] p-8">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Üretim Geçmişi</h1>
          <p className="text-zinc-500 text-sm">Neurovia üzerinden üretilen tüm görsellerin arşivi.</p>
        </div>
        <div className="text-zinc-500 text-xs font-medium border border-white/5 px-4 py-2 rounded-full bg-white/5">
          Toplam: {generations.length} Üretim
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse" />)}
        </div>
      ) : generations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 panel bg-white/5 rounded-3xl border border-dashed border-white/10">
          <ImageIcon size={48} className="text-zinc-700 mb-4" />
          <p className="text-zinc-500">Henüz bir üretim yapılmadı.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {generations.map((gen) => (
            <div key={gen.id} className="group relative panel bg-black/40 border border-white/5 rounded-2xl overflow-hidden transition-all hover:border-blue-500/30">
              <div className="aspect-square overflow-hidden bg-zinc-900">
                <img src={gen.image_url} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              </div>
              
              <div className="p-4 bg-gradient-to-t from-black to-transparent">
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 mb-2">
                  <Calendar size={10} />
                  {new Date(gen.created_at).toLocaleDateString('tr-TR')}
                </div>
                <p className="text-[10px] text-white/70 line-clamp-2 italic mb-3">"{gen.prompt}"</p>
                
                <div className="flex gap-2">
                  <a href={gen.image_url} target="_blank" className="flex-1 bg-white/5 hover:bg-white/10 p-2 rounded-lg flex items-center justify-center transition-colors text-zinc-400">
                    <ExternalLink size={14} />
                  </a>
                  <button onClick={() => deleteItem(gen.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};