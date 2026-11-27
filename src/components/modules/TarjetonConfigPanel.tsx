import React, { useState } from 'react';
import { useElectoralStore } from '../../store/electoralStore';
import { TipoEleccion } from '../../types/electoral';
import { DEPARTAMENTOS as MOCK_DEP, MUNICIPIOS as MOCK_MUN } from '../../data/mockElectoralData';
import { Card } from '../ui/Card';
import { Flag, Check } from 'lucide-react';

export const TarjetonConfigPanel: React.FC = () => {
  const {
    partidos,
    departamentos,
    municipios,
    tarjetonConfigs,
    curulesMunicipio,
    setTarjetonConfig,
    setCurulesMunicipio,
  } = useElectoralStore();

  const deps = departamentos.length > 0 ? departamentos : MOCK_DEP;
  const muns = municipios.length > 0 ? municipios : MOCK_MUN;

  const [tipoEleccion, setTipoEleccion] = useState<TipoEleccion>('concejo');
  const [municipioId, setMunicipioId] = useState<string>(muns[0]?.id || 'tulua');
  const [departamentoId, setDepartamentoId] = useState<string>(deps[0]?.id || 'valle');

  const esMunicipal = tipoEleccion === 'concejo' || tipoEleccion === 'alcaldia';
  const esLista = tipoEleccion === 'concejo' || tipoEleccion === 'asamblea';
  const territorioId = esMunicipal ? municipioId : departamentoId;

  const munsFiltrados = muns.filter(m => m.departamentoId === departamentoId);
  const munActual = muns.find(m => m.id === municipioId);
  const depActual = deps.find(d => d.id === departamentoId);
  const totalCurules = esMunicipal
    ? (curulesMunicipio[municipioId] ?? munActual?.curules ?? 17)
    : (depActual?.curules ?? 18);

  const getConfig = (partidoId: string) => {
    const id = `${tipoEleccion}_${territorioId}_${partidoId}`;
    return (
      tarjetonConfigs.find(c => c.id === id) || {
        id,
        tipoEleccion,
        territorioId,
        partidoId,
        habilitado: true,
        esListaCerrada: false,
        numeros: Array.from({ length: totalCurules }, (_, i) => i + 1),
      }
    );
  };

  return (
    <Card
      title="Configuración de Tarjetones por Municipio y Elección"
      subtitle="Define qué partidos participan en cada territorio, cuántas curules tiene y qué números lleva cada lista"
    >
      <div className="space-y-4">
        {/* Controles superiores */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Tipo de Elección</label>
            <select
              value={tipoEleccion}
              onChange={(e) => setTipoEleccion(e.target.value as TipoEleccion)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="concejo">Concejo Municipal</option>
              <option value="alcaldia">Alcaldía Municipal</option>
              <option value="asamblea">Asamblea Departamental</option>
              <option value="gobernacion">Gobernación</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Departamento</label>
            <select
              value={departamentoId}
              onChange={(e) => {
                const dep = e.target.value;
                setDepartamentoId(dep);
                const firstMun = muns.find(m => m.departamentoId === dep);
                if (firstMun) setMunicipioId(firstMun.id);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              {deps.map(d => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </div>

          {esMunicipal && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Municipio</label>
              <select
                value={municipioId}
                onChange={(e) => setMunicipioId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              >
                {munsFiltrados.map(m => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            </div>
          )}

          {esLista && esMunicipal && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Curules / Concejales del Municipio
              </label>
              <input
                type="number"
                min={1}
                max={45}
                value={totalCurules}
                onChange={(e) => setCurulesMunicipio(municipioId, Number(e.target.value) || 1)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-emerald-400"
              />
            </div>
          )}
        </div>

        {/* Lista de Partidos */}
        {partidos.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No hay partidos registrados todavía.</p>
        ) : (
          <div className="space-y-3">
            {partidos.map(p => {
              const cfg = getConfig(p.id);
              const todosNumeros = Array.from({ length: totalCurules }, (_, i) => i + 1);

              return (
                <div
                  key={p.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    cfg.habilitado
                      ? 'bg-slate-950/70 border-slate-700/80'
                      : 'bg-slate-950/30 border-slate-800/50 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setTarjetonConfig({ ...cfg, habilitado: !cfg.habilitado })}
                        className={`w-5 h-5 rounded flex items-center justify-center border ${
                          cfg.habilitado
                            ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                            : 'bg-slate-900 border-slate-700 text-transparent'
                        }`}
                        title="Activar o desactivar partido en este municipio"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: p.color || '#10b981' }}
                      />
                      <div>
                        <span className="text-xs font-bold text-white">{p.nombre}</span>
                        <span className="ml-2 text-[10px] text-slate-400 uppercase">({p.siglas})</span>
                      </div>
                    </div>

                    {cfg.habilitado && esLista && (
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cfg.esListaCerrada}
                          onChange={(e) => setTarjetonConfig({ ...cfg, esListaCerrada: e.target.checked })}
                          className="rounded bg-slate-900 border-slate-700 text-emerald-500"
                        />
                        <span>Lista cerrada (no preferente)</span>
                      </label>
                    )}
                  </div>

                  {cfg.habilitado && esLista && !cfg.esListaCerrada && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                      <p className="text-[10px] text-slate-400 mb-2">
                        Números que lleva este partido ({cfg.numeros.filter(n => n <= totalCurules).length} de {totalCurules}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {todosNumeros.map(num => {
                          const activo = cfg.numeros.includes(num);
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => {
                                const nuevos = activo
                                  ? cfg.numeros.filter(n => n !== num)
                                  : [...cfg.numeros, num].sort((a, b) => a - b);
                                setTarjetonConfig({ ...cfg, numeros: nuevos });
                              }}
                              className={`w-7 h-7 rounded-lg text-xs font-mono font-bold border transition-colors ${
                                activo
                                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
