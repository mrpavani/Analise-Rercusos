import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { User, Lock, Mail, Shield, Loader2, CheckCircle2, AlertCircle, Save, KeyRound, Eye, EyeOff } from 'lucide-react';

interface Props {
    userSession: any;
    userProfile: { full_name: string; is_admin: boolean } | null;
    onProfileUpdate: () => void;
}

export const UserProfile: React.FC<Props> = ({ userSession, userProfile, onProfileUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [fullName, setFullName] = useState(userProfile?.full_name || '');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

    useEffect(() => {
        if (userProfile) {
            setFullName(userProfile.full_name);
        }
    }, [userProfile]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase
                .from('profiles')
                .update({ full_name: fullName })
                .eq('id', userSession?.user?.id);

            if (error) throw error;

            setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
            onProfileUpdate();
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Erro ao atualizar perfil' });
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'As senhas não coincidem.' });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;

            setMessage({ type: 'success', text: 'Senha alterada com sucesso!' });
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Erro ao alterar senha' });
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-slate-50 border-slate-200 text-slate-800 text-sm rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 block p-3.5 transition-all outline-none";
    const labelClass = "block mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] ml-1";

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">

            {/* Profile Header */}
            <div className="premium-card p-8 bg-white border border-slate-100 flex flex-col md:flex-row items-center gap-8">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-blue-200 shrink-0">
                    <User size={48} />
                </div>
                <div className="text-center md:text-left space-y-2">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">{userProfile?.full_name || 'Usuário'}</h2>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-widest">
                            <Mail size={12} /> {userSession?.user?.email}
                        </span>
                        {userProfile?.is_admin ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-widest">
                                <Shield size={12} /> Administrador
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-widest">
                                <User size={12} /> Visualizador
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-2xl text-sm font-semibold animate-in zoom-in-95 duration-200 flex items-start gap-3 shadow-sm ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
                    }`}>
                    {message.type === 'success' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Personal Info Form */}
                <div className="premium-card p-8 bg-white border border-slate-100 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                            <User size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">Dados Pessoais</h3>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        <div>
                            <label className={labelClass}>Email (Não editável)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={userSession?.user?.email || ''}
                                    disabled
                                    className={`${inputClass} pl-11 bg-slate-100 text-slate-400 cursor-not-allowed border-transparent shadow-none`}
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Nome Completo</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className={`${inputClass} pl-11 shadow-inner`}
                                    placeholder="Seu nome"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-slate-900 hover:bg-black text-white font-bold rounded-2xl transition-all shadow-xl shadow-slate-200 active:scale-95 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Save size={18} />}
                            Salvar Alterações
                        </button>
                    </form>
                </div>

                {/* Password Management */}
                <div className="premium-card p-8 bg-white border border-slate-100 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                            <KeyRound size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">Segurança</h3>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-6">
                        <div>
                            <label className={labelClass}>Nova Senha</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className={`${inputClass} pl-11 pr-12 shadow-inner`}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-indigo-500 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Confirmar Nova Senha</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={`${inputClass} pl-11 shadow-inner`}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-200 active:scale-95 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Lock size={18} />}
                            Atualizar Senha
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};
