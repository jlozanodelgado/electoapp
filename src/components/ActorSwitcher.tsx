import React, { useState, useRef, useEffect } from 'react';
import { useSecurityStore } from '../store/securityStore';
import { useElectoralStore } from '../store/electoralStore';
import { usePartyTheme } from '../hooks/usePartyTheme';
import { UserPlus, ShieldCheck, Flag, User, Users, Building, Plus, ChevronDown } from 'lucide-react';
import { CreateUserModal } from './modals/CreateUserModal';
import { NewPartidoModal } from './modals/NewPartidoModal';
import { NewCandidatoModal } from './modals/NewCandidatoModal';

/**
 * Tarjeta de actor activo compacta con menú desplegable "+ Crear"
 * según el rol del actor activo, para evitar saturar la barra superior.
 */
export const ActorSwitcher: React.FC = () => {
  const { currentActor } = useSecurityStore(state => ({
    currentActor: state.currentActor,
  }));
  const {
    actorRole,
    setIsNewPartidoOpen,
    setIsNewCandidatoOpen,
    setIsNewWitnessOpen,
    setIsNewVoterOpen,
  } = useElectoralStore(state => ({
    actorRole: state.actorRole,
    setIsNewPartidoOpen: state.setIsNewPartidoOpen,
    setIsNewCandidatoOpen: state.setIsNewCandidatoOpen,
    setIsNewWitnessOpen: state.setIsNewWitnessOpen,
    setIsNewVoterOpen: state.setIsNewVoterOpen,
  }));

  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { accentColor } = usePartyTheme();

  const activeActor = currentActor();
  const isSupervisorTotal = actorRole === 'totalSupervisor';
  const isCandidateSupervisor = actorRole === 'candidateSupervisor';
  const isLider = actorRole === 'leader';
  const canCreateAnything = isSupervisorTotal || isCandidateSupervisor || isLider;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const openAction = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  return (
    <>
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Actor activo compacto */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 rounded-xl">
          <ShieldCheck className={`w-4 h-4 shrink-0 ${isSupervisorTotal ? 'text-emerald-400' : 'text-blue-400'}`} />
          <div className="flex flex-col items-start max-w-[140px]">
            <span className="text-xs font-semibold text-slate-100 truncate w-full">
              {activeActor?.nombre ?? 'Sin actor'}
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider leading-none">
              {activeActor?.role ?? '-'}
            </span>
          </div>
        </div>

        {/* Botón único "+ Crear" que despliega las acciones jerárquicas */}
        {canCreateAnything && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(prev => !prev)}
              style={{ backgroundColor: accentColor, borderColor: accentColor }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap hover:opacity-90 border"
              title="Abrir menú de creación"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {menuOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1.5 z-50">
                {(isSupervisorTotal || isCandidateSupervisor) && (
                  <button
                    onClick={() => openAction(() => setIsCreateUserOpen(true))}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-slate-800/80 text-left transition-colors"
                  >
                    <UserPlus className="w-4 h-4 text-emerald-400" />
                    <span>Usuario Auth / Actor</span>
                  </button>
                )}

                {isSupervisorTotal && (
                  <>
                    <button
                      onClick={() => openAction(() => setIsNewPartidoOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-blue-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <Flag className="w-4 h-4 text-blue-400" />
                      <span>Nuevo Partido</span>
                    </button>
                    <button
                      onClick={() => openAction(() => setIsNewCandidatoOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-blue-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <Building className="w-4 h-4 text-blue-400" />
                      <span>Nuevo Candidato</span>
                    </button>
                    <button
                      onClick={() => openAction(() => setIsCreateUserOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <User className="w-4 h-4 text-purple-400" />
                      <span>Nuevo Líder</span>
                    </button>
                  </>
                )}

                {isCandidateSupervisor && (
                  <>
                    <button
                      onClick={() => openAction(() => setIsCreateUserOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <User className="w-4 h-4 text-purple-400" />
                      <span>Nuevo Líder</span>
                    </button>
                    <button
                      onClick={() => openAction(() => setIsNewWitnessOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <Users className="w-4 h-4 text-purple-400" />
                      <span>Nuevo Testigo</span>
                    </button>
                    <button
                      onClick={() => openAction(() => setIsNewVoterOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <User className="w-4 h-4 text-purple-400" />
                      <span>Nuevo Votante</span>
                    </button>
                  </>
                )}

                {isLider && (
                  <>
                    <button
                      onClick={() => openAction(() => setIsNewWitnessOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <Users className="w-4 h-4 text-rose-400" />
                      <span>Nuevo Testigo</span>
                    </button>
                    <button
                      onClick={() => openAction(() => setIsNewVoterOpen(true))}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-slate-800/80 text-left transition-colors"
                    >
                      <User className="w-4 h-4 text-rose-400" />
                      <span>Nuevo Votante</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <CreateUserModal isOpen={isCreateUserOpen} onClose={() => setIsCreateUserOpen(false)} />
      <NewPartidoModal />
      <NewCandidatoModal />
    </>
  );
};
