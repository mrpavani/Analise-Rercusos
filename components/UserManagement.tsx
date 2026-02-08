import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { UserPlus, Shield, Loader2, Trash2, CheckCircle2, AlertCircle, Eye, EyeOff, Lock, UserCircle, Mail, User } from 'lucide-react';

interface UserProfile {
    id: string;
    full_name: string;
    is_admin: boolean;
    email?: string;
}

export const UserManagement: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [showPassword, setShowPassword] = useState(false);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*');

            if (error) throw error;
            setUsers(data || []);
        } catch (error: any) {
            console.error('Error fetching users:', error);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            // 1. Create User in Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (authError) throw authError;

            if (authData.user && isAdmin) {
                // 2. Update profile to admin if requested
                const { error: profileError } = await supabase
                    .from('profiles')
                    .update({ is_admin: true })
                    .eq('id', authData.user.id);

                if (profileError) throw profileError;
            }

            setMessage({ type: 'success', text: 'Convite enviado! O usuário deve confirmar o e-mail para ativar a conta.' });
            setEmail('');
            setPassword('');
            setFullName('');
            setIsAdmin(false);
            fetchUsers();
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Erro ao registrar usuário' });
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 block p-3.5 transition-all outline-none";
    const labelClass = "block mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1";

    return (
        <div className="space-y-12 animate-fluid-reveal pb-20 font-sans">

            {/* Registration Form */}
            <div className="modern-card p-10 bg-white">

                <div className="flex items-center gap-5 mb-10">
                    <div className="p-3.5 bg-slate-900 rounded-2xl text-white shadow-premium">
                        <UserPlus size={24} strokeWidth={1.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Nova Credencial</h2>
                        <p className="text-slate-500 text-xs font-medium mt-0.5">Cadastre colaboradores para acesso à plataforma.</p>
                    </div>
                </div>

                <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <label className={labelClass}>Nome Completo</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <UserCircle size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className={`${inputClass} pl-11`}
                                    placeholder="NOME DO COLABORADOR"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>E-mail Corporativo</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={`${inputClass} pl-11`}
                                    placeholder="COLABORADOR@EMPRESA.COM"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="space-y-2">
                            <label className={labelClass}>Senha Provisória</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={`${inputClass} pl-11 pr-12`}
                                    placeholder="••••••••"
                                    required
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

                        <div className="flex items-center gap-4 pt-6 px-1">
                            <label className="relative inline-flex items-center cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={isAdmin}
                                    onChange={(e) => setIsAdmin(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-14 h-7 bg-slate-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF4500] shadow-inner transition-all"></div>
                                <span className="ml-4 text-[11px] font-bold text-slate-700 uppercase tracking-widest cursor-pointer group-hover:text-slate-900 transition-colors">Privilégio Administrativo</span>
                            </label>
                        </div>
                    </div>

                    <div className="md:col-span-2 pt-6">
                        {message && (
                            <div className={`p-5 rounded-2xl text-sm font-bold mb-8 flex items-start gap-4 border ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                }`}>
                                {message.type === 'success' ? <CheckCircle2 size={20} className="mt-0.5 shrink-0" /> : <AlertCircle size={20} className="mt-0.5 shrink-0" />}
                                <span className="uppercase tracking-wider text-xs">{message.text}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-premium w-full py-4 rounded-xl shadow-premium"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <UserPlus size={18} />}
                            Registrar e Enviar Convite
                        </button>
                    </div>
                </form>
            </div>

            {/* User List */}
            <div className="modern-card bg-white overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-[#FF4500] rounded-full"></div>
                        <h3 className="text-lg font-bold text-slate-900 tracking-tight">Equipe Cadastrada</h3>
                    </div>
                    <span className="px-4 py-1.5 bg-slate-50 rounded-full text-slate-500 text-[10px] font-bold uppercase tracking-widest border border-slate-100">{users.length} membros</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th className="px-8">Colaborador</th>
                                <th className="text-center">Permissão</th>
                                <th className="text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 font-bold border border-slate-100 group-hover:border-[#FF4500]/20 transition-all">
                                                {user.full_name?.charAt(0) || <User size={18} strokeWidth={1.5} />}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{user.full_name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 opacity-60">ID: {user.id.substring(0, 8)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="text-center">
                                        {user.is_admin ? (
                                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-lg">
                                                <Shield size={10} /> Admin
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-500 border border-slate-200 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                                <User size={10} /> Viewer
                                            </span>
                                        )}
                                    </td>
                                    <td className="text-center">
                                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-[9px] font-black uppercase tracking-[0.1em]">
                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                            Conta Ativa
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
