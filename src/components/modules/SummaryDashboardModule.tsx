import React from 'react';
import { useElectoralStore } from '../../store/electoralStore';
import { usePartyTheme } from '../../hooks/usePartyTheme';
import { MapPin, Users, ShieldCheck, CheckCircle2, ArrowRight, Activity } from 'lucide-react';

export const SummaryDashboardModule: React.FC = () => {
  const {
    puestos,
    testigos,
    votantes,
    actas,
    actors,
    actorId,
    actorRole,
    setModuloActivo,
    setSelectedPuestoId,
  } = useElectoralStore();

  const isLider = actorRole === 'leader';
  const isSupervisorCandidato = actorRole === 'candidateSupervisor';
  const { accentColor } = usePartyTheme();

  // Líderes visibles según rol
  const todosLideres = actors.filter(a => a.role === 'leader');
  const misLideres = isSupervisorCandidato && actorId
    ? todosLideres.filter(l => l.supervisorId === actorId)
    : isLider && actorId
    ? todosLideres.filter(l => l.id === actorId)
    : todosLideres;

  // Testigos y votantes filtrados por jerarquía
  let testigosVisibles = testigos;
  let votantesVisibles = votantes;
  if (isLider && actorId) {
    testigosVisibles = testigos.filter(t => t.leaderId === actorId);
    votantesVisibles = votantes.filter(v => v.leaderId === actorId);
  } else if (isSupervisorCandidato && actorId) {
    const idsLideres = misLideres.map(l => l.id);
    testigosVisibles = testigos.filter(t => idsLideres.includes(t.leaderId ?? ''));
    votantesVisibles = votantes.filter(v => idsLideres.includes(v.leaderId ?? ''));
  }

  const totalMeta = puestos.reduce((acc, p) => acc + (p.metaVotosCampana || 0), 0) || 3000;
  const totalMesas = puestos.reduce((acc, p) => acc + (p.mesasHabilitadas || 0), 0);
  const testigosConfirmados = testigosVisibles.filter(t => t.estado === 'confirmado').length;
  const pctTestigos = totalMesas > 0 ? Math.round((testigosConfirmados / totalMesas) * 100) : 0;
  const pctVotantes = totalMeta > 0 ? Math.min(100, Math.round((votantesVisibles.length / totalMeta) * 100)) : 0;
  const yaVotaron = votantesVisibles.filter(v => v.yaVoto).length;
  const pctVotaron = votantesVisibles.length > 0 ? Math.round((yaVotaron / votantesVisibles.length) * 100) : 0;

  // Actividad reciente real combinando últimos votantes, testigos y actas
  const actividadReciente = [
    ...votantesVisibles.slice(0, 3).map(v => ({
      id: `v-${v.id}`,
      texto: `Votante registrado – ${v.nombre}`,
      detalle: v.barrio || 'CRM',
      color: 'bg-emerald-400',
    })),
    ...testigosVisibles.slice(0, 2).map(t => ({
      id: `t-${t.id}`,
      texto: `Testigo ${t.estado} en Mesa ${t.mesaNumero} – ${t.nombre}`,
      detalle: t.puestoNombre,
      color: 'bg-blue-400',
    })),
    ...actas.slice(0, 2).map(a => ({
      id: `a-${a.id}`,
      texto: `Acta E-14 Mesa ${a.mesaNumero} (${a.totalVotosUrna} votos)`,
      detalle: a.horaReporte || 'Día D',
      color: 'bg-amber-400',
    })),
  ].slice(0, 5);

  return (
    <div className="h-full overflow-y-auto bg-[#0b1120] p-4 md:p-6 space-y-5 pb-24 md:pb-6">
      {/* Fila 1: 4 Tarjetas KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-[#111827] border border-slate-800/90 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Votantes</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-extrabold text-white font-mono">
              {votantesVisibles.length.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">/ Meta {totalMeta.toLocaleString()}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pctVotantes}%`, backgroundColor: accentColor }} />
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800/90 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Testigos</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-extrabold text-white font-mono">
              {testigosConfirmados} / {totalMesas}
            </span>
            <span className="text-xs text-slate-400">mesas ({pctTestigos}%)</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pctTestigos}%`, backgroundColor: accentColor }} />
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800/90 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Líderes</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-white font-mono">{misLideres.length}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: misLideres.length > 0 ? '70%' : '0%', backgroundColor: accentColor }} />
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800/90 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Ya votaron</span>
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-white font-mono">{yaVotaron}</span>
            <span className="text-xs text-slate-400">(Día D)</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pctVotaron}%`, backgroundColor: accentColor }} />
          </div>
        </div>
      </div>

      {/* Fila 2: Puestos de votación (izq) + Mis líderes (der) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Puestos de votación */}
        <div className="lg:col-span-6 bg-[#111827] border border-slate-800/90 rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Puestos de votación ({puestos.length})</span>
            </h2>
            <button
              onClick={() => setModuloActivo('mapa')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>Abrir mapa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {puestos.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No hay puestos cargados.</p>
            ) : (
              puestos.slice(0, 6).map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPuestoId(p.id);
                    setModuloActivo('mapa');
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-950/60 hover:bg-slate-800/70 border border-slate-800/80 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-100 truncate">{p.nombre}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {p.comunaBarrio} · {p.mesasHabilitadas} mesas
                    </p>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      p.estadoPrioridad === 'critico'
                        ? 'bg-rose-500'
                        : p.estadoPrioridad === 'estrategico'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Mis líderes */}
        <div className="lg:col-span-6 bg-[#111827] border border-slate-800/90 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Mis líderes</h2>
            <button
              onClick={() => setModuloActivo('campana')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>Ver campaña</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/70">
            {misLideres.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No hay líderes registrados bajo tu supervisión.
              </p>
            ) : (
              misLideres.slice(0, 5).map(lider => {
                const tCount = testigosVisibles.filter(t => t.leaderId === lider.id).length;
                const vCount = votantesVisibles.filter(v => v.leaderId === lider.id).length;
                return (
                  <div key={lider.id} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200 truncate">{lider.nombre}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {tCount} testigos
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {vCount} votantes
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Fila 3: Actividad reciente */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-2xl p-4 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Actividad reciente</span>
        </h2>

        {actividadReciente.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">Sin actividad reciente registrada.</p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {actividadReciente.map(item => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.color}`} />
                  <span className="text-slate-200 truncate">{item.texto}</span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{item.detalle}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
