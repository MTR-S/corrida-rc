import React from 'react';
import { Flag } from 'lucide-react';
import { Race } from '../../domain/types';
import { RaceStatusBadge } from './SemanticBadge';

interface RaceSelectorProps {
  races: Record<number, Race>;
  selectedRaceNumber: number;
  onSelectRace: (raceNumber: number) => void;
}

export const RaceSelector: React.FC<RaceSelectorProps> = ({
  races,
  selectedRaceNumber,
  onSelectRace,
}) => {
  return (
    <nav
      className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-thin"
      aria-label="Seletor Global de Provas do Campeonato"
    >
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-1.5 mr-1 shrink-0">
        <Flag className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
        Etapas:
      </span>

      {[1, 2, 3, 4, 5].map((num) => {
        const race = races[num];
        const isSelected = selectedRaceNumber === num;

        return (
          <button
            type="button"
            key={num}
            onClick={() => onSelectRace(num)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition shrink-0 border ${
              isSelected
                ? 'bg-[#EA580C] text-[#FAFAF9] border-[#F97316] shadow-sm'
                : 'bg-[#1C1917] text-[#A8A29E] border-[#44403C] hover:border-[#F97316] hover:text-[#FAFAF9] hover:bg-[#292524]'
            }`}
            aria-pressed={isSelected}
            aria-label={`Selecionar Prova ${num}: ${race ? race.name : ''} (Atalho: tecla ${num})`}
            title={`Atalho: Tecla ${num} — ${race?.name ?? `Prova ${num}`}`}
          >
            <span
              className={`flex items-center justify-center w-4 h-4 rounded text-[10px] font-mono font-bold ${
                isSelected ? 'bg-[#0C0A09]/30 text-[#FAFAF9]' : 'bg-[#292524] text-[#A8A29E]'
              }`}
            >
              {num}
            </span>
            <span className="hidden sm:inline font-semibold">
              {race ? `P${num}` : `Prova ${num}`}
            </span>
            {race && (
              <RaceStatusBadge
                status={race.status}
                currentLap={race.currentLap}
                totalLaps={race.totalLaps}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
