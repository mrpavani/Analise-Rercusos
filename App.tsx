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
import { Users, Settings, Briefcase, Calculator, Download, Loader2, Save, LayoutDashboard, ChevronLeft, Menu, X, LogOut, FileText, UserCog, UserCircle } from 'lucide-react';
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

  const [activeTab, setActiveTab] = useState<'squad' | 'config' | 'allocation' | 'users' | 'profile'>('squad');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Auth State Listener
  useEffect(() => {
    // Check hash for reset-password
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

  // Load Project Data when a project is selected
  useEffect(() => {
    if (!currentProject) return;
    loadProjectData(currentProject.id);
  }, [currentProject]);

  const loadProjectData = async (projectId: string) => {
    setLoadingData(true);

    // Handle Draft Mode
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
      } else {
        await saveConfig(projectId, INITIAL_CONFIG);
        setConfig(INITIAL_CONFIG);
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

      if (rolesData && rolesData.length > 0) {
        setDefinedRoles(rolesData.map(r => ({
          id: r.id,
          name: r.name,
          type: r.type,
          defaultSeniority: r.default_seniority as Seniority,
          defaultRate: r.default_rate
        })));
      } else {
        // Start with empty roles - user must create them manually
        setDefinedRoles([]);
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
          monthlyCost: item.monthly_cost, // Fixed mapping
          monthlyPrice: item.monthly_price // Fixed mapping
        })));
      }

    } catch (error) {
      console.error('Error loading project data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const isUUID = (str: string) => {
    const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return regex.test(str);
  }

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
    if (!currentProject) return;

    // If Draft, just update state (already done) and return
    if (currentProject.id === DRAFT_PROJECT_ID) return;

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
      const currentIds = newSquad.filter(m => isUUID(m.id)).map(m => m.id);
      if (currentIds.length > 0) {
        await supabase.from('squad_members').delete().eq('project_id', currentProject.id).not('id', 'in', `(${currentIds.join(',')})`);
      } else if (newSquad.length === 0) {
        await supabase.from('squad_members').delete().eq('project_id', currentProject.id);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateConfig = async (newConfig: PricingConfig) => {
    setConfig(newConfig);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      saveConfig(currentProject.id, newConfig);
    }
  };

  const handleUpdateRoles = async (newRoles: RoleDefinition[]) => {
    setDefinedRoles(newRoles);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      const currentIds = newRoles.filter(r => isUUID(r.id)).map(r => r.id);

      // Delete roles not in the new list
      if (currentIds.length > 0) {
        await supabase.from('role_definitions').delete()
          .eq('project_id', currentProject.id)
          .not('id', 'in', `(${currentIds.join(',')})`);
      } else {
        // If the new list has no UUIDs (empty or only new temp items), 
        // delete all roles for this project
        await supabase.from('role_definitions').delete()
          .eq('project_id', currentProject.id);
      }

      const upsertData = newRoles.map(r => ({
        project_id: currentProject.id,
        name: r.name,
        type: r.type,
        default_seniority: r.defaultSeniority,
        default_rate: r.defaultRate,
        ...(isUUID(r.id) ? { id: r.id } : {})
      }));

      if (upsertData.length > 0) {
        await supabase.from('role_definitions').upsert(upsertData);
      }

      // Re-fetch to confirm consistency
      const { data: refreshedRoles } = await supabase
        .from('role_definitions')
        .select('*')
        .eq('project_id', currentProject.id);

      if (refreshedRoles) {
        setDefinedRoles(refreshedRoles.map(r => ({
          id: r.id,
          name: r.name,
          type: r.type,
          defaultSeniority: r.default_seniority as Seniority,
          defaultRate: r.default_rate
        })));
      }
    }
  };

  const handleUpdateAllocation = async (newItems: AllocationItem[]) => {
    setAllocationItems(newItems);
    if (currentProject && currentProject.id !== DRAFT_PROJECT_ID) {
      const currentIds = newItems.filter(i => isUUID(i.id)).map(i => i.id);
      if (currentIds.length > 0) {
        await supabase.from('allocation_items').delete().eq('project_id', currentProject.id).not('id', 'in', `(${currentIds.join(',')})`);
      }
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
  }

  if (loadingSession) return <div className="min-h-screen flex items-center justify-center bg-slate-900"><Loader2 className="animate-spin text-blue-500 h-10 w-10" /></div>;

  if (view === 'reset-password') return <PasswordUpdate onComplete={() => setView('app')} />;
  if (view === 'landing') return <LandingPage onAdminClick={() => setView('auth')} />;
  if (view === 'auth' && !session) return <Auth onBack={() => setView('landing')} />;

  if (!session?.user) return <Auth onBack={() => setView('landing')} />;
  // Removed project selector block to allow draft mode by default
  // if (!currentProject) return <ProjectSelector ... />;

  const summary = calculateSquadFinancials(squad, config);
  const handleExport = () => generateFinancialReport(squad, allocationItems, config, summary);
  const handleBackToProjects = () => { setCurrentProject(null); setSquad([]); };

  const handleLogout = () => supabase.auth.signOut();

  const handleSaveDraftToProject = async (name: string) => {
    if (!session?.user) return;

    // 1. Create Project
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name,
        user_id: session.user.id,
        status: 'active'
      })
      .select()
      .single();

    if (error || !project) {
      console.error('Error creating project:', error);
      return;
    }

    // 2. Set as Current Project (this stops draft logic in handlers)
    const newProject = { id: project.id, name: project.name };
    setCurrentProject(newProject); // Optimistic update

    // 3. Save Config
    await saveConfig(project.id, config);

    // 4. Save Roles
    if (definedRoles.length > 0) {
      const rolesData = definedRoles.map(r => ({
        project_id: project.id,
        name: r.name,
        type: r.type,
        default_seniority: r.defaultSeniority,
        default_rate: r.defaultRate
      }));
      await supabase.from('role_definitions').insert(rolesData);
    }

    // 5. Save Squad (We need to re-map because IDs are temp)
    if (squad.length > 0) {
      // Fetch roles to map if needed, or simplistic mapping if roles match by name
      // Ideally we would map temp role IDs to real role IDs, but for now assuming name/type match or free text
      const squadData = squad.map(m => ({
        project_id: project.id,
        role: m.role,
        specialty: m.specialty,
        seniority: m.seniority,
        contract_type: m.contractType,
        base_rate: m.baseRate,
        allocation: m.allocation,
        squad_id: m.squadId
      }));
      await supabase.from('squad_members').insert(squadData);
    }

    // 6. Save Allocation
    if (allocationItems.length > 0) {
      const allocData = allocationItems.map(i => ({
        project_id: project.id,
        name: i.name,
        role: i.role,
        specialty: i.specialty,
        seniority: i.seniority,
        monthly_cost: i.monthlyCost,
        monthly_price: i.monthlyPrice,
      }));
      await supabase.from('allocation_items').insert(allocData);
    }

    // 7. Refresh Data to get proper UUIDs
    await loadProjectData(project.id);
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9] font-inter">
      {/* Project Selector Modal - Show if no current project and not in Draft Mode? 
          Actually user requested to go straight to Draft. 
          But if they click "Back to Projects", we explicitly set currentProject to null.
          So we should show selector if currentProject is null. */}
      {!currentProject && (
        <div className="fixed inset-0 z-[60] bg-[#f1f5f9]">
          <ProjectSelector
            userId={session.user.id}
            onSelectProject={(id, name) => setCurrentProject({ id, name })}
            onStartDraft={() => setCurrentProject({ id: DRAFT_PROJECT_ID, name: 'Simulação (Rascunho)' })}
          />
        </div>
      )}

      <SaveProjectModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={handleSaveDraftToProject}
      />

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 dark-glass text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">SimuPrice</span>
          </div>

          <nav className="flex-1 space-y-2">
            <button
              onClick={() => setActiveTab('squad')}
              className={`w-full nav-item ${activeTab === 'squad' ? 'nav-item-active' : 'nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <Users size={20} /> Montagem de Squad
            </button>
            <button
              onClick={() => setActiveTab('allocation')}
              className={`w-full nav-item ${activeTab === 'allocation' ? 'nav-item-active' : 'nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <Briefcase size={20} /> Alocação de Recursos
            </button>
            <button
              onClick={() => setActiveTab('config')}
              className={`w-full nav-item ${activeTab === 'config' ? 'nav-item-active' : 'nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <Settings size={20} /> Configurações
            </button>
            {profile?.is_admin && (
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full nav-item ${activeTab === 'users' ? 'nav-item-active' : 'nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <UserCog size={20} /> Gestão de Usuários
              </button>
            )}
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full nav-item ${activeTab === 'profile' ? 'nav-item-active' : 'nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <UserCircle size={20} /> Meu Perfil
            </button>
          </nav>

          <footer className="pt-6 border-t border-white/10 space-y-1">
            <div
              onClick={() => setActiveTab('profile')}
              className="px-4 py-3 mb-4 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors"
            >
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Usuário</p>
              <p className="text-sm font-bold truncate">{profile?.full_name || session?.user?.email}</p>
              {profile?.is_admin && <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-bold uppercase mt-1 inline-block">Admin</span>}
            </div>
            <button onClick={handleBackToProjects} className="w-full nav-item nav-item-inactive text-slate-400 hover:text-white hover:bg-white/5 text-xs">
              <ChevronLeft size={16} /> Meus Projetos
            </button>
            <button onClick={handleLogout} className="w-full nav-item nav-item-inactive text-red-400 hover:text-red-300 hover:bg-red-500/5 text-xs">
              <LogOut size={16} /> Sair
            </button>
          </footer>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* Top Header */}
        <header className="h-16 glass sticky top-0 z-40 px-6 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 hover:bg-slate-100 rounded-lg">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-sm font-bold text-slate-800 tracking-tight">
                {activeTab === 'users' ? 'Gestão de Acessos' :
                  activeTab === 'profile' ? 'Configurações de Perfil' :
                    currentProject?.name || 'Carregando...'}
              </h2>
              <div className="flex items-center gap-2">
                {currentProject?.id === DRAFT_PROJECT_ID ? (
                  <>
                    <div className="h-1.5 w-1.5 rounded-full bg-amber-500"></div>
                    <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Modo Rascunho</span>
                  </>
                ) : (
                  <>
                    <div className={`h-1.5 w-1.5 rounded-full ${saving ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                    <span className="text-[10px] text-slate-500 font-medium">{saving ? 'Sincronizando...' : 'Conectado'}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentProject?.id === DRAFT_PROJECT_ID && (
              <button
                onClick={() => setShowSaveModal(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-200 active:scale-95"
              >
                <Save size={16} /> <span className="hidden sm:inline">Salvar Projeto</span>
              </button>
            )}

            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all hover:bg-black shadow-lg shadow-black/5 active:scale-95"
            >
              <FileText size={16} /> <span className="hidden sm:inline">Exportar Proposta</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto h-full">
            <div className="flex flex-col lg:flex-row gap-8 min-h-full">

              {/* Main Column */}
              <div className={`flex-1 transition-all duration-300 ${(activeTab === 'allocation' || activeTab === 'users' || activeTab === 'profile') ? 'w-full' : ''}`}>
                <div className="animate-fade-in">
                  {activeTab === 'squad' && (
                    <SquadBuilder
                      squad={squad}
                      onUpdateSquad={handleUpdateSquad}
                      monthlyHours={config.monthlyHours}
                      availableRoles={definedRoles}
                    />
                  )}

                  {activeTab === 'allocation' && (
                    <AllocationSimulator
                      defaultTaxRate={config.taxRate}
                      items={allocationItems}
                      onUpdateItems={handleUpdateAllocation}
                      availableRoles={definedRoles}
                    />
                  )}

                  {activeTab === 'config' && (
                    <div className="space-y-8">
                      <div className="premium-card p-6 bg-white/80">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <Calculator size={20} className="text-blue-600" /> Parâmetros de Precificação
                        </h3>
                        <Configuration config={config} onUpdateConfig={handleUpdateConfig} />
                      </div>

                      <div className="premium-card p-6 bg-white/80">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <LayoutDashboard size={20} className="text-blue-600" /> Cargos & Papéis
                        </h3>
                        <RoleManager roles={definedRoles} onUpdateRoles={handleUpdateRoles} />
                      </div>
                    </div>
                  )}

                  {activeTab === 'users' && profile?.is_admin && (
                    <UserManagement />
                  )}

                  {activeTab === 'profile' && (
                    <UserProfile
                      userSession={session}
                      userProfile={profile}
                      onProfileUpdate={() => fetchProfile(session.user.id)}
                    />
                  )}
                </div>
              </div>

              {/* Sidebar Summary (Only on Squad Tab) */}
              {activeTab === 'squad' && (
                <div className="lg:w-80 xl:w-96 animate-slide-in">
                  <div className="sticky top-4">
                    <FinancialSummaryPanel
                      summary={summary}
                      squad={squad}
                      config={config}
                    />
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;