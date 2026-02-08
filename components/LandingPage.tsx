import React from 'react';
import { Calculator, ArrowRight, Zap, BarChart3, Briefcase, Check, MessageCircle, ShieldCheck, Globe, ChevronRight, Users } from 'lucide-react';

interface Props {
    onAdminClick: () => void;
}

export const LandingPage: React.FC<Props> = ({ onAdminClick }) => {
    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-[#FF4500]/30 selection:text-[#FF4500] overflow-x-hidden">

            {/* Navigation - Modern Glass */}
            <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-7xl z-50">
                <div className="bg-white/80 backdrop-blur-lg border border-white/40 shadow-premium rounded-2xl px-8 py-4 flex justify-between items-center translate-y-[-10px] animate-fluid-reveal" style={{ animationDelay: '0.1s' }}>
                    <div className="flex items-center gap-3">
                        <div className="bg-[#FF4500] p-2 rounded-xl shadow-lg shadow-orange-200">
                            <Calculator className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-900 tracking-tight">Simu<span className="text-[#FF4500]">Price</span></span>
                    </div>

                    <div className="hidden md:flex items-center gap-10">
                        <a href="#features" className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-widest">Funcionalidades</a>
                        <a href="#about" className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-widest">Sobre</a>
                        <button
                            onClick={onAdminClick}
                            className="btn-premium py-2 px-6"
                        >
                            Acesso Admin
                        </button>
                    </div>

                    <button onClick={onAdminClick} className="md:hidden text-slate-900 p-2 bg-slate-100 rounded-xl">
                        <ArrowRight size={20} />
                    </button>
                </div>
            </nav>

            {/* Hero Section - Modern Premium */}
            <section className="relative pt-52 pb-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">

                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-50 border border-orange-100 rounded-full text-[#FF4500] text-[10px] font-black uppercase tracking-[0.2em] animate-fluid-reveal">
                            <Zap size={12} className="fill-[#FF4500]" /> Nova Versão 2.4 Disponível
                        </div>

                        <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tight leading-[0.95] animate-fluid-reveal" style={{ animationDelay: '0.1s' }}>
                            Precificação <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900">de Squads</span> <br />
                            <span className="text-[#FF4500]">em Segundos.</span>
                        </h1>

                        <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl animate-fluid-reveal" style={{ animationDelay: '0.2s' }}>
                            A ferramenta definitiva para consultorias e agências dominarem <br className="hidden md:block" />
                            seus custos e garantirem margens <span className="text-slate-900 font-bold">100% precisas.</span>
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 animate-fluid-reveal" style={{ animationDelay: '0.3s' }}>
                            <button
                                onClick={onAdminClick}
                                className="btn-premium px-10 py-5 text-lg group"
                            >
                                Iniciar agora <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                                className="btn-secondary-modern px-10 py-5 text-lg border border-slate-200 hover:bg-slate-50 rounded-xl"
                            >
                                Ver detalhes
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section - Clean Cards */}
            <section id="features" className="py-32 px-6 bg-white border-t border-slate-100">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-20">
                        <div className="space-y-4">
                            <p className="text-[#FF4500] font-black uppercase tracking-[0.3em] text-[10px]">Capacidades</p>
                            <h2 className="text-5xl font-extrabold text-slate-900 tracking-tight">O que você pode fazer.</h2>
                        </div>
                        <p className="max-w-md text-slate-500 font-medium text-lg leading-relaxed">
                            Construímos as ferramentas necessárias para que você nunca mais perca dinheiro em um projeto mal precificado.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Users className="text-blue-500" />,
                                title: "Squad Building",
                                desc: "Monte times completos com diferentes cargos, senioridades e alocações dinâmicas."
                            },
                            {
                                icon: <BarChart3 className="text-[#FF4500]" />,
                                title: "Simulação de IO",
                                desc: "Visualize impostos, impostos de nota e cálculos de margem líquida em tempo real."
                            },
                            {
                                icon: <Briefcase className="text-emerald-500" />,
                                title: "Gestão de Rate",
                                desc: "Defina taxas padrão por cargo e ajuste conforme a complexidade de cada projeto."
                            }
                        ].map((f, i) => (
                            <div key={i} className="modern-card p-10 hover:border-[#FF4500]/30 group">
                                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                                    {f.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{f.title}</h3>
                                <p className="text-slate-500 leading-relaxed font-medium">
                                    {f.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer - Minimal Modern */}
            <footer className="py-20 px-6 bg-slate-900 border-t border-slate-800 text-white">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="bg-[#FF4500] p-2 rounded-xl">
                                    <Calculator className="h-5 w-5 text-white" />
                                </div>
                                <span className="text-xl font-bold text-white tracking-tight">Simu<span className="text-[#FF4500]">Price</span></span>
                            </div>
                            <p className="max-w-xs text-slate-400 font-medium">
                                Precisão técnica para quem leva negócios a sério.
                            </p>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between gap-4">
                        <p className="text-sm font-bold text-slate-500">© 2026 SIMUPRICE. TODOS OS DIREITOS RESERVADOS.</p>
                        <div className="flex gap-6">
                            <Globe size={18} className="text-slate-500 cursor-pointer hover:text-[#FF4500] transition-all" />
                            <MessageCircle size={18} className="text-slate-500 cursor-pointer hover:text-[#FF4500] transition-all" />
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};
