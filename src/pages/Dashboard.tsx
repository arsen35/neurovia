import { useState } from 'react';
import { Upload, Wand2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Dashboard = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return alert("Lütfen bir dosya seçin!");
        setIsGenerating(true);

        try {
            // 1. Storage'a yükle
            const { data, error } = await supabase.storage
                .from('generations')
                .upload(`${Date.now()}_${file.name}`, file);

            if (error) throw error;

            // 2. Public URL'i al
            const { data: publicUrlData } = supabase.storage
                .from('generations')
                .getPublicUrl(data.path);

            // 3. Veritabanına kaydet
            const { error: dbError } = await supabase
                .from('generations')
                .insert([{
                    image_url: publicUrlData.publicUrl,
                    prompt: 'User uploaded image',
                    // user_id'yi şimdilik boş bırakıyoruz (RLS kapalıysa hata vermez)
                }]);

            if (dbError) throw dbError;

            alert("Başarılı! Veritabanına işlendi.");
        } catch (err: any) {
            alert("Hata oluştu: " + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Üretim Merkezi</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <label className="md:col-span-2 border-2 border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400">
                    <Upload className="text-blue-600 mb-4" size={32} />
                    <p className="text-sm text-gray-500">{file ? file.name : "Görsel seçmek için tıkla"}</p>
                    <input type="file" className="hidden" onChange={handleFileChange} />
                </label>

                <div className="bg-white border p-6 rounded-2xl shadow-sm">
                    <button
                        onClick={handleUpload}
                        disabled={isGenerating}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all"
                    >
                        {isGenerating ? "İşleniyor..." : <><Wand2 size={18} /> Üretimi Başlat</>}
                    </button>
                </div>
            </div>
        </div>
    );
};