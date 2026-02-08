import React, { useState } from 'react';
import { supabase } from '../services/supabase';
import { Mail, Lock, Loader2, ArrowRight, ChevronLeft, Send, CheckCircle2, Eye, EyeOff } from 'lucide-react';

interface Props {
    onBack: () => void;
}

export const Auth: React.FC<Props> = ({ onBack }) => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (mode === 'signin') {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            } else {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/#reset-password`,
                });
                if (error) throw error;
                setMessage({ type: 'success', text: 'Instruções de recuperação enviadas para seu e-mail.' });
            }
        } catch (error: any) {
            const errorMsg = mode === 'signin'
                ? (error.message === 'Invalid login credentials' ? 'Credenciais inválidas. Verifique seu email e senha.' : error.message)
                : (error.message || 'Erro ao enviar e-mail de recuperação');
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setMode(mode === 'signin' ? 'forgot' : 'signin');
        setMessage(null);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC] p-4 font-sans text-slate-900 selection:bg-[#FF4500]/10 selection:text-[#FF4500]">
            <div className="w-full max-w-md bg-white rounded-[32px] shadow-premium p-10 border border-white animate-fluid-reveal">

                <button
                    onClick={mode === 'forgot' ? toggleMode : onBack}
                    className="mb-10 flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-slate-900 transition-all uppercase tracking-[0.2em]"
                >
                    <ChevronLeft size={16} strokeWidth={2.5} /> {mode === 'forgot' ? 'Voltar para login' : 'Voltar para o início'}
                </button>

                <div className="text-center mb-10">
                    <div className="mx-auto w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center shadow-premium mb-8 relative">
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#FF4500] to-orange-400 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl"></div>
                        {mode === 'signin' ? <Lock className="text-white w-7 h-7 relative z-10" strokeWidth={1.5} /> : <Mail className="text-white w-7 h-7 relative z-10" strokeWidth={1.5} />}
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {mode === 'signin' ? 'Acesso Restrito' : 'Recuperar Senha'}
                    </h1>
                    <p className="text-slate-500 mt-3 text-sm font-medium leading-relaxed">
                        {mode === 'signin'
                            ? 'Entre com suas credenciais de administrador para acessar o painel.'
                            : 'Informe seu e-mail corporativo para receber instruções de recuperação.'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">E-mail Corporativo</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#FF4500] text-slate-300">
                                <Mail size={20} strokeWidth={1.5} />
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-12 pr-4 py-4 bg-slate-50/50 border border-slate-100 rounded-[20px] focus:bg-white focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-300 shadow-inner"
                                placeholder="ex: marcos@empresa.com"
                                required
                            />
                        </div>
                    </div>

                    {mode === 'signin' && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Senha de Acesso</label>
                                <button
                                    type="button"
                                    onClick={toggleMode}
                                    className="text-[10px] font-bold text-[#FF4500] hover:text-[#FF4500]/80 transition-colors uppercase tracking-widest"
                                >
                                    Esqueceu?
                                </button>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#FF4500] text-slate-300">
                                    <Lock size={20} strokeWidth={1.5} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-12 pr-12 py-4 bg-slate-50/50 border border-slate-100 rounded-[20px] focus:bg-white focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-300 shadow-inner"
                                    placeholder="••••••••"
                                    required={mode === 'signin'}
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
                    )}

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
                                {mode === 'signin' ? 'Entrar no Sistema' : 'Recuperar Acesso'}
                                {mode === 'signin' ? <ArrowRight size={20} strokeWidth={2.5} /> : <Send size={20} strokeWidth={2.5} />}
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em] leading-relaxed">
                        {mode === 'signin'
                            ? 'Tecnologia para decisão baseada em dados.'
                            : 'Enviaremos um link seguro para alteração de senha.'}
                    </p>
                </div>
            </div>
        </div>
    );
};
