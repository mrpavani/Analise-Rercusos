import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from './services/supabase';
import { Auth } from './components/Auth';
import { LandingPage } from './components/LandingPage';
import { PasswordUpdate } from './components/PasswordUpdate';
import { ProjectSelector } from './components/ProjectSelector';
import { SquadBuilder } from './components/SquadBuilder';
import { FinancialSummaryPanel } from './components/FinancialSummary';
import { Configuration } from './components/Configuration';
import { RoleManager } from './components/RoleManager';
import { UserManagement } from './components/UserManagement';
import { UserProfile } from './components/UserProfile';
import { AllocationSimulator } from './components/AllocationSimulator';
import { SquadMember, PricingConfig, Role, Seniority, ContractType, RoleDefinition, AllocationItem } from './types';
import { calculateSquadFinancials } from './services/pricingEngine';
import { generateFinancialReport } from './services/PDFExport';
import {
  Users,
  Settings,
  Briefcase,
  Calculator,
  Download,
  Loader2,
  Save,
  LayoutDashboard,
  ChevronLeft,
  Menu,
  X,
  LogOut,
  FileText,
  UserCog,
  UserCircle,
  User,
  Plus,
  DollarSign,
  LineChart
} from 'lucide-react';
import { SaveProjectModal } from './components/SaveProjectModal';

const INITIAL_CONFIG: PricingConfig = {
  taxRate: 14.25,
  adminOverhead: 12,
  targetMargin: 20,
  monthlyHours: 168,
};

