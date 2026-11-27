import React, { useState, useRef, useEffect } from 'react';
import { useElectoralStore } from '../../store/electoralStore';
import { usePartyTheme } from '../../hooks/usePartyTheme';
import { TerritorialSelector } from './TerritorialSelector';
import { 
  ShieldAlert, 
  Users, 
  RotateCcw, 
  Vote,
  Radio,
  SlidersHorizontal
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    alertas, 
    setIsFraudModalOpen, 
    testigos, 
    puestos, 
    isSimulandoDiaD, 
    diaDProgresoPct, 
    toggleSimulacionDiaD, 
    reiniciarDatos 
  } = useElectoralStore();

  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { accentColor, hasPartyTheme, partido, candidato } = usePartyTheme();

  const alertasNoResueltas = alertas.filter(a => !a.resuelta);
  const testigosConfirmados = testigos.filter(t => t.estado === 'confirmado').length;
  const totalMesas = puestos.reduce((acc, p) => acc + p.mesasHabilitadas, 0);
  const pctCobertura = totalMesas > 0 ? Math.round((testigosConfirmados / totalMesas) * 100) : 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setStatusMenuOpen(false);
      }
    };
    if (statusMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [statusMenuOpen]);

  return (
    <header className="h-14 bg-slate-950/95 px-3 flex items-center justify-between gap-3 z-40 select-none">
      {/* Brand, Party Badge & Territorial Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <div
            style={hasPartyTheme ? { background: accentColor, borderColor: accentColor } : undefined}
            className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-md border ${
              hasPartyTheme
                ? 'text-white'
                : 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 border-emerald-400/40 text-slate-950'
            }`}
          >
            <Vote className="w-4 h-4 font-black" />
          </div>
          <div className="hidden lg:block">
            <div className="flex items-center gap-1">
              <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                ELECTO<span style={hasPartyTheme ? { color: accentColor } : undefined} className={hasPartyTheme ? '' : 'text-emerald-400'}>APP</span>
              </span>
            </div>
          </div>
        </div>

        {hasPartyTheme && partido && candidato && (
          <div
            style={{ borderColor: `${accentColor}66`, backgroundColor: `${accentColor}1a` }}
            className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs shrink-0"
          >
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
            <span className="font-semibold text-slate-100 truncate max-w-[220px]">
              {partido.siglas || partido.nombre} · {candidato.nombre} {candidato.apellido ?? ''}
              {candidato.numeroTarjeton ? ` (#${candidato.numeroTarjeton})` : ''}
            </span>
          </div>
        )}

        <div className="hidden lg:block h-6 w-[1px] bg-slate-800" />

        {/* Dynamic Global Territorial Selector */}
        <div className="hidden md:block">
          <TerritorialSelector />
        </div>
      </div>

      {/* Right compact action buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Alertas de Fraude */}
        <button
          onClick={() => setIsFraudModalOpen(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
            alertasNoResueltas.length > 0
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
          title="Ver alertas electorales"
        >
          <ShieldAlert className={`w-3.5 h-3.5 ${alertasNoResueltas.length > 0 ? 'text-amber-400 animate-bounce' : 'text-slate-500'}`} />
          <span className="hidden sm:inline">Alertas</span>
          <span className="px-1.5 py-0.2 bg-amber-500/30 text-amber-200 rounded text-[11px] font-mono">
            {alertasNoResueltas.length}
          </span>
        </button>

        {/* Botón "Monitor / Opciones" que agrupa Día D, Testigos y Reset */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setStatusMenuOpen(prev => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              isSimulandoDiaD
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
            title="Monitor Día D, Cobertura y Opciones"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Monitor</span>
            {isSimulandoDiaD && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            )}
          </button>

          {statusMenuOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl p-3 space-y-3 z-50">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
                Estado Operativo
              </div>

              {/* Live Day D Ticker */}
              <button
                onClick={toggleSimulacionDiaD}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-all ${
                  isSimulandoDiaD 
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Radio className={`w-3.5 h-3.5 ${isSimulandoDiaD ? 'text-rose-400 animate-spin' : 'text-slate-400'}`} />
                  <span className="font-semibold">Día D: {diaDProgresoPct}%</span>
                </div>
                <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${isSimulandoDiaD ? 'bg-rose-500/30 text-rose-200' : 'bg-slate-800 text-slate-400'}`}>
                  {isSimulandoDiaD ? 'EN VIVO' : 'PAUSADO'}
                </span>
              </button>

              {/* Testigos Cobertura Summary */}
              <div className="flex items-center justify-between px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-slate-400">Testigos:</span>
                </div>
                <div>
                  <span className="font-mono font-bold text-slate-100">{testigosConfirmados}/{totalMesas}</span>
                  <span className="ml-1 font-bold text-blue-400">({pctCobertura}%)</span>
                </div>
              </div>

              {/* Reset Mock Data button */}
              <button
                onClick={() => {
                  setStatusMenuOpen(false);
                  if (confirm('¿Restablecer datos de prueba a valores por defecto?')) {
                    reiniciarDatos();
                  }
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 rounded-lg transition-colors border border-slate-700/60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer datos de prueba</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
