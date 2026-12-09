import React, { useState } from 'react';
import {
  Play,
  Pause,
  FastForward,
  Undo2,
  Trophy,
  TrendingDown,
  RefreshCw,
  Timer,
  Users,
  Gauge,
  Info,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  ChevronRight,
} from 'lucide-react';
import { ChampionshipStore } from '../../domain/ChampionshipStore';
import { PaceStrategy } from '../../domain/types';
import { DriverTelemetryCard, formatDeltaSeconds } from '../components/DriverTelemetryCard';

interface DashboardViewProps {
  store: ChampionshipStore;
  onShowToast: (msg: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ store, onShowToast }) => {
  const [lapFilter, setLapFilter] = useState<'last5' | 'all' | 'alerts'>('last5');
  const [lapSortOrder, setLapSortOrder] = useState<'desc' | 'asc'>('desc');
  const [lapDensity, setLapDensity] = useState<'compact' | 'detailed'>('compact');
  // Progressive Disclosure: regras e legendas detalhadas sob demanda
  const [showScoringRule, setShowScoringRule] = useState(false);
  const [showTableLegend, setShowTableLegend] = useState(false);

  const state = store.getState();
  const raceNumber = state.selectedRaceNumber;
  const race = state.races[raceNumber];
  const selectedTeam = state.teams.find((t) => t.id === state.selectedTeamId) || state.teams[0];
  const raceResults = state.raceResults[raceNumber] || [];

  const [driverAId, driverBId] = selectedTeam.driverIds;
  const driverA = state.drivers.find((d) => d.id === driverAId)!;
  const driverB = state.drivers.find((d) => d.id === driverBId)!;
  const resultA = raceResults.find((r) => r.driverId === driverAId);
  const resultB = raceResults.find((r) => r.driverId === driverBId);

  const standingsUpToRace = race?.status === 'completed' ? raceNumber : Math.min(raceNumber - 1, 3);
  const effectiveStandingsRace = Math.max(1, standingsUpToRace);
  const teamStandings = store.getTeamStandings(effectiveStandingsRace);
  const driverStandings = store.getDriverStandings(effectiveStandingsRace);

  const selectedTeamStanding = teamStandings.find((ts) => ts.teamId === selectedTeam.id);
  const driverAStanding = driverStandings.find((ds) => ds.driverId === driverA.id);
  const driverBStanding = driverStandings.find((ds) => ds.driverId === driverB.id);

  const projectedPointsA = resultA ? store.getOfficialPoints(resultA.position) : 0;
  const projectedPointsB = resultB ? store.getOfficialPoints(resultB.position) : 0;
  const projectedTeamPoints = projectedPointsA + projectedPointsB;

  const isDriverAFastestOfDuo =
    resultA !== undefined &&
    resultB !== undefined &&
    resultA.bestLapTimeSeconds <= resultB.bestLapTimeSeconds;
  const isDriverBFastestOfDuo =
    resultA !== undefined &&
    resultB !== undefined &&
    resultB.bestLapTimeSeconds < resultA.bestLapTimeSeconds;
  const fastestDriverOfDuo = isDriverAFastestOfDuo ? driverA : isDriverBFastestOfDuo ? driverB : null;
  const fastestResultOfDuo = isDriverAFastestOfDuo ? resultA : isDriverBFastestOfDuo ? resultB : null;

  const handleStrategyChange = (driverId: string, strategy: PaceStrategy) => {
    store.setPaceStrategy(raceNumber, driverId, strategy);
    const drv = state.drivers.find((d) => d.id === driverId);
    const stratName =
      strategy === 'attack' ? 'Ataque' : strategy === 'save_battery' ? 'Poupar Bateria' : 'Normal';
    onShowToast(`Estratégia de ${drv?.name ?? 'Piloto'} alterada para ${stratName}.`);
  };

  const handlePitStop = (driverId: string) => {
    store.performPitStop(raceNumber, driverId);
    const drv = state.drivers.find((d) => d.id === driverId);
    onShowToast(`Pit Stop executado para ${drv?.name ?? 'Piloto'}: BAT-02 instalada (100% / 7.40 V, +15s).`);
  };

  const handleAdvanceLap = () => {
    const advanced = store.advanceSimulationLap(raceNumber);
    if (advanced) {
      const updatedRace = store.getState().races[raceNumber];
      onShowToast(
        updatedRace.status === 'completed'
          ? `Volta ${updatedRace.currentLap}/20 concluída! Bandeirada final na Prova ${raceNumber}!`
          : `Simulação avançou para a Volta ${updatedRace.currentLap}/${updatedRace.totalLaps}.`
      );
    }
  };

  const handleUndo = () => {
    if (store.canUndo()) {
      store.undo();
      onShowToast('Última ação desfeita com sucesso.');
    }
  };

  const lapsA = resultA?.laps || [];
  const lapsB = resultB?.laps || [];
  const maxLapCount = Math.max(lapsA.length, lapsB.length);
  const selectedTeamIndex = state.teams.findIndex((t) => t.id === selectedTeam.id);
  const lapsRemainingInRace = race ? Math.max(0, race.totalLaps - race.currentLap) : 0;

  const scoringRules: { pos: number; label: string; pts: number; isOverflow?: boolean }[] = [
    { pos: 1, label: '1º:10', pts: 10 },
    { pos: 2, label: '2º:6', pts: 6 },
    { pos: 3, label: '3º:3', pts: 3 },
    { pos: 4, label: '4º:2', pts: 2 },
    { pos: 5, label: '5º:1', pts: 1 },
    { pos: 6, label: '6º+:0', pts: 0, isOverflow: true },
  ];

  const isRuleHighlighted = (rule: { pos: number; isOverflow?: boolean }) => {
    const posA = resultA?.position;
    const posB = resultB?.position;
    if (rule.isOverflow) {
      return (posA !== undefined && posA >= 6) || (posB !== undefined && posB >= 6);
    }
    return posA === rule.pos || posB === rule.pos;
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Mapa Visual das 3 Sessões — Deixa a estrutura do Dashboard clara de cara */}
      <nav
        data-testid="dashboard-section-nav"
        aria-label="Mapa das sessões do dashboard"
        className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5"
      >
        <button
          type="button"
          onClick={() => scrollToSection('sec-global')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1C1917] hover:bg-[#292524] border border-[#EA580C]/60 text-xs font-bold text-[#FAFAF9] transition whitespace-nowrap"
        >
          <span className="px-1.5 py-0.5 rounded bg-[#EA580C] text-[#FAFAF9] font-mono text-[10px] font-black leading-none">
            01
          </span>
          <span>Panorama Global</span>
        </button>

        <ChevronRight className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={() => scrollToSection('sec-pilotos')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1C1917] hover:bg-[#292524] border border-[#0284C7]/60 text-xs font-bold text-[#FAFAF9] transition whitespace-nowrap"
        >
          <span className="px-1.5 py-0.5 rounded bg-[#0284C7] text-[#FAFAF9] font-mono text-[10px] font-black leading-none">
            02
          </span>
          <span>Pilotos</span>
        </button>

        <ChevronRight className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={() => scrollToSection('sec-voltas')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1C1917] hover:bg-[#292524] border border-[#44403C] hover:border-[#F97316] text-xs font-bold text-[#FAFAF9] transition whitespace-nowrap"
        >
          <span className="px-1.5 py-0.5 rounded bg-[#44403C] text-[#FAFAF9] font-mono text-[10px] font-black leading-none">
            03
          </span>
          <span>Volta a Volta</span>
        </button>
      </nav>

      {/* =====================================================================
          SESSÃO 01 — PANORAMA GLOBAL (Etapa, Motor, Equipe & Pontuação)
         ===================================================================== */}
      <section
        id="sec-global"
        data-testid="dashboard-section-global"
        aria-labelledby="sec-global-title"
        className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#EA580C] p-3.5 sm:p-4 space-y-3 scroll-mt-24"
      >
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded-md bg-[#EA580C] text-[#FAFAF9] font-mono text-xs font-black tracking-tight shrink-0">
            01
          </span>
          <Gauge className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />
          <h2
            id="sec-global-title"
            className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#FAFAF9] whitespace-nowrap"
          >
            Panorama Global
          </h2>
          <div
            className="h-px flex-1 bg-gradient-to-r from-[#EA580C]/50 via-[#44403C]/60 to-transparent"
            aria-hidden="true"
          />
          <span className="text-[11px] font-mono text-[#A8A29E] hidden sm:inline whitespace-nowrap">
            Etapa &amp; Equipe
          </span>
        </div>

        {/* Faixa Enxuta de Controle do Motor / Modo da Prova (zero texto redundante) */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm font-extrabold text-[#FAFAF9]">{selectedTeam.name}</span>
          <span className="text-xs text-[#78716C]">•</span>
          <span className="text-xs font-semibold text-[#A8A29E]">{race?.circuit}</span>
          {race?.status === 'in_progress' && (
            <span className="px-2 py-0.5 rounded bg-[#EA580C]/15 border border-[#EA580C]/50 text-[#FAFAF9] font-mono text-[11px] font-bold">
              V{race.currentLap}/{race.totalLaps} • Faltam {lapsRemainingInRace}v
            </span>
          )}
        </div>

        {/* Controles do Motor Determinístico (Ao Vivo) ou Estado Preventivo Somente Leitura */}
        {race?.status === 'in_progress' ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span
              data-testid="simulation-status-pill"
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold border ${
                state.isSimulationPaused
                  ? 'bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/50'
                  : 'bg-[#16A34A]/15 text-[#16A34A] border-[#16A34A]/50'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  state.isSimulationPaused ? 'bg-[#EAB308]' : 'bg-[#16A34A] animate-pulse'
                }`}
                aria-hidden="true"
              />
              <span>{state.isSimulationPaused ? 'Pausado' : 'Rodando'}</span>
            </span>

            <span className="text-[11px] font-semibold text-[#A8A29E] hidden sm:inline">
              Simulação Prova {race.number} (Volta {race.currentLap}/{race.totalLaps}):
            </span>

            <button
              type="button"
              onClick={() => {
                store.toggleSimulation();
                onShowToast(
                  state.isSimulationPaused ? 'Simulação retomada.' : 'Simulação pausada.'
                );
              }}
              aria-label={
                state.isSimulationPaused
                  ? 'Retomar simulação (Atalho: Espaço)'
                  : 'Pausar simulação (Atalho: Espaço)'
              }
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] border border-[#44403C] text-xs font-semibold transition"
            >
              {state.isSimulationPaused ? (
                <Play className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5 text-[#EAB308]" aria-hidden="true" />
              )}
              <span>{state.isSimulationPaused ? 'Retomar' : 'Pausar'}</span>
            </button>

            <button
              type="button"
              onClick={handleAdvanceLap}
              disabled={race.currentLap >= race.totalLaps}
              aria-label="Avançar uma Volta na simulação"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0284C7] hover:bg-[#0284C7]/90 disabled:bg-[#292524] disabled:text-[#78716C] text-[#FAFAF9] text-xs font-bold transition"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>+1v</span>
            </button>

            {store.canUndo() && (
              <button
                type="button"
                onClick={handleUndo}
                aria-label="Desfazer última ação estratégica"
                className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] border border-[#0284C7] text-xs font-semibold transition"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : race?.status === 'completed' ? (
          <div
            data-testid="readonly-race-banner"
            className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#292524] border border-[#16A34A]/50 text-xs"
          >
            <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
            <span className="font-bold text-[#FAFAF9]">Prova {race.number}</span>
            <span className="text-[#A8A29E]">• Modo Análise Histórica</span>
          </div>
        ) : race?.status === 'scheduled' ? (
          <div
            data-testid="scheduled-race-banner"
            className="flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-[#292524] border border-[#EAB308]/50 text-xs"
          >
            <span className="font-bold text-[#EAB308]">Agendada</span>
            <button
              type="button"
              onClick={() => {
                store.selectRace(4);
                onShowToast('Retornado para a Prova 4 (Ao Vivo).');
              }}
              className="px-2.5 py-0.5 rounded bg-[#EA580C] hover:bg-[#F97316] text-[#FAFAF9] text-xs font-bold transition"
            >
              Voltar à Prova 4
            </button>
          </div>
        ) : null}
      </div>

      {/* 3 Cards Compactos de Resumo (números em foco + Regra sob demanda) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Card 1: Seletor de Equipe */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl px-4 py-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="team-selector"
              className="text-[11px] text-[#A8A29E] uppercase font-bold flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Equipe ({selectedTeamIndex + 1}/{state.teams.length})</span>
            </label>
            <span className="text-xs font-bold text-[#F97316]">
              {selectedTeamStanding?.position ?? 1}º Geral
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: selectedTeam.color }}
              aria-hidden="true"
            />
            <select
              id="team-selector"
              aria-label="Selecionar Equipe no Painel Estratégico"
              value={selectedTeam.id}
              onChange={(e) => {
                const newTeamId = e.target.value;
                store.selectTeam(newTeamId);
                const t = state.teams.find((tm) => tm.id === newTeamId);
                onShowToast(`Equipe ${t?.name ?? newTeamId} selecionada.`);
              }}
              className="w-full bg-[#292524] text-[#FAFAF9] text-sm font-extrabold px-2.5 py-1 rounded-lg border border-[#F97316]/70 hover:border-[#F97316] cursor-pointer transition"
            >
              {state.teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name} ({team.shortCode})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Card 2: Pontos Acumulados */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl px-4 py-3 flex flex-col justify-between gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#A8A29E] uppercase font-bold">Pontos Gerais</span>
            <span
              data-testid="team-standing-gap-badge"
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                (selectedTeamStanding?.position ?? 1) === 1
                  ? 'bg-[#16A34A]/15 text-[#16A34A] border-[#16A34A]/50'
                  : 'bg-[#292524] text-[#F97316] border-[#44403C]'
              }`}
            >
              {(selectedTeamStanding?.position ?? 1) === 1
                ? '1º • Líder'
                : `Gap p/ Líder: -${selectedTeamStanding?.gapToLeader ?? 0} pts`}
            </span>
          </div>

          <div className="text-2xl font-black font-mono tabular-nums text-[#FAFAF9]">
            {selectedTeamStanding?.totalPoints ?? 0} pts
          </div>

          <div className="text-[11px] text-[#A8A29E] truncate">
            {driverA.name}: {driverAStanding?.totalPoints ?? 0} pts + {driverB.name}:{' '}
            {driverBStanding?.totalPoints ?? 0} pts
          </div>
        </div>

        {/* Card 3: Projeção da Prova + Botão Sob Demanda "Regra" */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl px-4 py-3 flex flex-col justify-between gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#A8A29E] uppercase font-bold">
              Projeção P{raceNumber}
            </span>
            <button
              type="button"
              data-testid="toggle-scoring-rule-btn"
              onClick={() => setShowScoringRule((prev) => !prev)}
              aria-expanded={showScoringRule}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#292524] hover:border-[#F97316] text-[#A8A29E] hover:text-[#FAFAF9] border border-[#44403C] text-[10px] font-semibold transition"
            >
              <span>Regra</span>
              {showScoringRule ? (
                <ChevronUp className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-black font-mono tabular-nums text-[#0284C7]">
              +{projectedTeamPoints} pts
            </span>
            <span className="text-xs font-semibold text-[#FAFAF9] font-mono tabular-nums">
              → {(selectedTeamStanding?.totalPoints ?? 0) + projectedTeamPoints} pts
            </span>
          </div>

          <div className="text-[11px] text-[#A8A29E] truncate">
            {driverA.name}: P{resultA?.position ?? '—'} ({projectedPointsA} pts) • {driverB.name}: P
            {resultB?.position ?? '—'} ({projectedPointsB} pts)
          </div>

          {/* Progressive Disclosure: Régua de pontuação só aparece ao clicar em "Regra" */}
          {showScoringRule && (
            <div
              data-testid="scoring-rule-ruler"
              className="flex items-center gap-1 flex-wrap pt-1.5 border-t border-[#292524] mt-1"
              aria-label="Régua de pontuação oficial por colocação"
            >
              {scoringRules.map((rule) => {
                const active = isRuleHighlighted(rule);
                return (
                  <span
                    key={rule.pos}
                    data-testid={`rule-chip-${rule.pos}`}
                    data-active={active ? 'true' : 'false'}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      active
                        ? 'bg-[#EA580C] text-[#FAFAF9] border-[#F97316]'
                        : 'bg-[#292524] text-[#78716C] border-[#44403C]'
                    }`}
                  >
                    {rule.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
      </section>

      {/* =====================================================================
          SESSÃO 02 — PILOTOS DA EQUIPE (Telemetria Lado a Lado + Bateria)
         ===================================================================== */}
      <section
        id="sec-pilotos"
        data-testid="dashboard-section-drivers"
        aria-labelledby="sec-pilotos-title"
        className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#0284C7] p-3.5 sm:p-4 space-y-3 scroll-mt-24"
      >
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded-md bg-[#0284C7] text-[#FAFAF9] font-mono text-xs font-black tracking-tight shrink-0">
            02
          </span>
          <Users className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
          <h2
            id="sec-pilotos-title"
            className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#FAFAF9] whitespace-nowrap"
          >
            Pilotos da Equipe
          </h2>
          <div
            className="h-px flex-1 bg-gradient-to-r from-[#0284C7]/50 via-[#44403C]/60 to-transparent"
            aria-hidden="true"
          />
          <span className="text-[11px] font-mono text-[#A8A29E] hidden sm:inline whitespace-nowrap">
            #{driverA.number} {driverA.name.split(' ')[0]} × #{driverB.number} {driverB.name.split(' ')[0]}
          </span>
        </div>

        {/* Comparativo Lado a Lado dos Dois Pilotos da Equipe */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DriverTelemetryCard
            driver={driverA}
            result={resultA}
            teammateResult={resultB}
            race={race}
            isPrimaryDriver
            isFastestOfDuo={isDriverAFastestOfDuo}
            onStrategyChange={handleStrategyChange}
            onPitStop={handlePitStop}
          />

          <DriverTelemetryCard
            driver={driverB}
            result={resultB}
            teammateResult={resultA}
            race={race}
            isPrimaryDriver={false}
            isFastestOfDuo={isDriverBFastestOfDuo}
            onStrategyChange={handleStrategyChange}
            onPitStop={handlePitStop}
          />
        </div>
      </section>

      {/* =====================================================================
          SESSÃO 03 — VOLTA A VOLTA (Tabela Comparativa Histórica)
         ===================================================================== */}
      <section
        id="sec-voltas"
        data-testid="dashboard-section-laps"
        aria-labelledby="sec-voltas-title"
        className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#78716C] p-3.5 sm:p-4 space-y-3 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 flex-wrap flex-1 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-[#44403C] text-[#FAFAF9] font-mono text-xs font-black tracking-tight shrink-0">
              03
            </span>
            <Timer className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />
            <h2
              id="sec-voltas-title"
              className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#FAFAF9] whitespace-nowrap"
            >
              Volta a Volta ({race?.name.split('—')[0]?.trim() || `Prova ${raceNumber}`})
            </h2>
            <button
              type="button"
              data-testid="toggle-table-legend-btn"
              onClick={() => setShowTableLegend((prev) => !prev)}
              aria-expanded={showTableLegend}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#292524] hover:border-[#F97316] text-[#A8A29E] hover:text-[#FAFAF9] border border-[#44403C] text-[10px] font-semibold transition"
            >
              <Info className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
              <span>Legenda</span>
              {showTableLegend ? (
                <ChevronUp className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
            <div
              className="h-px flex-1 bg-gradient-to-r from-[#78716C]/50 via-[#44403C]/60 to-transparent hidden md:block"
              aria-hidden="true"
            />
          </div>

          {fastestDriverOfDuo && fastestResultOfDuo && (
            <div
              data-testid="duo-fastest-lap-summary"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1C1917] border border-[#44403C] text-xs text-[#FAFAF9] shrink-0"
            >
              <Trophy className="w-3.5 h-3.5 text-[#F97316] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#F97316]">{fastestDriverOfDuo.name}</strong>{' '}
                <strong className="font-mono tabular-nums text-[#16A34A]">{fastestResultOfDuo.bestLapFormatted}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl p-3.5 shadow-md space-y-3">

        {/* Progressive Disclosure: Legenda da Tabela só abre quando o operador clicar */}
        {showTableLegend && (
          <div
            data-testid="delta-header-legend"
            className="px-3 py-2 rounded-lg bg-[#292524] border border-[#44403C] text-[11px] text-[#A8A29E] flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            <span>
              <strong className="text-[#FAFAF9]">Delta:</strong> (−) {driverA.name.split(' ')[0]} +rápido • (+) {driverB.name.split(' ')[0]} +rápido
            </span>
            <span>
              <strong className="text-[#EAB308]">Queda de Ritmo:</strong> piora ≥ +0.35s vs volta anterior
            </span>
            <span>
              <strong className="text-[#0284C7]">PIT:</strong> troca para BAT-02
            </span>
          </div>
        )}

        {/* M08 (Filtros + Ordem Decrescente) + M10 (Densidade Adaptável) */}
        {maxLapCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              data-testid="lap-filter-bar"
              role="group"
              aria-label="Filtros rápidos da tabela de voltas"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#292524] border border-[#44403C]"
            >
              {(
                [
                  { id: 'last5', label: 'Últimas 5v' },
                  { id: 'all', label: `Todas (${maxLapCount}v)` },
                  { id: 'alerts', label: 'Só Alertas' },
                ] as const
              ).map((f) => (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => setLapFilter(f.id)}
                  aria-pressed={lapFilter === f.id}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    lapFilter === f.id
                      ? 'bg-[#EA580C] text-[#FAFAF9]'
                      : 'text-[#A8A29E] hover:text-[#FAFAF9] hover:bg-[#1C1917]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Toggle Ordem Decrescente / Crescente */}
              <button
                type="button"
                data-testid="lap-sort-toggle"
                onClick={() => setLapSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] border border-[#44403C] text-xs font-semibold transition"
                title="Alternar ordem das voltas na tabela"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                <span>{lapSortOrder === 'desc' ? '↓ Recentes primeiro' : '↑ V1 → V20'}</span>
              </button>

              {/* M10: Alternador de Densidade Compacto | Detalhado */}
              <div
                data-testid="lap-density-toggle"
                role="group"
                aria-label="Modo de densidade da tabela"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#292524] border border-[#44403C]"
              >
                <button
                  type="button"
                  onClick={() => setLapDensity('compact')}
                  aria-pressed={lapDensity === 'compact'}
                  className={`px-2.5 py-0.5 rounded text-xs font-semibold transition ${
                    lapDensity === 'compact'
                      ? 'bg-[#1C1917] text-[#FAFAF9] border border-[#F97316]'
                      : 'text-[#A8A29E] hover:text-[#FAFAF9]'
                  }`}
                >
                  Compacto
                </button>
                <button
                  type="button"
                  onClick={() => setLapDensity('detailed')}
                  aria-pressed={lapDensity === 'detailed'}
                  className={`px-2.5 py-0.5 rounded text-xs font-semibold transition ${
                    lapDensity === 'detailed'
                      ? 'bg-[#1C1917] text-[#FAFAF9] border border-[#F97316]'
                      : 'text-[#A8A29E] hover:text-[#FAFAF9]'
                  }`}
                >
                  Detalhado
                </button>
              </div>
            </div>
          </div>
        )}

        {maxLapCount === 0 ? (
          <div className="p-6 text-center text-xs text-[#A8A29E] bg-[#0C0A09]/60 rounded-lg border border-[#44403C]">
            Nenhuma volta registrada para esta prova ({race?.status === 'scheduled' ? 'Prova Agendada' : 'Sem dados'}).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table
              aria-label="Tabela Comparativa de Voltas da Dupla"
              className="w-full text-left text-xs"
            >
              <thead className="bg-[#292524] text-[#A8A29E] uppercase tracking-wider text-[11px] border-b border-[#44403C]">
                <tr>
                  <th className="py-2 px-3">Volta</th>
                  <th className="py-2 px-3 text-[#FAFAF9]">
                    #{driverA.number} {driverA.name.split(' ')[0]}
                  </th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3 text-[#FAFAF9]">
                    #{driverB.number} {driverB.name.split(' ')[0]}
                  </th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3 text-right text-[#F97316] font-extrabold">
                    Δ ({driverA.name.split(' ')[0]} − {driverB.name.split(' ')[0]})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292524] font-medium">
                {(() => {
                  const allRows = Array.from({ length: maxLapCount }, (_, idx) => {
                    const lapA = lapsA[idx];
                    const lapB = lapsB[idx];
                    const prevLapA = idx > 0 ? lapsA[idx - 1] : undefined;
                    const prevLapB = idx > 0 ? lapsB[idx - 1] : undefined;
                    const lapNum = lapA?.lapNumber ?? lapB?.lapNumber ?? idx + 1;

                    const isBestA =
                      lapA !== undefined &&
                      resultA !== undefined &&
                      Math.abs(lapA.lapTimeSeconds - resultA.bestLapTimeSeconds) < 0.0005;
                    const isBestB =
                      lapB !== undefined &&
                      resultB !== undefined &&
                      Math.abs(lapB.lapTimeSeconds - resultB.bestLapTimeSeconds) < 0.0005;

                    const diffPrevA =
                      lapA && prevLapA ? lapA.lapTimeSeconds - prevLapA.lapTimeSeconds : null;
                    const diffPrevB =
                      lapB && prevLapB ? lapB.lapTimeSeconds - prevLapB.lapTimeSeconds : null;

                    const isDropA = diffPrevA !== null && diffPrevA >= 0.35;
                    const isDropB = diffPrevB !== null && diffPrevB >= 0.35;

                    const isPitA = Boolean(
                      lapA?.isPitStop ||
                        (prevLapA !== undefined && lapA !== undefined && lapA.batteryId !== prevLapA.batteryId)
                    );
                    const isPitB = Boolean(
                      lapB?.isPitStop ||
                        (prevLapB !== undefined && lapB !== undefined && lapB.batteryId !== prevLapB.batteryId)
                    );

                    const deltaVal =
                      lapA && lapB ? lapA.lapTimeSeconds - lapB.lapTimeSeconds : null;
                    const deltaFormatted = formatDeltaSeconds(
                      lapA?.lapTimeSeconds,
                      lapB?.lapTimeSeconds
                    );

                    const hasAnyEvent = isBestA || isBestB || isDropA || isDropB || isPitA || isPitB;
                    const isLiveLap = race?.status === 'in_progress' && lapNum === race.currentLap;

                    return {
                      lapNum,
                      lapA,
                      lapB,
                      prevLapA,
                      prevLapB,
                      isBestA,
                      isBestB,
                      isDropA,
                      isDropB,
                      isPitA,
                      isPitB,
                      diffPrevA,
                      diffPrevB,
                      deltaVal,
                      deltaFormatted,
                      hasAnyEvent,
                      isLiveLap,
                    };
                  });

                  const filteredRows =
                    lapFilter === 'last5'
                      ? allRows.slice(-5)
                      : lapFilter === 'alerts'
                      ? allRows.filter((r) => r.hasAnyEvent || r.isLiveLap)
                      : allRows;

                  const orderedRows =
                    lapSortOrder === 'desc' ? [...filteredRows].reverse() : filteredRows;

                  const cellPy = lapDensity === 'detailed' ? 'py-3' : 'py-2';

                  return orderedRows.map((row) => (
                    <tr
                      key={row.lapNum}
                      className={`transition ${
                        row.isLiveLap
                          ? 'bg-[#DC2626]/12 border-l-2 border-l-[#DC2626]'
                          : 'hover:bg-[#292524]/60'
                      }`}
                    >
                      <td className={`${cellPy} px-3 font-mono tabular-nums font-bold text-[#FAFAF9]`}>
                        <div className="flex items-center gap-1.5">
                          <span>V{row.lapNum}</span>
                          {row.isLiveLap && (
                            <span className="px-1.5 py-0.5 rounded bg-[#DC2626] text-[#FAFAF9] text-[9px] font-extrabold uppercase">
                              AO VIVO
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Piloto A + Tag Bateria (M16) */}
                      <td className={`${cellPy} px-3 font-mono tabular-nums text-[#FAFAF9]`}>
                        {row.lapA ? (
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={row.isLiveLap && row.isDropA ? 'text-[#DC2626] font-extrabold' : ''}>
                                {row.lapA.formattedTime}
                              </span>
                              <span className="text-[10px] text-[#F97316] font-semibold">
                                (P{row.lapA.position})
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${
                                  row.isPitA
                                    ? 'bg-[#0284C7]/20 text-[#0284C7] border-[#0284C7]/50'
                                    : 'bg-[#292524] text-[#78716C] border-[#44403C]'
                                }`}
                              >
                                {row.isPitA ? `PIT → ${row.lapA.batteryId}` : row.lapA.batteryId}
                              </span>
                            </div>
                            {lapDensity === 'detailed' && row.diffPrevA !== null && row.prevLapA && (
                              <span
                                className={`text-[10px] block mt-0.5 ${
                                  row.diffPrevA >= 0.35
                                    ? 'text-[#EAB308]'
                                    : row.diffPrevA < 0
                                    ? 'text-[#16A34A]'
                                    : 'text-[#78716C]'
                                }`}
                              >
                                {row.diffPrevA >= 0 ? '+' : ''}
                                {row.diffPrevA.toFixed(3)}s vs V{row.prevLapA.lapNumber}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#78716C]">—</span>
                        )}
                      </td>

                      {/* Destaques Piloto A (M08: sem caixas repetitivas para estável) */}
                      <td className={`${cellPy} px-3`}>
                        <div className="flex flex-wrap gap-1 items-center">
                          {row.isBestA && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/50 text-[10px] font-bold">
                              <Trophy className="w-3 h-3 shrink-0" aria-hidden="true" /> Melhor Volta
                            </span>
                          )}
                          {row.isDropA && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/50 text-[10px] font-bold">
                              <TrendingDown className="w-3 h-3 shrink-0" aria-hidden="true" /> Queda de Ritmo
                            </span>
                          )}
                          {row.isPitA && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0284C7]/20 text-[#0284C7] border border-[#0284C7]/50 text-[10px] font-bold">
                              <RefreshCw className="w-3 h-3 shrink-0" aria-hidden="true" /> Troca de Bateria
                            </span>
                          )}
                          {!row.isBestA && !row.isDropA && !row.isPitA && (
                            <span className="text-[11px] text-[#78716C]">—</span>
                          )}
                        </div>
                      </td>

                      {/* Piloto B + Tag Bateria (M16) */}
                      <td className={`${cellPy} px-3 font-mono tabular-nums text-[#FAFAF9]`}>
                        {row.lapB ? (
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span>{row.lapB.formattedTime}</span>
                              <span className="text-[10px] text-[#A8A29E]">
                                (P{row.lapB.position})
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${
                                  row.isPitB
                                    ? 'bg-[#0284C7]/20 text-[#0284C7] border-[#0284C7]/50'
                                    : 'bg-[#292524] text-[#78716C] border-[#44403C]'
                                }`}
                              >
                                {row.isPitB ? `PIT → ${row.lapB.batteryId}` : row.lapB.batteryId}
                              </span>
                            </div>
                            {lapDensity === 'detailed' && row.diffPrevB !== null && row.prevLapB && (
                              <span className="text-[10px] text-[#78716C] block mt-0.5">
                                {row.diffPrevB >= 0 ? '+' : ''}
                                {row.diffPrevB.toFixed(3)}s vs V{row.prevLapB.lapNumber}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#78716C]">—</span>
                        )}
                      </td>

                      {/* Destaques Piloto B */}
                      <td className={`${cellPy} px-3`}>
                        <div className="flex flex-wrap gap-1 items-center">
                          {row.isBestB && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/50 text-[10px] font-bold">
                              <Trophy className="w-3 h-3 shrink-0" aria-hidden="true" /> Melhor Volta
                            </span>
                          )}
                          {row.isDropB && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/50 text-[10px] font-bold">
                              <TrendingDown className="w-3 h-3 shrink-0" aria-hidden="true" /> Queda de Ritmo
                            </span>
                          )}
                          {row.isPitB && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0284C7]/20 text-[#0284C7] border border-[#0284C7]/50 text-[10px] font-bold">
                              <RefreshCw className="w-3 h-3 shrink-0" aria-hidden="true" /> Troca de Bateria
                            </span>
                          )}
                          {!row.isBestB && !row.isDropB && !row.isPitB && (
                            <span className="text-[11px] text-[#78716C]">—</span>
                          )}
                        </div>
                      </td>

                      {/* Delta com cor semântica oficial */}
                      <td
                        className={`${cellPy} px-3 text-right font-mono tabular-nums font-bold ${
                          row.deltaVal !== null && row.deltaVal < 0
                            ? 'text-[#16A34A]'
                            : row.deltaVal !== null && row.deltaVal >= 0.8
                            ? 'text-[#DC2626]'
                            : row.deltaVal !== null && row.deltaVal > 0
                            ? 'text-[#EAB308]'
                            : 'text-[#A8A29E]'
                        }`}
                      >
                        <span>{row.deltaFormatted}</span>
                        {lapDensity === 'detailed' && row.deltaVal !== null && Math.abs(row.deltaVal) >= 0.001 && (
                          <span className="block text-[9px] font-sans font-semibold opacity-85">
                            {row.deltaVal < 0
                              ? `${driverA.name.split(' ')[0]} +rápido`
                              : `${driverB.name.split(' ')[0]} +rápido`}
                          </span>
                        )}
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </section>
    </div>
  );
};
