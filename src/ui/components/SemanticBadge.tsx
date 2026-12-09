import React from 'react';
import { CheckCircle2, PlayCircle, Calendar, BatteryCharging, AlertTriangle, AlertOctagon } from 'lucide-react';
import { RaceStatus, BatteryHealth } from '../../domain/types';

interface RaceStatusBadgeProps {
  status: RaceStatus;
  currentLap?: number;
  totalLaps?: number;
}

export const RaceStatusBadge: React.FC<RaceStatusBadgeProps> = ({
  status,
  currentLap = 0,
  totalLaps = 20,
}) => {
  if (status === 'completed') {
    return (
      <span
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/40"
        aria-label="Status: Concluída"
      >
        <CheckCircle2 className="w-3 h-3 text-[#16A34A] shrink-0" aria-hidden="true" />
        <span>Concluída</span>
      </span>
    );
  }

  if (status === 'in_progress') {
    return (
      <span
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#0C0A09]/35 text-[#FAFAF9] border border-[#FAFAF9]/30"
        aria-label={`Status: Ao Vivo na volta ${currentLap} de ${totalLaps}`}
      >
        <PlayCircle className="w-3 h-3 text-[#FAFAF9] shrink-0" aria-hidden="true" />
        <span>Ao Vivo ({currentLap}/{totalLaps})</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#292524] text-[#A8A29E] border border-[#44403C]"
      aria-label="Status: Agendada"
    >
      <Calendar className="w-3 h-3 text-[#78716C] shrink-0" aria-hidden="true" />
      <span>Agendada</span>
    </span>
  );
};

interface BatteryHealthBadgeProps {
  health: BatteryHealth;
  showLaps?: boolean;
  lapsRemaining?: number;
}

export const BatteryHealthBadge: React.FC<BatteryHealthBadgeProps> = ({
  health,
  showLaps = false,
  lapsRemaining,
}) => {
  // M13: Nunca usar "V" maiúsculo para voltas (reservado estritamente para Volts)
  if (health === 'ideal') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/50 shrink-0"
        title="Bateria em estado ideal para completar a prova"
      >
        <BatteryCharging className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
        <span>Ideal {showLaps && lapsRemaining !== undefined ? `(~${lapsRemaining} v.)` : '— Completa'}</span>
      </span>
    );
  }

  if (health === 'warning') {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/50 shrink-0"
        title="Atenção: desgaste alto, poupar equipamento ou avaliar box"
      >
        <AlertTriangle className="w-3.5 h-3.5 text-[#EAB308] shrink-0" aria-hidden="true" />
        <span>Atenção: Poupar {showLaps && lapsRemaining !== undefined ? `(~${lapsRemaining} v.)` : ''}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#DC2626]/20 text-[#DC2626] border border-[#DC2626]/60 shrink-0"
      title="Crítico: bateria não completará a prova, troca necessária"
    >
      <AlertOctagon className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
      <span>Crítico: Trocar {showLaps && lapsRemaining !== undefined ? `(~${lapsRemaining} v.)` : ''}</span>
    </span>
  );
};
