import React, { useState } from 'react';
import { X, Save, Loader2 } from 'lucide-react';

interface SaveProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string) => Promise<void>;
}

export const SaveProjectModal: React.FC<SaveProjectModalProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setLoading(true);
        try {
            await onSave(name);
            onClose();
        } catch (error) {
            console.error('Error saving project:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-all"
                onClick={onClose}
            />

            <div className="relative bg-white rounded-3xl shadow-premium max-w-md w-full p-10 animate-in zoom-in-95 duration-300 border border-white/20">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                >
                    <X size={20} strokeWidth={1.5} />
                </button>

                <div className="flex items-center gap-3 mb-2">
                    <div className="w-1.5 h-6 bg-[#FF4500] rounded-full"></div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                        Salvar Projeto
                    </h3>
                </div>
                <p className="text-slate-500 mb-8 text-sm font-medium leading-relaxed">
                    Personalize o nome do seu projeto para organizá-lo em sua biblioteca e acessá-lo futuramente.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                            Nome do Projeto
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Squad de Desenvolvimento Q3"
                            className="w-full px-4 py-3.5 border border-slate-200 rounded-xl focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 outline-none transition-all placeholder:text-slate-300 font-medium"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl transition-all active:scale-[0.98] text-sm uppercase tracking-wider border border-slate-100"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !name.trim()}
                            className="btn-premium flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl shadow-premium"
                        >
                            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            Salvar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
