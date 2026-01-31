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
        <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4 font-inter text-slate-800">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-slate-100 animate-fade-in">

                <button
                    onClick={mode === 'forgot' ? toggleMode : onBack}
                    className="mb-8 flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
                >
                    <ChevronLeft size={16} /> {mode === 'forgot' ? 'Voltar para login' : 'Voltar para o início'}
                </button>

                <div className="text-center mb-8">
                    <div className="mx-auto w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-200 mb-6">
                        {mode === 'signin' ? <Lock className="text-white w-7 h-7" /> : <Mail className="text-white w-7 h-7" />}
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {mode === 'signin' ? 'Acesso Restrito' : 'Recuperar Senha'}
                    </h1>
                    <p className="text-slate-500 mt-2 text-sm leading-relaxed">
                        {mode === 'signin'
                            ? 'Entre com suas credenciais de administrador.'
                            : 'Informe seu e-mail para receber um link de recuperação.'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-5">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-1.5 ml-1">E-mail Corporativo</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-blue-500 text-slate-400">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-800 font-medium placeholder:text-slate-400 shadow-inner"
                                placeholder="seu@email.com"
                                required
                            />
                        </div>
                    </div>

                    {mode === 'signin' && (
                        <div>
                            <div className="flex justify-between items-center mb-1.5 ml-1">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em]">Senha de Acesso</label>
                                <button
                                    type="button"
                                    onClick={toggleMode}
                                    className="text-[10px] font-bold text-blue-600 hover:underline uppercase tracking-wider"
                                >
                                    Esqueceu a senha?
                                </button>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-blue-500 text-slate-400">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-800 font-medium placeholder:text-slate-400 shadow-inner"
                                    placeholder="••••••••"
                                    required={mode === 'signin'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-500 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    )}

                    {message && (
                        <div className={`p-4 rounded-2xl text-sm font-semibold animate-in zoom-in-95 duration-200 flex items-start gap-3 ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
                            }`}>
                            {message.type === 'success' && <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
                            {message.text}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center py-4 px-6 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-200 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed text-sm group"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin h-5 w-5" />
                        ) : (
                            <span className="flex items-center gap-2">
                                {mode === 'signin' ? 'Entrar no Sistema' : 'Enviar Link de Recuperação'}
                                {mode === 'signin' ? <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /> : <Send size={18} />}
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">
                        {mode === 'signin'
                            ? 'Acesso restrito a colaboradores autorizados.'
                            : 'Verifique sua caixa de entrada após o envio.'}
                    </p>
                </div>
            </div>
        </div>
    );
};
