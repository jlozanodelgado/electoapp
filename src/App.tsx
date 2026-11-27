import React, { useEffect } from 'react';
import { useElectoralStore } from './store/electoralStore';
import { Navbar } from './components/layout/Navbar';
import { NavigationTabs } from './components/layout/NavigationTabs';
import { SummaryDashboardModule } from './components/modules/SummaryDashboardModule';
import { MapViewerModule } from './components/modules/MapViewerModule';
import { CampaignCommandModule } from './components/modules/CampaignCommandModule';
import { DayDModule } from './components/modules/DayDModule';
import { ExecutiveDashboardModule } from './components/modules/ExecutiveDashboardModule';
import { AdminPanelModule } from './components/modules/AdminPanelModule';
import { NewWitnessModal } from './components/modals/NewWitnessModal';
import { NewVoterModal } from './components/modals/NewVoterModal';
import { EditActorModal } from './components/modals/EditActorModal';
import { EditTestigoModal } from './components/modals/EditTestigoModal';
import { EditVoterModal } from './components/modals/EditVoterModal';
import { CandidatosModule } from './components/modules/CandidatosModule';
import { PreparacionModule } from './components/modules/PreparacionModule';
import { TerritoryDashboard } from './components/modules/TerritoryDashboard';
import { TestigoMobilePage } from './components/modules/TestigoMobilePage';
import { CoordinadorPuestoModule } from './components/modules/CoordinadorPuestoModule';
import { AdminCandidatoModule } from './components/modules/AdminCandidatoModule';
import { DigitalizeE14Modal } from './components/modals/DigitalizeE14Modal';
import { FraudAlertModal } from './components/modals/FraudAlertModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { useSecurityStore } from './store/securityStore';
import { ActorSwitcher } from './components/ActorSwitcher';
import { LoginForm } from './components/auth/LoginForm';

export const App: React.FC = () => {
  const loadActors = useSecurityStore(state => state.loadActors);
  const getCurrentActorId = useSecurityStore(state => state.getCurrentActorId);
  const currentActorId = useSecurityStore(state => state.currentActorId);
  const actors = useSecurityStore(state => state.actors);
  const { moduloActivo, setActorId, loadHierarchicalData, editingActor, editingTestigo, editingVoter } = useElectoralStore();

  const currentActor = actors.find(a => a.id === currentActorId);
  const currentActorRole = currentActor?.role ?? null;

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await loadActors();
      await loadHierarchicalData();
      if (!mounted) return;
      const actorId = await getCurrentActorId();
      if (mounted && actorId) {
        setActorId(actorId, currentActorRole);
      }
    };
    init();
    return () => { mounted = false; };
  }, [loadActors, getCurrentActorId, setActorId, currentActorRole]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0b1120] text-slate-100 select-none">
      {!currentActor ? (
        <div className="max-w-sm mx-auto mt-14 space-y-5 p-4 w-full">
          <div className="flex flex-col items-center gap-2">
            <img
              src="/logo-electoapp.png"
              alt="ElectoApp"
              className="w-36 h-36 object-contain rounded-2xl shadow-xl"
            />
            <h2 className="text-lg font-bold text-center text-slate-200">Acceso a ElectoApp</h2>
          </div>
          <LoginForm />
        </div>
      ) : (
        <>
          {/* Barra superior única */}
          <div className="flex items-center justify-between px-3 md:px-4 bg-slate-950 border-b border-slate-800/80 shrink-0">
            <div className="flex-1 min-w-0">
              <Navbar />
            </div>
            <ActorSwitcher />
          </div>

          {/* Navegación por pestañas (escritorio) y barra inferior (celular) */}
          <NavigationTabs />

          {/* Contenido principal */}
          <main className="flex-1 relative overflow-hidden bg-[#0b1120]">
            {moduloActivo === 'resumen' && <SummaryDashboardModule />}
            {moduloActivo === 'mapa' && <MapViewerModule />}
            {moduloActivo === 'campana' && <CampaignCommandModule />}
            {moduloActivo === 'candidatos' && <CandidatosModule />}
            {moduloActivo === 'territorio' && <TerritoryDashboard />}
            {moduloActivo === 'preparacion' && <PreparacionModule />}
            {moduloActivo === 'dia_d' && <DayDModule />}
            {moduloActivo === 'ejecutivo' && <ExecutiveDashboardModule />}
            {moduloActivo === 'admin' && <AdminPanelModule />}
            {moduloActivo === 'testigo_mobile' && <TestigoMobilePage />}
            {moduloActivo === 'coordinador_puesto' && <CoordinadorPuestoModule />}
            {moduloActivo === 'admin_candidato' && <AdminCandidatoModule />}
          </main>
        </>
      )}
      <NewWitnessModal />
      <NewVoterModal />
      {editingActor && <EditActorModal actor={editingActor as any} />}
      {editingTestigo && <EditTestigoModal testigo={editingTestigo} />}
      {editingVoter && <EditVoterModal votante={editingVoter} />}
      <DigitalizeE14Modal />
      <FraudAlertModal />
      <ToastContainer />
    </div>
  );
};

export default App;
