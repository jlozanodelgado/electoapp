import React, { useState, useRef, useEffect } from 'react';
import { useElectoralStore, ModuloActivo } from '../../store/electoralStore';
import { usePartyTheme } from '../../hooks/usePartyTheme';
import {
  Home,
  Map,
  Target,
  User,
  Vote,
  BarChart3,
  Clock,
  Shield,
  Phone,
  MapPin,
  MoreHorizontal,
  ChevronDown,
} from 'lucide-react';

interface NavItem {
  id: ModuloActivo;
  label: string;
  mobileLabel?: string;
  icon: React.ReactNode;
}

export const NavigationTabs: React.FC = () => {
  const { moduloActivo, setModuloActivo, actorRole } = useElectoralStore();
  const { accentColor } = usePartyTheme();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const isTestigo = actorRole === 'witness' || actorRole === 'testigo';
  const isLider = actorRole === 'leader';
  const isCandidateSupervisor = actorRole === 'candidateSupervisor';
  const isTotalSupervisor = actorRole === 'totalSupervisor';

  // Todas las vistas posibles
  const allItems: NavItem[] = [
    { id: 'resumen', label: 'Resumen', mobileLabel: 'Inicio', icon: <Home className="w-4 h-4" /> },
    { id: 'mapa', label: 'Mapa', mobileLabel: 'Mapa', icon: <Map className="w-4 h-4" /> },
    { id: 'campana', label: 'Campaña', mobileLabel: 'Campaña', icon: <Target className="w-4 h-4" /> },
    { id: 'candidatos', label: 'Candidatos', icon: <User className="w-4 h-4" /> },
    { id: 'dia_d', label: 'Día D', mobileLabel: 'Día D', icon: <Vote className="w-4 h-4" /> },
    { id: 'ejecutivo', label: 'Reportes', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'territorio', label: 'Territorio', icon: <MapPin className="w-4 h-4" /> },
    { id: 'preparacion', label: 'Preparación Día D', icon: <Clock className="w-4 h-4" /> },
    { id: 'testigo_mobile', label: 'Testigo Móvil', icon: <Phone className="w-4 h-4" /> },
    { id: 'coordinador_puesto', label: 'Mi Puesto', icon: <MapPin className="w-4 h-4" /> },
    { id: 'admin_candidato', label: 'Admin Candidato', icon: <Shield className="w-4 h-4" /> },
    { id: 'admin', label: 'Administración', icon: <Shield className="w-4 h-4" /> },
  ];

  // Filtrado por rol
  let allowedIds: ModuloActivo[] = ['resumen', 'mapa', 'campana', 'dia_d'];
  if (isTotalSupervisor) {
    allowedIds = allItems.map(i => i.id);
  } else if (isCandidateSupervisor) {
    allowedIds = ['resumen', 'mapa', 'campana', 'candidatos', 'preparacion', 'dia_d', 'testigo_mobile', 'coordinador_puesto', 'admin_candidato'];
  } else if (isLider) {
    allowedIds = ['resumen', 'mapa', 'campana', 'candidatos', 'preparacion', 'dia_d', 'territorio', 'testigo_mobile', 'coordinador_puesto'];
  } else if (isTestigo) {
    allowedIds = ['testigo_mobile', 'mapa', 'dia_d'];
  }

  const allowedItems = allItems.filter(i => allowedIds.includes(i.id));

  // Si el módulo activo no está permitido, redirigir al primero permitido
  useEffect(() => {
    if (allowedItems.length > 0 && !allowedItems.some(i => i.id === moduloActivo)) {
      setModuloActivo(allowedItems[0].id);
    }
  }, [actorRole, moduloActivo, allowedItems, setModuloActivo]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    if (moreOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [moreOpen]);

  // En escritorio: primeras 6 pestañas principales + "Más" si hay adicionales
  const desktopPrimaryIds: ModuloActivo[] = ['resumen', 'mapa', 'campana', 'candidatos', 'dia_d', 'ejecutivo'];
  const desktopPrimary = allowedItems.filter(i => desktopPrimaryIds.includes(i.id));
  const desktopSecondary = allowedItems.filter(i => !desktopPrimaryIds.includes(i.id));

  // En celular: 4 principales en barra inferior + "Más"
  const mobilePrimaryIds: ModuloActivo[] = isTestigo
    ? ['testigo_mobile', 'mapa', 'dia_d']
    : ['resumen', 'mapa', 'campana', 'dia_d'];
  const mobilePrimary = allowedItems.filter(i => mobilePrimaryIds.includes(i.id));
  const mobileSecondary = allowedItems.filter(i => !mobilePrimaryIds.includes(i.id));

  return (
    <>
      {/* ESCRITORIO: Fila de pestañas horizontales tipo píldora */}
      <nav className="hidden md:flex flex-wrap items-center gap-1.5 px-4 py-2 bg-[#0b1120] border-b border-slate-800/80 relative z-40 shrink-0">
        {desktopPrimary.map(item => {
          const active = moduloActivo === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setModuloActivo(item.id)}
              style={active ? { backgroundColor: accentColor, color: '#ffffff' } : undefined}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'shadow-md'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}

        {desktopSecondary.length > 0 && (
          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen(prev => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                desktopSecondary.some(i => i.id === moduloActivo)
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              <span>Más</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreOpen && (
              <div className="absolute left-0 mt-2 w-52 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1.5 z-[2000]">
                {desktopSecondary.map(item => {
                  const active = moduloActivo === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setModuloActivo(item.id);
                        setMoreOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-left transition-colors ${
                        active ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* CELULAR: Barra de navegación inferior fija */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-[#0b1120]/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-around px-1 z-50">
        {mobilePrimary.map(item => {
          const active = moduloActivo === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setModuloActivo(item.id);
                setMoreOpen(false);
              }}
              style={active ? { color: accentColor } : undefined}
              className={`flex flex-col items-center justify-center gap-1 flex-1 py-1.5 rounded-xl transition-colors ${
                active ? 'font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-semibold leading-none">
                {item.mobileLabel || item.label}
              </span>
            </button>
          );
        })}

        {mobileSecondary.length > 0 && (
          <div className="relative flex-1 flex justify-center">
            <button
              onClick={() => setMoreOpen(prev => !prev)}
              className={`flex flex-col items-center justify-center gap-1 w-full py-1.5 rounded-xl transition-colors ${
                mobileSecondary.some(i => i.id === moduloActivo) || moreOpen
                  ? 'text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
              <span className="text-[10px] font-semibold leading-none">Más</span>
            </button>

            {moreOpen && (
              <div className="fixed bottom-20 right-3 left-3 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-2 grid grid-cols-2 gap-1.5 z-[2000]">
                {mobileSecondary.map(item => {
                  const active = moduloActivo === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setModuloActivo(item.id);
                        setMoreOpen(false);
                      }}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors ${
                        active
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  );
};
