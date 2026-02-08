import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Lock, Loader2, ArrowRight, CheckCircle2, ShieldCheck, Eye, EyeOff } from 'lucide-react';

interface Props {
    onComplete: () => void;
}

export const PasswordUpdate: React.FC<Props> = ({ onComplete }) => {
    const [loading, setLoading] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: 'As senhas não coincidem.' });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;

            setMessage({ type: 'success', text: 'Senha atualizada com sucesso! Redirecionando...' });
            setTimeout(() => {
                onComplete();
            }, 2000);
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Erro ao atualizar senha' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC] p-4 font-sans text-slate-900 selection:bg-[#FF4500]/10 selection:text-[#FF4500]">
            <div className="w-full max-w-md bg-white rounded-[32px] shadow-premium p-10 border border-white animate-fluid-reveal">
                <div className="text-center mb-10">
                    <div className="mx-auto w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-premium mb-8 relative group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#FF4500] to-orange-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl"></div>
                        <ShieldCheck className="text-white w-7 h-7 relative z-10" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Nova Senha
                    </h1>
                    <p className="text-slate-500 mt-3 text-sm font-medium leading-relaxed">
                        Crie uma senha forte para garantir a segurança máxima do seu acesso ao sistema.
                    </p>
                </div>

                <form onSubmit={handleUpdate} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Senha de Acesso</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#FF4500] text-slate-300">
                                <Lock size={20} strokeWidth={1.5} />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-12 pr-12 py-4 bg-slate-50/50 border border-slate-100 rounded-[20px] focus:bg-white focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-300 shadow-inner"
                                placeholder="Crie sua nova senha"
                                required
                                minLength={6}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-[#FF4500] transition-colors"
                            >
                                {showPassword ? <EyeOff size={20} strokeWidth={1.5} /> : <Eye size={20} strokeWidth={1.5} />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Confirmar Senha</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#FF4500] text-slate-300">
                                <Lock size={20} strokeWidth={1.5} />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="block w-full pl-12 pr-12 py-4 bg-slate-50/50 border border-slate-100 rounded-[20px] focus:bg-white focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-300 shadow-inner"
                                placeholder="Confirme sua nova senha"
                                required
                                minLength={6}
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`p-5 rounded-[20px] text-sm font-bold animate-in zoom-in-95 duration-300 flex items-start gap-4 border ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            }`}>
                            {message.type === 'success' && <CheckCircle2 size={20} className="mt-0.5 shrink-0" />}
                            <span className="uppercase tracking-wide text-xs">{message.text}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-premium w-full py-4.5 rounded-[20px] shadow-premium flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin h-6 w-6" />
                        ) : (
                            <span className="flex items-center gap-3 font-extrabold uppercase tracking-widest text-sm">
                                Atualizar Credenciais <ArrowRight size={20} strokeWidth={2.5} />
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em] leading-relaxed">
                        Sua segurança é nossa prioridade.<br />Use senhas complexas e únicas.
                    </p>
                </div>
            </div>
        </div>
    );
};
