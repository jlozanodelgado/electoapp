import { useElectoralStore } from '../store/electoralStore';
import { useSecurityStore } from '../store/securityStore';

export const DEFAULT_ACCENT_COLOR = '#10b981';

/**
 * Resuelve el candidato y partido político al que está amarrado el actor activo
 * (directamente por candidatoId o indirectamente vía leaderId) y devuelve el color
 * principal del partido para tematizar la interfaz.
 */
export function usePartyTheme() {
  const { actors: secActors, currentActorId } = useSecurityStore(state => ({
    actors: state.actors,
    currentActorId: state.currentActorId,
  }));
  const { actors: elecActors, candidatos, partidos, actorId } = useElectoralStore(state => ({
    actors: state.actors,
    candidatos: state.candidatos,
    partidos: state.partidos,
    actorId: state.actorId,
  }));

  const activeId = currentActorId || actorId;
  const activeActor =
    secActors.find(a => a.id === activeId) ||
    elecActors.find(a => a.id === activeId);

  let candidatoId = activeActor?.candidatoId;
  if (!candidatoId && activeActor?.leaderId) {
    const leader =
      secActors.find(a => a.id === activeActor.leaderId) ||
      elecActors.find(a => a.id === activeActor.leaderId);
    candidatoId = leader?.candidatoId;
  }

  const candidato = candidatoId ? candidatos.find(c => c.id === candidatoId) : undefined;
  const partido = candidato?.partidoId
    ? partidos.find(p => p.id === candidato.partidoId)
    : undefined;

  const accentColor = partido?.color || DEFAULT_ACCENT_COLOR;
  const hasPartyTheme = Boolean(partido?.color);

  return {
    accentColor,
    hasPartyTheme,
    partido,
    candidato,
  };
}
