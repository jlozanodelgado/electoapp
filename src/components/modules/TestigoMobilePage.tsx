import React, { useState } from 'react';
import { useElectoralStore } from '../../store/electoralStore';
import { useSecurityStore } from '../../store/securityStore';
import { usePartyTheme } from '../../hooks/usePartyTheme';
import { TipoEleccion } from '../../types/electoral';
import { ShieldCheck, Camera, CheckCircle2, AlertCircle, MapPin } from 'lucide-react';

/** Comprime una imagen a JPEG con tamaño y calidad controlados. */
function comprimirImagen(file: File, maxWidth = 1024, calidad = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = String(event.target?.result);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', calidad));
      };
      img.onerror = () => reject(new Error('Error al cargar la imagen.'));
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
  });
}

export const TestigoMobilePage: React.FC = () => {
  const {
    puestos,
    testigos,
    partidos,
    candidatos,
    municipios,
    tarjetonConfigs,
    curulesMunicipio,
    actorId,
    addActaE14,
  } = useElectoralStore();
  const currentActor = useSecurityStore(state => state.currentActor());
  const { accentColor } = usePartyTheme();

  const miTestigo = testigos.find(
    t => t.nombre.toLowerCase() === (currentActor?.nombre || '').toLowerCase() || t.leaderId === actorId
  );

  const [puestoId, setPuestoId] = useState<string>(miTestigo?.puestoId || puestos[0]?.id || '');
  const [mesaNumero, setMesaNumero] = useState<number>(miTestigo?.mesaNumero || 1);
  const [tipoEleccion, setTipoEleccion] = useState<TipoEleccion>('concejo');

  // Estado para Concejo / Asamblea
  const [partidoId, setPartidoId] = useState<string>(partidos[0]?.id || '');
  const [votosLista, setVotosLista] = useState<string>('');
  const [votosPorNumero, setVotosPorNumero] = useState<Record<number, string>>({});

  // Estado para Alcaldía / Gobernación
  const [votosPorCandidato, setVotosPorCandidato] = useState<Record<string, string>>({});

  // Comunes
  const [votosBlanco, setVotosBlanco] = useState<string>('');
  const [votosNulos, setVotosNulos] = useState<string>('');
  const [fotoBase64, setFotoBase64] = useState<string | undefined>(undefined);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  const puestoActual = puestos.find(p => p.id === puestoId);
  const maxMesas = puestoActual?.mesasHabilitadas || 20;
  const munId = puestoActual?.municipioId || 'tulua';
  const depId = puestoActual?.departamentoId || 'valle';
  const esMunicipal = tipoEleccion === 'concejo' || tipoEleccion === 'alcaldia';
  const esLista = tipoEleccion === 'concejo' || tipoEleccion === 'asamblea';
  const territorioId = esMunicipal ? munId : depId;

  const munObj = municipios.find(m => m.id === munId);
  const totalCurules = esMunicipal
    ? (curulesMunicipio[munId] ?? munObj?.curules ?? 17)
    : 18;

  // Partidos habilitados en este territorio y elección
  const partidosHabilitados = partidos.filter(p => {
    const cfg = tarjetonConfigs.find(
      c => c.id === `${tipoEleccion}_${territorioId}_${p.id}`
    );
    return cfg ? cfg.habilitado : true;
  });

  const partidoActivoId = partidosHabilitados.some(p => p.id === partidoId)
    ? partidoId
    : (partidosHabilitados[0]?.id || '');

  const configPartidoActivo = tarjetonConfigs.find(
    c => c.id === `${tipoEleccion}_${territorioId}_${partidoActivoId}`
  );
  const esListaCerrada = configPartidoActivo?.esListaCerrada ?? false;
  const numerosActivos = configPartidoActivo
    ? configPartidoActivo.numeros.filter(n => n <= totalCurules)
    : Array.from({ length: totalCurules }, (_, i) => i + 1);

  // Candidatos para Alcaldía / Gobernación
  const cargoBuscado = tipoEleccion === 'alcaldia' ? 'alcaldia' : 'gobernacion';
  const candidatosEleccion = candidatos.filter(c => {
    const matchCargo = c.cargo === cargoBuscado;
    const matchTerritorio = esMunicipal
      ? (!c.municipioId || c.municipioId === munId)
      : (!c.departamentoId || c.departamentoId === depId);
    const partidoOk = partidosHabilitados.some(p => p.id === c.partidoId);
    return matchCargo && matchTerritorio && partidoOk;
  });

  const sumaNumeros = Object.values(votosPorNumero).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const sumaCandidatos = Object.values(votosPorCandidato).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const totalVotos = esLista
    ? (Number(votosLista) || 0) + sumaNumeros + (Number(votosBlanco) || 0) + (Number(votosNulos) || 0)
    : sumaCandidatos + (Number(votosBlanco) || 0) + (Number(votosNulos) || 0);

  const handleFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const comprimida = await comprimirImagen(file);
      setFotoBase64(comprimida);
    } catch {
      setMensaje({ tipo: 'err', texto: 'No se pudo procesar la foto del acta.' });
    }
  };

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puestoId) {
      setMensaje({ tipo: 'err', texto: 'Selecciona el puesto de votación.' });
      return;
    }

    setEnviando(true);
    setMensaje(null);
    try {
      await addActaE14({
        puestoId,
        mesaNumero: Number(mesaNumero),
        horaReporte: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        digitalizadoPor: `${currentActor?.nombre || 'Testigo'} (${tipoEleccion.toUpperCase()})`,
        votosCoalicion: esLista ? (Number(votosLista) || 0) + sumaNumeros : sumaCandidatos,
        votosAlianza: 0,
        votosUnidad: 0,
        votosOtros: 0,
        votosBlanco: Number(votosBlanco) || 0,
        votosNulos: Number(votosNulos) || 0,
        votosNoMarcados: 0,
        totalVotosUrna: totalVotos,
        estadoRevision: 'aprobada',
        fotoActaUrl: fotoBase64,
      });

      setMensaje({
        tipo: 'ok',
        texto: `Resultados (${tipoEleccion.toUpperCase()}) Mesa #${mesaNumero} enviados.`,
      });
      setVotosLista('');
      setVotosPorNumero({});
      setVotosPorCandidato({});
      setVotosBlanco('');
      setVotosNulos('');
      setFotoBase64(undefined);
    } catch {
      setMensaje({ tipo: 'err', texto: 'Error al enviar el acta E-14. Intenta de nuevo.' });
    } finally {
      setEnviando(false);
    }
  };

  const elecciones: Array<{ id: TipoEleccion; label: string }> = [
    { id: 'concejo', label: 'Concejo' },
    { id: 'alcaldia', label: 'Alcaldía' },
    { id: 'asamblea', label: 'Asamblea' },
    { id: 'gobernacion', label: 'Gobernación' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-[#0b1120] text-slate-100 p-4 pb-24 md:pb-8">
      <div className="max-w-md mx-auto space-y-3.5">
        {/* Encabezado mínimo */}
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
          <ShieldCheck className="w-5 h-5" style={{ color: accentColor }} />
          <span className="font-extrabold text-sm tracking-tight text-white">
            ELECTOAPP <span className="text-slate-400 font-medium">· Testigo</span>
          </span>
        </div>

        {/* Puesto y Mesa */}
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
              <MapPin className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>Puesto de votación</span>
            </label>
            <select
              value={puestoId}
              onChange={(e) => setPuestoId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              {puestos.length === 0 ? (
                <option value="">Sin puestos disponibles</option>
              ) : (
                puestos.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Mesa auditada
            </label>
            <select
              value={mesaNumero}
              onChange={(e) => setMesaNumero(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              {Array.from({ length: maxMesas }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>Mesa #{num}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Selector de Tipo de Elección */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {elecciones.map(el => {
            const active = tipoEleccion === el.id;
            return (
              <button
                key={el.id}
                type="button"
                onClick={() => setTipoEleccion(el.id)}
                style={active ? { backgroundColor: accentColor, color: '#ffffff' } : undefined}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  active ? 'shadow-md' : 'bg-[#111827] border border-slate-800 text-slate-400'
                }`}
              >
                {el.label}
              </button>
            );
          })}
        </div>

        {/* Cuadro de Resultados */}
        <form onSubmit={handleEnviar} className="bg-[#111827] border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white capitalize">
              {tipoEleccion} {esMunicipal ? (munObj?.nombre || '') : ''}
              {esLista ? ` (${totalCurules} curules)` : ''}
            </h2>
          </div>

          {mensaje && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                mensaje.tipo === 'ok'
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
              }`}
            >
              {mensaje.tipo === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{mensaje.texto}</span>
            </div>
          )}

          {esLista ? (
            <div className="space-y-3">
              {/* Selector de Partido habilitado en el municipio */}
              <select
                value={partidoActivoId}
                onChange={(e) => setPartidoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none"
              >
                {partidosHabilitados.length === 0 ? (
                  <option value="">No hay partidos habilitados en este municipio</option>
                ) : (
                  partidosHabilitados.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.siglas})
                    </option>
                  ))
                )}
              </select>

              {/* Votos Solo Partido (Lista) */}
              <div className="flex items-center justify-between gap-3 bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2">
                <span className="text-xs font-medium text-slate-300">Votos Solo Partido (Lista)</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="0"
                  value={votosLista}
                  onChange={(e) => setVotosLista(e.target.value)}
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-center text-sm font-bold text-white focus:outline-none"
                />
              </div>

              {/* Cuadrícula de números configurados para el partido */}
              {!esListaCerrada && numerosActivos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {numerosActivos.map(num => (
                    <div key={num} className="bg-slate-950/70 border border-slate-800 rounded-xl p-2 text-center">
                      <span className="text-[11px] font-bold text-slate-400 block mb-1">#{num}</span>
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="0"
                        value={votosPorNumero[num] || ''}
                        onChange={(e) =>
                          setVotosPorNumero(prev => ({ ...prev, [num]: e.target.value }))
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 text-center text-sm font-bold text-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Alcaldía / Gobernación: por candidato */
            <div className="space-y-2">
              {candidatosEleccion.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  No hay candidatos registrados para {tipoEleccion} en este territorio.
                </p>
              ) : (
                candidatosEleccion.map(c => {
                  const p = partidos.find(pt => pt.id === c.partidoId);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {c.nombre} {c.apellido || ''}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">{p?.nombre || 'Independiente'}</p>
                      </div>
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="0"
                        value={votosPorCandidato[c.id] || ''}
                        onChange={(e) =>
                          setVotosPorCandidato(prev => ({ ...prev, [c.id]: e.target.value }))
                        }
                        className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-center text-sm font-bold text-white shrink-0 focus:outline-none"
                      />
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* En Blanco, Nulos y Total */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">En Blanco</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="0"
                value={votosBlanco}
                onChange={(e) => setVotosBlanco(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 text-center text-xs font-bold text-white focus:outline-none"
              />
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2 text-center">
              <span className="text-[10px] text-slate-400 block mb-1">Nulos</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="0"
                value={votosNulos}
                onChange={(e) => setVotosNulos(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 text-center text-xs font-bold text-white focus:outline-none"
              />
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2 text-center flex flex-col justify-center">
              <span className="text-[10px] text-emerald-300 block">Total</span>
              <span className="text-sm font-extrabold text-emerald-400 font-mono">{totalVotos}</span>
            </div>
          </div>

          {/* Foto del Acta E-14 */}
          <label className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800/80 text-xs font-semibold text-slate-200 cursor-pointer transition-colors">
            <Camera className="w-4 h-4" />
            <span>{fotoBase64 ? 'Foto del Acta E-14 adjunta ✓' : 'Tomar foto del Acta E-14'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFoto}
              className="hidden"
            />
          </label>

          {/* Enviar */}
          <button
            type="submit"
            disabled={enviando}
            style={{ backgroundColor: accentColor }}
            className="w-full py-3 rounded-xl text-sm font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {enviando ? 'Enviando...' : `Guardar y Enviar Mesa #${mesaNumero}`}
          </button>
        </form>
      </div>
    </div>
  );
};
