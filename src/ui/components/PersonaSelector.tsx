import React from 'react';
import { Wrench, Newspaper } from 'lucide-react';
import { PersonaType } from '../../domain/types';

interface PersonaSelectorProps {
  selectedPersona: PersonaType;
  onSelectPersona: (persona: PersonaType) => void;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  selectedPersona,
  onSelectPersona,
}) => {
  return (
    <div
      className="inline-flex items-center rounded-lg bg-[#292524] p-0.5 border border-[#44403C]"
      role="group"
      aria-label="Seletor de Modo de Trabalho por Persona"
    >
      <button
        type="button"
        onClick={() => onSelectPersona('tech_lead')}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
          selectedPersona === 'tech_lead'
            ? 'bg-[#EA580C] text-[#FAFAF9] shadow-sm'
            : 'text-[#A8A29E] hover:text-[#FAFAF9] hover:bg-[#1C1917]'
        }`}
        aria-pressed={selectedPersona === 'tech_lead'}
        title="Modo Técnico de Equipe: Roberto 'Beto' Almeida (Nitro RC) — Atalho: P"
      >
        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Técnico (Beto)</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectPersona('reporter')}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
          selectedPersona === 'reporter'
            ? 'bg-[#0284C7] text-[#FAFAF9] shadow-sm'
            : 'text-[#A8A29E] hover:text-[#FAFAF9] hover:bg-[#1C1917]'
        }`}
        aria-pressed={selectedPersona === 'reporter'}
        title="Modo Repórter: Camila Rocha (RC em Foco) — Atalho: P"
      >
        <Newspaper className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Repórter (Camila)</span>
      </button>
    </div>
  );
};
