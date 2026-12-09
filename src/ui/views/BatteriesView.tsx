import React from 'react';
import { BatteryCharging, Shield, User, RefreshCw } from 'lucide-react';
import { ChampionshipStore } from '../../domain/ChampionshipStore';
import { BatteryHealthBadge } from '../components/SemanticBadge';

interface BatteriesViewProps {
  store: ChampionshipStore;
  onShowToast: (msg: string) => void;
}

export const BatteriesView: React.FC<BatteriesViewProps> = ({ store, onShowToast }) => {
  const state = store.getState();
  const raceNumber = state.selectedRaceNumber;
  const race = state.races[raceNumber];
  const results = state.raceResults[raceNumber] || [];

  const handlePitStop = (driverId: string) => {
    store.performPitStop(raceNumber, driverId);
    const driver = state.drivers.find((d) => d.id === driverId);
    onShowToast(`Pit stop realizado para ${driver?.name}: Bateria #2 instalada (100% / 7.4V).`);
  };

  return (
    <div className="space-y-6">
      {/* Seção 01: Monitor de Baterias e Autonomia */}
      <section className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#EA580C] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#EA580C] text-[#FAFAF9] font-mono text-xs font-black">
                01
              </span>
              <BatteryCharging className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#FAFAF9]">
                Monitor de Autonomia da Bateria — Prova {raceNumber}
              </h2>
            </div>
            <p className="text-xs text-[#A8A29E]">
              Acompanhamento de voltas realizadas por bateria, tensão (V), percentual de carga e projeção de autonomia.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((res) => {
            const driver = state.drivers.find((d) => d.id === res.driverId);
            const team = state.teams.find((t) => t.id === res.teamId);
            const health = res.batteryTelemetry.health;
            const cardBorder =
              health === 'critical'
                ? 'border-[#DC2626]'
                : health === 'warning'
                ? 'border-[#EAB308]'
                : 'border-[#44403C]';
            const voltageColor =
              health === 'ideal'
                ? 'text-[#16A34A]'
                : health === 'warning'
                ? 'text-[#EAB308]'
                : 'text-[#DC2626]';
            const barColor =
              health === 'ideal'
                ? 'bg-[#16A34A]'
                : health === 'warning'
                ? 'bg-[#EAB308]'
                : 'bg-[#DC2626]';

            return (
              <div
                key={res.driverId}
                className={`bg-[#1C1917] border ${cardBorder} rounded-xl p-4 shadow-md space-y-3`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black px-1.5 py-0.5 rounded bg-[#292524] text-[#FAFAF9] border border-[#44403C]">
                        #{driver?.number}
                      </span>
                      <h3 className="font-bold text-sm text-[#FAFAF9]">{driver?.name}</h3>
                    </div>
                    <span className="text-xs text-[#A8A29E] block mt-0.5">{team?.name}</span>
                  </div>
                  <BatteryHealthBadge
                    health={health}
                    showLaps
                    lapsRemaining={res.batteryTelemetry.estimatedLapsRemaining}
                  />
                </div>

                {/* Battery stats */}
                <div className="space-y-1.5 bg-[#292524] p-3 rounded-lg border border-[#44403C] text-xs">
                  <div className="flex justify-between text-[#A8A29E]">
                    <span>Bateria Ativa:</span>
                    <strong className="font-mono text-[#0284C7]">{res.activeBatteryId}</strong>
                  </div>
                  <div className="flex justify-between text-[#A8A29E]">
                    <span>Voltas com esta bateria:</span>
                    <strong className="font-mono text-[#F97316]">
                      {res.batteryTelemetry.lapsCompleted} voltas
                    </strong>
                  </div>
                  <div className="flex justify-between text-[#A8A29E]">
                    <span>Tensão / Carga:</span>
                    <strong className={`font-mono ${voltageColor}`}>
                      {res.batteryTelemetry.voltage}V ({res.batteryTelemetry.chargePercent}%)
                    </strong>
                  </div>
                  <div className="flex justify-between text-[#A8A29E]">
                    <span>Consumo Médio:</span>
                    <span className="font-mono text-[#FAFAF9]">
                      ~{res.batteryTelemetry.drainPerLap}% / volta
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#0C0A09] border border-[#44403C] rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${res.batteryTelemetry.chargePercent}%` }}
                  />
                </div>

                {/* Pit Stop Button for Race 4 in progress */}
                {race?.status === 'in_progress' && (
                  <button
                    type="button"
                    onClick={() => handlePitStop(res.driverId)}
                    className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg bg-[#292524] hover:bg-[#EA580C] text-[#FAFAF9] text-xs font-bold transition border border-[#44403C] hover:border-[#F97316]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Realizar Troca de Bateria (Pit Stop)</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Seção 02: Catálogo de Equipes e Pilotos */}
      <section className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#0284C7] p-4 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#0284C7] text-[#FAFAF9] font-mono text-xs font-black">
              02
            </span>
            <Shield className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#FAFAF9]">
              Catálogo Geral de Equipes e Pilotos
            </h2>
          </div>
          <p className="text-xs text-[#A8A29E]">
            Ficha técnica, chefes de equipe, perfis dos 12 pilotos e especificações de chassi RC.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.teams.map((team) => {
            const teamDrivers = state.drivers.filter((d) => d.teamId === team.id);

            return (
              <div
                key={team.id}
                className="bg-[#1C1917] border border-[#44403C] rounded-xl p-4 shadow-md space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#292524] pb-2.5">
                  <div>
                    <h3 className="font-extrabold text-[#FAFAF9] flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: team.color }}
                        aria-hidden="true"
                      />
                      <span>{team.name}</span>
                    </h3>
                    <span className="text-xs text-[#A8A29E]">Chefe: {team.teamPrincipal}</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#292524] text-[#F97316] border border-[#44403C]">
                    {team.shortCode}
                  </span>
                </div>

                <div className="text-xs bg-[#292524] p-2.5 rounded-lg border border-[#44403C]">
                  <span className="text-[#A8A29E] block text-[11px] font-semibold">
                    Especificações do Carro:
                  </span>
                  <span className="text-[#FAFAF9]">{team.carSpecs}</span>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#A8A29E] flex items-center gap-1">
                    <User className="w-3 h-3 text-[#0284C7]" aria-hidden="true" />
                    Pilotos da Equipe:
                  </span>
                  {teamDrivers.map((driver) => (
                    <div
                      key={driver.id}
                      className="p-2.5 rounded-lg bg-[#0C0A09]/70 border border-[#292524] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold text-[#FAFAF9]">
                        <span>
                          #{driver.number} {driver.name}
                        </span>
                        <span className="font-mono text-[#F97316] text-[11px]">
                          {driver.totalWins}V • {driver.totalPodiums}P
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A8A29E]">{driver.profile}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