const DRAFT_PROJECT_ID = 'draft';

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'auth' | 'app' | 'reset-password'>('landing');
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<{ full_name: string, is_admin: boolean } | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [currentProject, setCurrentProject] = useState<{ id: string, name: string } | null>(null);

  const [squad, setSquad] = useState<SquadMember[]>([]);
  const [config, setConfig] = useState<PricingConfig>(INITIAL_CONFIG);
  const [definedRoles, setDefinedRoles] = useState<RoleDefinition[]>([]);
  const [allocationItems, setAllocationItems] = useState<AllocationItem[]>([]);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'builder' | 'simulator' | 'management' | 'profile'>('dashboard');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Auth State Listener
  useEffect(() => {
    if (window.location.hash === '#reset-password') {
      setView('reset-password');
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session && session.user && window.location.hash !== '#reset-password') {
        setView('app');
        fetchProfile(session.user.id);
        if (!currentProject) {
          setCurrentProject({ id: DRAFT_PROJECT_ID, name: 'Simulação (Rascunho)' });
        }
      }
      setLoadingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'PASSWORD_RECOVERY') {
        setView('reset-password');
      } else if (session) {
        if (view !== 'reset-password') {
          setView('app');
          if (!currentProject) {
            setCurrentProject({ id: DRAFT_PROJECT_ID, name: 'Simulação (Rascunho)' });
          }
        }
        if (session.user) {
          fetchProfile(session.user.id);
        }
      } else {
        setView('landing');
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, is_admin')
      .eq('id', userId)
      .single();

    if (data) {
      setProfile(data);
    } else if (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    if (!currentProject) return;
    loadProjectData(currentProject.id);
  }, [currentProject]);

  const loadProjectData = async (projectId: string) => {
    setLoadingData(true);
    if (projectId === DRAFT_PROJECT_ID) {
      setConfig(INITIAL_CONFIG);
      setSquad([]);
      setDefinedRoles([]);
      setAllocationItems([]);
      setLoadingData(false);
      return;
    }

    try {
      const { data: configData } = await supabase
        .from('pricing_configs')
        .select('*')
        .eq('project_id', projectId)
        .single();

      if (configData) {
        setConfig({
          taxRate: configData.tax_rate,
          adminOverhead: configData.admin_overhead,
          targetMargin: configData.target_margin,
          monthlyHours: configData.monthly_hours,
          companyLogoUrl: configData.company_logo_url
        });
      }

      const { data: squadData } = await supabase
        .from('squad_members')
        .select('*')
        .eq('project_id', projectId);

      if (squadData) {
        setSquad(squadData.map(item => ({
          id: item.id,
          squadId: item.squad_id || 'default',
          squadName: 'Squad Principal',
          role: item.role,
          specialty: item.specialty,
          seniority: item.seniority as Seniority,
          contractType: item.contract_type as ContractType,
          baseRate: item.base_rate,
          allocation: item.allocation
        })));
      }

      const { data: rolesData } = await supabase
        .from('role_definitions')
        .select('*')
        .eq('project_id', projectId);

      if (rolesData) {
        setDefinedRoles(rolesData.map(r => ({
          id: r.id,
          name: r.name,
          type: r.type,
          defaultSeniority: r.default_seniority as Seniority,
          defaultRate: r.default_rate
        })));
      }

      const { data: allocationData } = await supabase
        .from('allocation_items')
        .select('*')
        .eq('project_id', projectId);

      if (allocationData) {
        setAllocationItems(allocationData.map(item => ({
          id: item.id,
          name: item.name,
          role: item.role,
          specialty: item.specialty,
          seniority: item.seniority as Seniority,
          monthlyCost: item.monthly_cost,
          monthlyPrice: item.monthly_price
        })));
      }
    } catch (error) {
      console.error('Error loading project data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

  const saveConfig = async (projectId: string, newConfig: PricingConfig) => {
    await supabase.from('pricing_configs').upsert({
      project_id: projectId,
      tax_rate: newConfig.taxRate,
      admin_overhead: newConfig.adminOverhead,
      target_margin: newConfig.targetMargin,
      monthly_hours: newConfig.monthlyHours,
      company_logo_url: newConfig.companyLogoUrl
    });
  };

  const handleUpdateSquad = async (newSquad: SquadMember[]) => {
    setSquad(newSquad);
    if (!currentProject || currentProject.id === DRAFT_PROJECT_ID) return;
    setSaving(true);
    try {
      const upsertData = newSquad.map(m => ({
        project_id: currentProject.id,
        role: m.role,
        specialty: m.specialty,
        seniority: m.seniority,
        contract_type: m.contractType,
        base_rate: m.baseRate,
        allocation: m.allocation,
        squad_id: m.squadId,
        ...(isUUID(m.id) ? { id: m.id } : {})
      }));
      await supabase.from('squad_members').upsert(upsertData);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateConfig = (newConfig: PricingConfig) => {
    setConfig(newConfig);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      saveConfig(currentProject.id, newConfig);
    }
  };

  const handleUpdateRoles = async (newRoles: RoleDefinition[]) => {
    setDefinedRoles(newRoles);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      const upsertData = newRoles.map(r => ({
        project_id: currentProject.id,
        name: r.name,
        type: r.type,
        default_seniority: r.defaultSeniority,
        default_rate: r.defaultRate,
        ...(isUUID(r.id) ? { id: r.id } : {})
      }));
      await supabase.from('role_definitions').upsert(upsertData);
    }
  };

  const handleUpdateAllocation = async (newItems: AllocationItem[]) => {
    setAllocationItems(newItems);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      const upsertData = newItems.map(i => ({
        project_id: currentProject.id,
        name: i.name,
        role: i.role,
        specialty: i.specialty,
        seniority: i.seniority,
        monthly_cost: i.monthlyCost,
        monthly_price: i.monthlyPrice,
        ...(isUUID(i.id) ? { id: i.id } : {})
      }));
      await supabase.from('allocation_items').upsert(upsertData);
    }
  };

  const handleSaveDraftToProject = async (name: string) => {
    if (!session?.user) return;
    const { data: project, error } = await supabase.from('projects').insert({ name, user_id: session.user.id, status: 'active' }).select().single();
    if (error || !project) return;
    setCurrentProject({ id: project.id, name: project.name });
    await saveConfig(project.id, config);
    if (definedRoles.length > 0) {
      await supabase.from('role_definitions').insert(definedRoles.map(r => ({ project_id: project.id, name: r.name, type: r.type, default_seniority: r.defaultSeniority, default_rate: r.defaultRate })));
    }
    if (squad.length > 0) {
      await supabase.from('squad_members').insert(squad.map(m => ({ project_id: project.id, role: m.role, specialty: m.specialty, seniority: m.seniority, contract_type: m.contractType, base_rate: m.baseRate, allocation: m.allocation, squad_id: m.squadId })));
    }
    await loadProjectData(project.id);
  };

  const handleLogout = () => supabase.auth.signOut();
  const summary = calculateSquadFinancials(squad, config);

  if (loadingSession) return <div className="min-h-screen flex items-center justify-center bg-slate-900"><Loader2 className="animate-spin text-white h-10 w-10" /></div>;
  if (view === 'reset-password') return <PasswordUpdate onComplete={() => setView('app')} />;
  if (view === 'landing') return <LandingPage onAdminClick={() => setView('auth')} />;
  if (view === 'auth' && !session) return <Auth onBack={() => setView('landing')} />;
  if (!session?.user) return <Auth onBack={() => setView('landing')} />;

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
      {!currentProject && (
        <div className="fixed inset-0 z-[60] bg-white">
          <ProjectSelector
            userId={session.user.id}
            onSelectProject={(id, name) => setCurrentProject({ id, name })}
            onStartDraft={() => setCurrentProject({ id: DRAFT_PROJECT_ID, name: 'Simulação (Rascunho)' })}
          />
        </div>
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white transform transition-transform duration-500 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6 border-r border-slate-100">
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="bg-[#FF4500] p-2.5 rounded-xl shadow-lg shadow-orange-200/50">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">Simu<span className="text-[#FF4500]">Price</span></span>
          </div>

          <nav className="flex-1 space-y-2">
            {[
              { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { id: 'builder', icon: Users, label: 'Squad Builder' },
              { id: 'simulator', icon: LineChart, label: 'Simulador' },
              { id: 'management', icon: Settings, label: 'Gestão', adminOnly: true }
            ].filter(item => !item.adminOnly || profile?.is_admin).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id ? 'bg-orange-50 text-[#FF4500] font-semibold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <item.icon className={`h-5 w-5 transition-colors ${activeTab === item.id ? 'text-[#FF4500]' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span className="text-sm">{item.label}</span>
                {activeTab === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF4500]"></div>}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'profile' ? 'bg-slate-100' : 'hover:bg-slate-50'}`}
            >
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white shrink-0 shadow-md">
                <User size={20} />
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate uppercase tracking-tight">{profile?.full_name?.split(' ')[0] || 'Usuário'}</p>
                <p className="text-[10px] text-slate-400 font-medium truncate italic lowercase">{session?.user?.email}</p>
              </div>
            </button>
            <button
              onClick={handleLogout}
              className="w-full mt-4 flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors group"
            >
              <LogOut className="h-5 w-5 text-red-400 group-hover:text-red-500" />
              <span className="text-sm font-semibold">Sair da conta</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#F8FAFC]">
        <header className="h-20 bg-white/80 backdrop-blur-md sticky top-0 z-40 px-8 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl">
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none mb-1">
                {activeTab === 'dashboard' && 'Visão Geral'}
                {activeTab === 'builder' && 'Estruturação de Squad'}
                {activeTab === 'simulator' && 'Simulação de Lucratividade'}
                {activeTab === 'profile' && 'Minha Conta'}
                {activeTab === 'management' && 'Gestão de Credenciais'}
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">{currentProject?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right mr-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Margem Alvo</span>
              <span className="text-xs font-bold text-slate-900">{config.targetMargin}%</span>
            </div>
            <div className="w-px h-8 bg-slate-100 mx-2"></div>
            <button onClick={() => setShowSaveModal(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-[#FF4500] transition-colors shadow-lg shadow-slate-900/10">
              <Save size={14} /> Salvar Projeto
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto animate-fluid-reveal">
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Squads', val: squad.length > 0 ? '01' : '00', icon: Users, color: 'text-blue-500' },
                  { label: 'Receita Est.', val: `R$ ${(summary.finalPrice / 1000).toFixed(1)}k`, icon: DollarSign, color: 'text-[#FF4500]' },
                  { label: 'Lucro Líquido', val: `${summary.effectiveMargin.toFixed(1)}%`, icon: Plus, color: 'text-emerald-500' },
                  { label: 'Horas/Mês', val: config.monthlyHours, icon: FileText, color: 'text-amber-500' },
                ].map((stat) => (
                  <div key={stat.label} className="modern-card p-6 bg-white flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-label-modern">{stat.label}</p>
                      <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
                    </div>
                    <div className={`p-3 bg-slate-50 rounded-xl ${stat.color}`}>
                      <stat.icon size={20} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'builder' && (
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1">
                  <SquadBuilder
                    squad={squad}
                    onUpdateSquad={handleUpdateSquad}
                    monthlyHours={config.monthlyHours}
                    availableRoles={definedRoles}
                  />
                </div>
                <div className="lg:w-80 xl:w-96">
                  <div className="sticky top-4">
                    <FinancialSummaryPanel
                      summary={summary}
                      squad={squad}
                      config={config}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'simulator' && (
              <div className="space-y-8">
                <div className="modern-card p-8">
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-6">Parâmetros de Precificação</h3>
                  <Configuration config={config} onUpdateConfig={handleUpdateConfig} />
                </div>
                <div className="modern-card p-8">
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-6">Recursos & Alocação</h3>
                  <AllocationSimulator
                    defaultTaxRate={config.taxRate}
                    items={allocationItems}
                    onUpdateItems={handleUpdateAllocation}
                    availableRoles={definedRoles}
                  />
                </div>
                <div className="modern-card p-8">
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-6">Cargos & Papéis</h3>
                  <RoleManager roles={definedRoles} onUpdateRoles={handleUpdateRoles} />
                </div>
              </div>
            )}

            {activeTab === 'management' && profile?.is_admin && <UserManagement />}
            {activeTab === 'profile' && (
              <UserProfile
                userSession={session}
                userProfile={profile}
                onProfileUpdate={() => fetchProfile(session.user.id)}
              />
            )}
          </div>
        </main>
      </div>

      <SaveProjectModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={handleSaveDraftToProject}
      />
    </div>
  );
};

export default App;