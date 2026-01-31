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
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Meus Projetos</h1>
                        <p className="text-slate-500">Selecione um projeto para continuar ou crie um novo</p>
                    </div>
                    <button
                        onClick={() => supabase.auth.signOut()}
                        className="text-sm font-medium text-slate-500 hover:text-red-600 transition-colors"
                    >
                        Sair
                    </button>
                </div>

                {/* Draft Mode Option */}
                {onStartDraft && (
                    <div className="mb-8">
                        <button
                            onClick={onStartDraft}
                            className="w-full sm:w-auto flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Zap size={24} className="text-white" fill="currentColor" />
                            </div>
                            <div className="text-left">
                                <span className="block text-sm opacity-90 font-medium">Não quer criar um projeto agora?</span>
                                <span className="block text-lg">Começar Simulação Rápida</span>
                            </div>
                        </button>
                    </div>
                )}

                {/* Create Project Card */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-8">
                    <form onSubmit={handleCreateProject} className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Novo Projeto</label>
                            <input
                                type="text"
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                                placeholder="Ex: Análise Q1 2024"
                                className="block w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={creating || !newProjectName.trim()}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {creating ? <Loader2 className="animate-spin h-5 w-5" /> : <Plus size={20} />}
                            Criar
                        </button>
                    </form>
                    {createError && <p className="text-red-500 text-sm mt-2">{createError}</p>}
                </div>

                {/* Project List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <div
                            key={project.id}
                            onClick={() => onSelectProject(project.id, project.name)}
                            className="group bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer relative"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="bg-blue-50 p-3 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <FolderOpen className="text-blue-600 h-6 w-6" />
                                </div>
                                <button
                                    onClick={(e) => handleDeleteProject(project.id, e)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    title="Excluir projeto"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <h3 className="font-bold text-lg text-slate-800 mb-1 group-hover:text-blue-700 transition-colors">
                                {project.name}
                            </h3>
                            <p className="text-xs text-slate-400">
                                Criado em {new Date(project.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    ))}

                    {projects.length === 0 && (
                        <div className="col-span-full text-center py-12 text-slate-400 bg-slate-50/50 rounded-xl border-2 border-dashed border-slate-200">
                            <p>Nenhum projeto encontrado. Crie um para começar.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
