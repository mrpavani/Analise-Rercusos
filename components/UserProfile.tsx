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

    const inputClass = "w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 block p-3.5 transition-all outline-none";
    const labelClass = "block mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1";

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-fluid-reveal pb-20">

            {/* Profile Header */}
            <div className="modern-card p-10 bg-white flex flex-col md:flex-row items-center gap-10">
                <div className="w-28 h-28 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-premium shrink-0 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#FF4500] to-orange-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    <User size={56} strokeWidth={1.5} />
                </div>
                <div className="text-center md:text-left space-y-4">
                    <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{userProfile?.full_name || 'Usuário'}</h2>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 uppercase tracking-widest">
                            <Mail size={12} /> {userSession?.user?.email}
                        </span>
                        {userProfile?.is_admin ? (
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold bg-orange-50 text-[#FF4500] border border-orange-100 uppercase tracking-widest">
                                <Shield size={12} /> Administrador
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 uppercase tracking-widest">
                                <User size={12} /> Visualizador
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {message && (
                <div className={`p-5 rounded-2xl text-sm font-bold animate-fluid-reveal flex items-start gap-4 shadow-sm border ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                    {message.type === 'success' ? <CheckCircle2 size={20} className="mt-0.5 shrink-0" /> : <AlertCircle size={20} className="mt-0.5 shrink-0" />}
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                {/* Personal Info Form */}
                <div className="modern-card p-8 bg-white space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-slate-50 rounded-2xl text-slate-900 shadow-sm">
                            <User size={20} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Dados Pessoais</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Mantenha seu perfil atualizado</p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        <div className="space-y-2">
                            <label className={labelClass}>Email (Não editável)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-300">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={userSession?.user?.email || ''}
                                    disabled
                                    className={`${inputClass} pl-11 bg-slate-50 text-slate-400 cursor-not-allowed border-transparent`}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>Nome Completo</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className={`${inputClass} pl-11`}
                                    placeholder="Seu nome"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-premium w-full py-4 rounded-xl shadow-premium"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Save size={18} />}
                            Salvar Alterações
                        </button>
                    </form>
                </div>

                {/* Password Management */}
                <div className="modern-card p-8 bg-white space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-slate-50 rounded-2xl text-slate-900 shadow-sm">
                            <KeyRound size={20} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Segurança</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Altere sua senha de acesso</p>
                        </div>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-6">
                        <div className="space-y-2">
                            <label className={labelClass}>Nova Senha</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className={`${inputClass} pl-11 pr-12`}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-[#FF4500] transition-all"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>Confirmar Nova Senha</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={`${inputClass} pl-11`}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-premium w-full py-4 rounded-xl shadow-premium bg-slate-900 hover:bg-black"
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
