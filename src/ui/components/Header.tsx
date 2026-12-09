import React from 'react';
import {
  RotateCcw,
  Undo2,
  HelpCircle,
  BarChart3,
  Battery,
  Trophy,
  MessageSquare,
  Radio,
} from 'lucide-react';
import { PersonaType, ThemeType, AppView, Race } from '../../domain/types';
import { PersonaSelector } from './PersonaSelector';
import { ThemeToggle } from './ThemeToggle';
import { RaceSelector } from './RaceSelector';

interface HeaderProps {
  races: Record<number, Race>;
  selectedRaceNumber: number;
  selectedPersona: PersonaType;
  currentView: AppView;
  theme: ThemeType;
  canUndo: boolean;
  undoCount?: number;
  lastUndoLabel?: string | null;
  onSelectRace: (raceNumber: number) => void;
  onSelectPersona: (persona: PersonaType) => void;
  onSelectView: (view: AppView) => void;
  onToggleTheme: () => void;
  onUndo: () => void;
  onRequestReset: () => void;
  onOpenHelp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  races,
  selectedRaceNumber,
  selectedPersona,
  currentView,
  theme,
  canUndo,
  undoCount = 0,
  lastUndoLabel = null,
  onSelectRace,
  onSelectPersona,
  onSelectView,
  onToggleTheme,
  onUndo,
  onRequestReset,
  onOpenHelp,
}) => {
  const currentRace = races[selectedRaceNumber];

  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard Estratégico', icon: <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> },
    { id: 'batteries', label: 'Baterias & Pilotos', icon: <Battery className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> },
    { id: 'results', label: 'Resultados & Classificação', icon: <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> },
    { id: 'feed', label: 'Feed da Corrida & Imprensa', icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> },
  ];

  return (
    <header className="border-b border-[#44403C] bg-[#1C1917]/95 sticky top-0 z-40 backdrop-blur shadow-md">
      {/* Linha 1: Marca + Navegação Global Oficial + Controles de Persona, Tema, Controle Explícito e Ajuda */}
      <div
        data-testid="header-row-1"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#292524]"
      >
        {/* Marca */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-[#EA580C] flex items-center justify-center text-[#FAFAF9]">
            <Radio className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-extrabold tracking-tight text-[#FAFAF9]">
              CAMPEONATO RC
            </h1>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#292524] text-[#F97316] border border-[#44403C]">
              WEB SPA
            </span>
          </div>
        </div>

        {/* Navegação Global das 4 Frentes (M18: Nomenclatura Oficial Unificada) */}
        <nav
          className="flex items-center gap-1 overflow-x-auto"
          aria-label="Navegação Global das Frentes de Trabalho"
        >
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition border whitespace-nowrap ${
                  isActive
                    ? 'bg-[#292524] text-[#FAFAF9] border-[#EA580C]'
                    : 'bg-transparent text-[#A8A29E] border-transparent hover:text-[#FAFAF9] hover:bg-[#292524]/70'
                }`}
              >
                {isActive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0"
                    aria-hidden="true"
                  />
                )}
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Utilidades Globais: Persona (M03), Tema (M05), Desfazer c/ Contador & Restaurar (M09), Ajuda Explícita (M24) */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <PersonaSelector
            selectedPersona={selectedPersona}
            onSelectPersona={onSelectPersona}
          />

          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />

          {/* Desfazer (M09 + M17: Controle Explícito com contador e descrição da última ação + M21 kbd U) */}
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              canUndo
                ? 'bg-[#292524] text-[#FAFAF9] border-[#0284C7] hover:border-[#F97316]'
                : 'bg-[#1C1917] text-[#78716C] border-[#292524] cursor-not-allowed'
            }`}
            aria-label="Desfazer última alteração (Atalho: U)"
            title={
              canUndo
                ? `Desfazer: ${lastUndoLabel ?? 'última alteração'} (${undoCount} ${undoCount === 1 ? 'ação disponível' : 'ações disponíveis'} — Atalho: U ou Ctrl+Z)`
                : 'Nenhuma alteração para desfazer (Atalho: U)'
            }
          >
            <Undo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Desfazer</span>
            {canUndo && undoCount > 0 ? (
              <span
                data-testid="undo-count-badge"
                className="px-1.5 py-0.2 rounded bg-[#0284C7] text-[#FAFAF9] text-[10px] font-mono font-bold"
              >
                {undoCount}
              </span>
            ) : (
              <kbd className="hidden 2xl:inline-flex items-center justify-center px-1 py-0.2 text-[10px] font-mono rounded bg-[#292524] text-[#78716C] border border-[#44403C]">
                U
              </kbd>
            )}
          </button>

          {/* Restaurar Avaliação (M09: Controle Explícito + Prevenção de Erros via Modal) */}
          <button
            type="button"
            onClick={onRequestReset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C1917] text-[#EAB308] border border-[#EAB308]/40 hover:bg-[#292524] hover:border-[#EAB308] transition"
            aria-label="Restaurar dados determinísticos da avaliação"
            title="Restaura o estado determinístico original das 6 Missões de Usabilidade (com confirmação)"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Restaurar</span>
          </button>

          {/* Ajuda & Regras (M24: H10 Ajuda e Documentação explícita) */}
          <button
            type="button"
            onClick={onOpenHelp}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C1917] text-[#FAFAF9] border border-[#44403C] hover:border-[#F97316] hover:bg-[#292524] transition"
            aria-label="Abrir regulamento do campeonato e atalhos de teclado (Atalho: ?)"
            title="Abrir Regulamento Oficial e Atalhos de Teclado (Atalho: ?)"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#F97316] shrink-0" aria-hidden="true" />
            <span>Ajuda &amp; Regras</span>
            <kbd className="hidden 2xl:inline-flex items-center justify-center px-1 py-0.2 text-[10px] font-mono rounded bg-[#292524] text-[#A8A29E] border border-[#44403C]">
              ?
            </kbd>
          </button>
        </div>
      </div>

      {/* Linha 2: Seletor Global de Provas + Contexto Completo da Etapa (M06) */}
      <div
        data-testid="header-row-2"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 py-1 bg-[#0C0A09]/70 flex flex-wrap items-center justify-between gap-2"
      >
        <RaceSelector
          races={races}
          selectedRaceNumber={selectedRaceNumber}
          onSelectRace={onSelectRace}
        />

        {currentRace && (
          <div className="hidden lg:flex items-center gap-2 text-xs text-[#A8A29E]">
            <span className="text-[#78716C]">Etapa ativa:</span>
            <span className="font-semibold text-[#FAFAF9]">{currentRace.name}</span>
            {currentRace.status === 'in_progress' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EA580C]/20 border border-[#EA580C] text-[#FAFAF9] font-mono text-[11px] font-bold">
                V{currentRace.currentLap}/{currentRace.totalLaps} • Faltam{' '}
                {Math.max(0, currentRace.totalLaps - currentRace.currentLap)}v
              </span>
            )}
          </div>
        )}
      </div>

      {/* M15 (H1): Barra de Progresso Temporal da Prova */}
      {currentRace && (
        <div
          role="progressbar"
          aria-label={`Progresso da Prova ${currentRace.number}`}
          aria-valuenow={currentRace.currentLap}
          aria-valuemin={0}
          aria-valuemax={currentRace.totalLaps}
          className="w-full h-1 bg-[#292524]"
        >
          <div
            className={`h-full transition-all duration-300 ${
              currentRace.status === 'completed'
                ? 'bg-[#16A34A]'
                : currentRace.status === 'in_progress'
                ? 'bg-[#EA580C]'
                : 'bg-[#44403C]'
            }`}
            style={{
              width: `${Math.min(
                100,
                Math.round((currentRace.currentLap / Math.max(1, currentRace.totalLaps)) * 100)
              )}%`,
            }}
          />
        </div>
      )}
    </header>
  );
};
