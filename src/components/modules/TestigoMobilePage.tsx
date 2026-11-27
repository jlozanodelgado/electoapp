import React, { useState } from 'react';
import { useElectoralStore } from '../../store/electoralStore';
import { useSecurityStore } from '../../store/securityStore';
import { usePartyTheme } from '../../hooks/usePartyTheme';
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
  const { puestos, testigos, actorId, addActaE14 } = useElectoralStore();
  const currentActor = useSecurityStore(state => state.currentActor());
  const { accentColor } = usePartyTheme();

  // Buscar si el testigo tiene puesto/mesa asignado
  const miTestigo = testigos.find(
    t => t.nombre.toLowerCase() === (currentActor?.nombre || '').toLowerCase() || t.leaderId === actorId
  );

  const [puestoId, setPuestoId] = useState<string>(miTestigo?.puestoId || puestos[0]?.id || '');
  const [mesaNumero, setMesaNumero] = useState<number>(miTestigo?.mesaNumero || 1);

  const [votosCoalicion, setVotosCoalicion] = useState<string>('');
  const [votosAlianza, setVotosAlianza] = useState<string>('');
  const [votosUnidad, setVotosUnidad] = useState<string>('');
  const [votosOtros, setVotosOtros] = useState<string>('');
  const [votosBlanco, setVotosBlanco] = useState<string>('');
  const [votosNulos, setVotosNulos] = useState<string>('');
  const [votosNoMarcados, setVotosNoMarcados] = useState<string>('');
  const [fotoBase64, setFotoBase64] = useState<string | undefined>(undefined);

  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  const puestoActual = puestos.find(p => p.id === puestoId);
  const maxMesas = puestoActual?.mesasHabilitadas || 20;

  const totalUrna =
    (Number(votosCoalicion) || 0) +
    (Number(votosAlianza) || 0) +
    (Number(votosUnidad) || 0) +
    (Number(votosOtros) || 0) +
    (Number(votosBlanco) || 0) +
    (Number(votosNulos) || 0) +
    (Number(votosNoMarcados) || 0);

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
        digitalizadoPor: currentActor?.nombre || 'Testigo Móvil',
        votosCoalicion: Number(votosCoalicion) || 0,
        votosAlianza: Number(votosAlianza) || 0,
        votosUnidad: Number(votosUnidad) || 0,
        votosOtros: Number(votosOtros) || 0,
        votosBlanco: Number(votosBlanco) || 0,
        votosNulos: Number(votosNulos) || 0,
        votosNoMarcados: Number(votosNoMarcados) || 0,
        totalVotosUrna: totalUrna,
        estadoRevision: 'aprobada',
        fotoActaUrl: fotoBase64,
      });

      setMensaje({
        tipo: 'ok',
        texto: `Resultados de la Mesa #${mesaNumero} enviados correctamente.`,
      });
      setVotosCoalicion('');
      setVotosAlianza('');
      setVotosUnidad('');
      setVotosOtros('');
      setVotosBlanco('');
      setVotosNulos('');
      setVotosNoMarcados('');
      setFotoBase64(undefined);
    } catch {
      setMensaje({ tipo: 'err', texto: 'Error al enviar el acta E-14. Intenta de nuevo.' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0b1120] text-slate-100 p-4 pb-24 md:pb-8">
      <div className="max-w-md mx-auto space-y-4">
        {/* Encabezado mínimo */}
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
          <ShieldCheck className="w-5 h-5" style={{ color: accentColor }} />
          <span className="font-extrabold text-sm tracking-tight text-white">
            ELECTOAPP <span className="text-slate-400 font-medium">· Testigo</span>
          </span>
        </div>

        {/* Tarjeta de Puesto y Mesa */}
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4 space-y-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
              <MapPin className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>Puesto de votación</span>
            </label>
            <select
              value={puestoId}
              onChange={(e) => setPuestoId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500"
            >
              {puestos.length === 0 ? (
                <option value="">Sin puestos disponibles</option>
              ) : (
                puestos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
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
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500"
            >
              {Array.from({ length: maxMesas }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>
                  Mesa #{num}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cuadro de Resultados Acta E-14 */}
        <form onSubmit={handleEnviar} className="bg-[#111827] border border-slate-800 rounded-2xl p-4 space-y-4">
          <h2 className="text-base font-bold text-white">Resultados Acta E-14</h2>

          {mensaje && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                mensaje.tipo === 'ok'
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
              }`}
            >
              {mensaje.tipo === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{mensaje.texto}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Coalición', val: votosCoalicion, set: setVotosCoalicion },
              { label: 'Alianza', val: votosAlianza, set: setVotosAlianza },
              { label: 'Unidad', val: votosUnidad, set: setVotosUnidad },
              { label: 'Otros', val: votosOtros, set: setVotosOtros },
              { label: 'En Blanco', val: votosBlanco, set: setVotosBlanco },
              { label: 'Nulos', val: votosNulos, set: setVotosNulos },
              { label: 'No Marcados', val: votosNoMarcados, set: setVotosNoMarcados },
            ].map(campo => (
              <div key={campo.label}>
                <label className="block text-xs text-slate-400 mb-1">{campo.label}</label>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="0"
                  value={campo.val}
                  onChange={(e) => campo.set(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-center text-base font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs text-slate-400 mb-1">Total Urna</label>
              <div className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2.5 text-center text-base font-extrabold text-emerald-400 font-mono">
                {totalUrna}
              </div>
            </div>
          </div>

          {/* Botón de cámara / foto */}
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

          {/* Botón principal Enviar */}
          <button
            type="submit"
            disabled={enviando}
            style={{ backgroundColor: accentColor }}
            className="w-full py-3 rounded-xl text-sm font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {enviando ? 'Enviando...' : 'Enviar Resultados E-14'}
          </button>
        </form>
      </div>
    </div>
  );
};
