import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Plus, FolderOpen, Loader2, Trash2, Zap } from 'lucide-react';

interface Project {
    id: string;
    name: string;
    created_at: string;
}

interface ProjectSelectorProps {
    onSelectProject: (projectId: string, projectName: string) => void;
    userId: string;
    onStartDraft?: () => void;
}

export const ProjectSelector: React.FC<ProjectSelectorProps> = ({ onSelectProject, userId, onStartDraft }) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');
    const [createError, setCreateError] = useState('');

    useEffect(() => {
        fetchProjects();
    }, [userId]);

    const fetchProjects = async () => {
        try {
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProjects(data || []);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProjectName.trim()) return;

        setCreating(true);
        setCreateError('');

        try {
            const { data, error } = await supabase
                .from('projects')
                .insert([{ user_id: userId, name: newProjectName }])
                .select()
                .single();

            if (error) throw error;

            if (data) {
                setProjects([data, ...projects]);
                setNewProjectName('');
                // Automatically select the new project to start working
                onSelectProject(data.id, data.name);
            }
        } catch (error: any) {
            console.error('Error creating project:', error);
            setCreateError(error.message || 'Erro ao criar projeto');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm('Tem certeza? Isso apagará todos os dados deste projeto.')) return;

        try {
            const { error } = await supabase.from('projects').delete().eq('id', id);
            if (error) throw error;
            setProjects(projects.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting project:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin text-[#FF4500] h-10 w-10" strokeWidth={1.5} />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Carregando Projetos</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 sm:p-12 font-sans selection:bg-[#FF4500]/10 selection:text-[#FF4500]">
            <div className="max-w-5xl mx-auto space-y-12 animate-fluid-reveal">

                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-1.5 h-6 bg-[#FF4500] rounded-full"></div>
                            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Meus Projetos</h1>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">Selecione um projeto para continuar ou crie um novo planejamento.</p>
                    </div>
                    <button
                        onClick={() => supabase.auth.signOut()}
                        className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-all py-2 px-4 rounded-xl hover:bg-red-50"
                    >
                        Sair da Conta
                    </button>
                </div>

                {/* Draft Mode Option (Featured) */}
                {onStartDraft && (
                    <div className="relative group overflow-hidden rounded-3xl">
                        <div className="absolute inset-0 bg-gradient-to-r from-[#FF4500] to-orange-400 opacity-90 group-hover:scale-105 transition-transform duration-700"></div>
                        <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                            <Zap size={240} strokeWidth={1} />
                        </div>

                        <button
                            onClick={onStartDraft}
                            className="relative w-full p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-8 text-white"
                        >
                            <div className="flex items-center gap-6">
                                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm shadow-xl ring-1 ring-white/30">
                                    <Zap size={32} className="text-white" fill="currentColor" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-1">Simulação Rápida</h3>
                                    <p className="text-white/80 text-sm font-medium">Inicie uma análise temporária sem necessidade de salvar.</p>
                                </div>
                            </div>
                            <div className="whitespace-nowrap flex items-center gap-3 px-6 py-3 bg-white text-[#FF4500] rounded-2xl font-bold shadow-2xl group-hover:translate-x-1 transition-transform">
                                Começar Agora
                                <Plus size={18} strokeWidth={3} />
                            </div>
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Create New Project Form */}
                    <div className="lg:col-span-1">
                        <div className="modern-card p-8 bg-white sticky top-12 border-slate-100 shadow-premium">
                            <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <div className="p-1 px-2 bg-slate-900 text-white rounded text-[10px] font-black transition-colors">NEW</div>
                                Criar Novo Projeto
                            </h3>
                            <form onSubmit={handleCreateProject} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nome do Projeto</label>
                                    <input
                                        type="text"
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        placeholder="Ex: Squad Growth 2025"
                                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none font-medium placeholder:text-slate-300"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={creating || !newProjectName.trim()}
                                    className="btn-premium w-full py-4 rounded-xl shadow-premium flex items-center justify-center gap-3"
                                >
                                    {creating ? <Loader2 className="animate-spin h-5 w-5" /> : <Plus size={18} strokeWidth={2.5} />}
                                    Criar Projeto
                                </button>
                                {createError && <p className="text-red-500 text-[10px] font-bold uppercase tracking-wide text-center mt-4">{createError}</p>}
                            </form>
                        </div>
                    </div>

                    {/* Project List */}
                    <div className="lg:col-span-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {projects.map((project) => (
                                <div
                                    key={project.id}
                                    onClick={() => onSelectProject(project.id, project.name)}
                                    className="modern-card group p-6 bg-white border-slate-100 shadow-sm hover:shadow-premium hover:border-[#FF4500]/20 transition-all cursor-pointer relative flex flex-col h-48"
                                >
                                    <div className="flex items-start justify-between mb-auto">
                                        <div className="p-3 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-[#FF4500]/5 group-hover:text-[#FF4500] transition-all">
                                            <FolderOpen size={24} strokeWidth={1.5} />
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteProject(project.id, e)}
                                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0"
                                            title="Excluir projeto"
                                        >
                                            <Trash2 size={18} strokeWidth={1.5} />
                                        </button>
                                    </div>
                                    <div>
                                        <h3 className="font-extrabold text-lg text-slate-900 mb-1 group-hover:text-[#FF4500] transition-colors line-clamp-1">
                                            {project.name}
                                        </h3>
                                        <div className="flex items-center gap-3 mt-2">
                                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 text-slate-400 text-[9px] font-bold uppercase tracking-widest rounded-md border border-slate-100">
                                                ID: {project.id.substring(0, 4)}
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-medium">
                                                {new Date(project.created_at).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {projects.length === 0 && (
                                <div className="col-span-full py-16 text-center modern-card bg-slate-50/50 border-dashed border-2 border-slate-200">
                                    <div className="flex flex-col items-center gap-4">
                                        <FolderOpen size={48} className="text-slate-200" strokeWidth={1} />
                                        <div className="space-y-1">
                                            <p className="text-slate-500 font-bold text-sm">Sua biblioteca está vazia</p>
                                            <p className="text-slate-400 text-xs font-medium">Crie seu primeiro projeto para começar a análise de recursos.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
