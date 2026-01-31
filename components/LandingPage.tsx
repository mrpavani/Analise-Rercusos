import React from 'react';
import { Calculator, ArrowRight, Zap, PlayCircle, ShieldCheck, Globe, Star, Users, BarChart3, Briefcase, Check, MessageCircle } from 'lucide-react';

interface Props {
    onAdminClick: () => void;
}

export const LandingPage: React.FC<Props> = ({ onAdminClick }) => {
    return (
        <div className="min-h-screen bg-white font-inter selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">

            {/* Dynamic Background Elements */}
            <div className="fixed inset-0 pointer-events-none -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-50/50 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-50/40 rounded-full blur-[120px]"></div>
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-white/70 border-b border-slate-100/80 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-2.5 group cursor-default">
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2 rounded-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                            <Calculator className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-black text-slate-900 tracking-tighter italic">Simu<span className="text-blue-600 non-italic">Price</span></span>
                    </div>

                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">Funcionalidades</a>
                        <a href="#about" className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">Sobre</a>
                        <button
                            onClick={onAdminClick}
                            className="px-6 py-2.5 bg-slate-900 border border-slate-800 text-white text-sm font-bold rounded-xl hover:bg-black transition-all shadow-md active:scale-95"
                        >
                            Acesso Admin
                        </button>
                    </div>

                    <button onClick={onAdminClick} className="md:hidden text-slate-900 p-2">
                        <ArrowRight size={20} />
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-24 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                        <div className="lg:w-1/2 text-center lg:text-left space-y-8 relative z-10">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[11px] font-bold uppercase tracking-[0.2em] mb-4 animate-fade-in shadow-sm">
                                <Zap size={14} className="fill-blue-600" /> A nova era da precificação
                            </div>

                            <h1 className="text-4xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[0.95] animate-slide-up">
                                Domine seus <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Custos & Margens</span> com Inteligência
                            </h1>

                            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0 animate-fade-in delay-200">
                                A plataforma definitiva para empresas de tecnologia simularem squads, gerenciarem alocações e garantirem a rentabilidade de cada projeto em segundos.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 animate-fade-in delay-300">
                                <button
                                    onClick={onAdminClick}
                                    className="w-full sm:w-auto px-10 py-5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl font-black text-lg transition-all shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 group"
                                >
                                    Começar agora <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>

                            {/* Trust Indicators */}
                            <div className="pt-12 grid grid-cols-3 gap-8 grayscale opacity-40 animate-fade-in delay-500">
                                <div className="h-8 bg-slate-200 rounded-lg w-full"></div>
                                <div className="h-8 bg-slate-200 rounded-lg w-full"></div>
                                <div className="h-8 bg-slate-200 rounded-lg w-full"></div>
                            </div>
                        </div>

                        <div className="lg:w-1/2 relative group animate-float">
                            <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-[4rem] blur-3xl opacity-50 transition-opacity group-hover:opacity-70"></div>
                            <div className="relative bg-white p-2 rounded-[3.5rem] shadow-2xl border border-slate-100 overflow-hidden">
                                <img
                                    src="/assets/hero_main.png"
                                    alt="SimuPrice Analytics Hub"
                                    className="w-full h-auto rounded-[3rem] object-cover"
                                />
                            </div>

                            {/* Floating Micro-Cards */}
                            <div className="absolute -top-10 right-0 md:-right-12 bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-4 animate-bounce-slow max-w-[80%] sm:max-w-none">
                                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                                    <BarChart3 size={24} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Margem Atual</p>
                                    <p className="text-xl font-black text-slate-900">+32.4%</p>
                                </div>
                            </div>

                            <div className="absolute -bottom-6 left-0 md:-left-12 bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-4 animate-bounce-delayed max-w-[80%] sm:max-w-none">
                                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                                    <Users size={24} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Time Ativo</p>
                                    <p className="text-xl font-black text-slate-900">18 Profissionais</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-32 px-6 bg-slate-50/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20 space-y-4">
                        <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em]">O que fazemos</h4>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">Funcionalidades de <span className="italic">Nível Enterprise</span></h2>
                        <p className="text-slate-500 font-medium max-w-2xl mx-auto text-lg">Desenvolvido por quem entende as dores da gestão de serviços profissionais.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

                        {/* Card 1 */}
                        <div className="group bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all border border-slate-100 flex flex-col items-center text-center">
                            <div className="mb-8 relative">
                                <div className="absolute -inset-4 bg-blue-100 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <img src="/assets/feature_squad.png" alt="Montagem de Squad" className="w-40 h-40 relative group-hover:scale-110 transition-transform" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-4">Montagem de Squad</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                Monte times personalizados em segundos. Visualize instantaneamente o custo por hora, mês e impacto tributário.
                            </p>
                        </div>

                        {/* Card 2 */}
                        <div className="group bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 hover:scale-[1.02] transition-all flex flex-col items-center text-center">
                            <div className="mb-8 relative">
                                <div className="absolute -inset-4 bg-blue-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <img src="/assets/feature_chart.png" alt="Finance Analytics" className="w-40 h-40 relative group-hover:scale-110 transition-transform" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-4">Análise Financeira</h3>
                            <p className="text-slate-400 font-medium leading-relaxed">
                                Ajuste impostos, overhead e margem de lucro em tempo real. Saiba exatamente quanto cobrar para ter lucro real.
                            </p>
                        </div>

                        {/* Card 3 */}
                        <div className="group bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all border border-slate-100 flex flex-col items-center text-center">
                            <div className="mb-8 relative flex items-center justify-center p-8 bg-slate-50 rounded-full">
                                <Briefcase size={80} className="text-blue-600 group-hover:rotate-12 transition-transform" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 mb-4">Simulador Total</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                Combine recursos internos e externos. Crie propostas comerciais sólidas baseadas em dados concretos de custo.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16 space-y-4">
                        <h4 className="text-xs font-black text-blue-600 uppercase tracking-[0.3em]">Planos e Preços</h4>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">Investimento <span className="italic">Inteligente</span></h2>
                        <p className="text-slate-500 font-medium max-w-2xl mx-auto text-lg">Escolha o plano ideal para escalar sua operação com previsibilidade.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Plan 1 */}
                        <div className="p-8 rounded-[2rem] border border-slate-100 bg-slate-50 hover:shadow-xl transition-all hover:-translate-y-1 relative group">
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Starter</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-3xl font-black text-slate-900">R$ 297</span>
                                <span className="text-sm font-bold text-slate-500">/mês</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    Até 5 Projetos
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    Simulador Básico
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    Exportação em PDF
                                </li>
                            </ul>
                            <button onClick={onAdminClick} className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-900 font-bold hover:border-blue-600 hover:text-blue-600 transition-colors">
                                Começar Grátis
                            </button>
                        </div>

                        {/* Plan 2 - Featured */}
                        <div className="p-8 rounded-[2rem] border-2 border-blue-500 bg-white shadow-2xl relative transform md:-translate-y-4">
                            <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-[1.8rem] uppercase tracking-wider">
                                Mais Popular
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Professional</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-3xl font-black text-slate-900">R$ 597</span>
                                <span className="text-sm font-bold text-slate-500">/mês</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                    <div className="bg-blue-600 p-1 rounded-full"><Check size={12} className="text-white" /></div>
                                    Projetos Ilimitados
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                    <div className="bg-blue-600 p-1 rounded-full"><Check size={12} className="text-white" /></div>
                                    Análise Avançada de Margem
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                    <div className="bg-blue-600 p-1 rounded-full"><Check size={12} className="text-white" /></div>
                                    Gestão de Squads Completa
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                    <div className="bg-blue-600 p-1 rounded-full"><Check size={12} className="text-white" /></div>
                                    Suporte Prioritário
                                </li>
                            </ul>
                            <button onClick={onAdminClick} className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95">
                                Assinar Agora
                            </button>
                        </div>

                        {/* Plan 3 */}
                        <div className="p-8 rounded-[2rem] border border-slate-100 bg-slate-50 hover:shadow-xl transition-all hover:-translate-y-1 relative group">
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Enterprise</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-3xl font-black text-slate-900">Sob Consulta</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    Tudo do Professional
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    API Dedicada
                                </li>
                                <li className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                    <div className="bg-blue-100 p-1 rounded-full"><Check size={12} className="text-blue-600" /></div>
                                    Onboarding Personalizado
                                </li>
                            </ul>
                            <button onClick={onAdminClick} className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-900 font-bold hover:border-blue-600 hover:text-blue-600 transition-colors">
                                Falar com Vendas
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Security & Efficiency Section */}
            <section id="about" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-gradient-to-br from-blue-700 to-indigo-900 rounded-[3rem] p-10 md:p-20 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-[40%] h-full bg-white/5 skew-x-[-20deg] translate-x-1/2"></div>

                        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16">
                            <div className="lg:w-1/2 space-y-8">
                                <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
                                    Privacidade e <br />
                                    <span className="text-blue-300 italic">Alta Performance</span>
                                </h2>
                                <div className="space-y-6">
                                    <div className="flex gap-5">
                                        <div className="bg-white/10 p-3 rounded-2xl border border-white/10 h-fit">
                                            <ShieldCheck size={28} className="text-blue-300" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold mb-2">Acesso Restrito</h4>
                                            <p className="text-blue-100/70 font-medium tracking-wide">Apenas administradores aprovados podem gerenciar os dados sensíveis da sua empresa.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-5">
                                        <div className="bg-white/10 p-3 rounded-2xl border border-white/10 h-fit">
                                            <Globe size={28} className="text-blue-300" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold mb-2">Infraestrutura em Nuvem</h4>
                                            <p className="text-blue-100/70 font-medium tracking-wide">Dados sincronizados em tempo real com segurança de nível bancário via Supabase.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:w-1/2 w-full">
                                <div className="premium-card p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] space-y-6">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-black uppercase tracking-widest text-blue-300">Quick Stats</span>
                                        <span className="text-xs font-bold bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30">Auto-Update</span>
                                    </div>
                                    <div className="space-y-4">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="h-12 bg-white/5 rounded-2xl flex items-center px-6 gap-4">
                                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                                    <div className="h-full bg-blue-400 w-3/4 rounded-full"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-4 flex justify-center">
                                        <button
                                            onClick={onAdminClick}
                                            className="bg-white text-slate-900 px-8 py-3 rounded-xl font-black text-sm hover:bg-blue-50 transition-colors"
                                        >
                                            Registrar Unidade Admin
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 border-t border-slate-100 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-slate-900 p-2 rounded-xl">
                            <Calculator className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-black text-slate-900 tracking-tighter italic">Simu<span className="text-blue-600 non-italic">Price</span></span>
                    </div>

                    <div className="flex gap-10 text-sm font-bold text-slate-400">
                        <a href="#" className="hover:text-slate-900 transition-colors">Termos de Uso</a>
                        <a href="#" className="hover:text-slate-900 transition-colors">Privacidade</a>
                        <a href="#" className="hover:text-slate-900 transition-colors">Suporte</a>
                    </div>

                    <p className="text-sm font-bold text-slate-300">© 2026 Crafted with precision.</p>
                </div>
            </footer>

            {/* WhatsApp Floating Button */}
            <a
                href="https://wa.me/5511999999999" // Replace with actual number
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg hover:shadow-green-500/30 transition-all hover:scale-110 active:scale-95 animate-bounce-slow"
                aria-label="Fale conosco no WhatsApp"
            >
                <MessageCircle size={28} fill="white" className="text-white" />
            </a>

        </div >
    );
};
