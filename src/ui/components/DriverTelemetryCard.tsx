import React, { useState } from 'react';
import {
  Zap,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Trophy,
  Wrench,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Driver, DriverRaceResult, LapTelemetry, PaceStrategy, Race } from '../../domain/types';
import { BatteryHealthBadge } from './SemanticBadge';

interface DriverTelemetryCardProps {
  driver: Driver;
  result?: DriverRaceResult;
  teammateResult?: DriverRaceResult;
  race?: Race;
  isPrimaryDriver?: boolean;
  isFastestOfDuo?: boolean;
  onStrategyChange: (driverId: string, strategy: PaceStrategy) => void;
  onPitStop?: (driverId: string) => void;
}

export const computeLast3LapsAvgSeconds = (laps?: LapTelemetry[]): number | null => {
  if (!laps || laps.length === 0) return null;
  const recent = laps.slice(-3);
  return recent.reduce((acc, curr) => acc + curr.lapTimeSeconds, 0) / recent.length;
};

export const computeLast3LapsAvg = (laps?: LapTelemetry[]): string => {
  const avg = computeLast3LapsAvgSeconds(laps);
  if (avg === null) return '—';
  return `${avg.toFixed(3)}s`;
};

export const formatDeltaSeconds = (myVal?: number | null, mateVal?: number | null): string => {
  if (myVal === undefined || myVal === null || mateVal === undefined || mateVal === null) return '—';
  const diff = myVal - mateVal;
  if (Math.abs(diff) < 0.0005) return '0.000s';
  return `${diff > 0 ? '+' : ''}${diff.toFixed(3)}s`;
};

export const DriverTelemetryCard: React.FC<DriverTelemetryCardProps> = ({
  driver,
  result,
  teammateResult,
  race,
  isPrimaryDriver = true,
  isFastestOfDuo = false,
  onStrategyChange,
  onPitStop,
}) => {
  // Progressive Disclosure: menu de bateria e estratégia abre sob demanda ao clicar no botão
  const [showBatteryMenu, setShowBatteryMenu] = useState(false);
  const [showDiagnostic, setShowDiagnostic] = useState(false);

  const telemetry = result?.batteryTelemetry;
  const isLive = race?.status === 'in_progress';
  const batteryHealth = telemetry?.health ?? 'ideal';

  const remainingLaps = Math.max(0, (race?.totalLaps ?? 20) - (result?.lapsCompleted ?? 0));
  const estLaps = telemetry?.estimatedLapsRemaining ?? 0;
  const canCompleteRace = estLaps >= remainingLaps && batteryHealth === 'ideal';
  const isMarginalBattery = estLaps >= remainingLaps && batteryHealth === 'warning';

  const myAvg3 = computeLast3LapsAvgSeconds(result?.laps);
  const mateAvg3 = computeLast3LapsAvgSeconds(teammateResult?.laps);
  const lastLapDelta = formatDeltaSeconds(result?.lastLapTimeSeconds, teammateResult?.lastLapTimeSeconds);
  const bestLapDelta = formatDeltaSeconds(result?.bestLapTimeSeconds, teammateResult?.bestLapTimeSeconds);
  const avg3Delta = formatDeltaSeconds(myAvg3, mateAvg3);

  const laps = result?.laps || [];
  const hasPacingDrop =
    laps.length >= 3 &&
    laps[laps.length - 1].lapTimeSeconds > laps[laps.length - 2].lapTimeSeconds &&
    laps[laps.length - 2].lapTimeSeconds > laps[laps.length - 3].lapTimeSeconds;

  const chargePercent = telemetry?.chargePercent ?? 0;
  const drainPerLap = telemetry?.drainPerLap ?? 4.2;
  const neededForFinishPercent = Math.min(96, Math.max(0, Math.round(remainingLaps * drainPerLap)));

  const estLapsAttack = Math.max(0, Math.floor(chargePercent / 5.5));
  const estLapsNormal = Math.max(0, Math.floor(chargePercent / 4.2));
  const estLapsSave = Math.max(0, Math.floor(chargePercent / 3.2));
  const attackCausesCutoff = isLive && remainingLaps > 0 && estLapsAttack < remainingLaps;
  const projectedCutoffLap = Math.min(
    race?.totalLaps ?? 20,
    (result?.lapsCompleted ?? 14) + estLapsAttack
  );
  const isSaveRecommended = isLive && !canCompleteRace && result?.paceStrategy !== 'save_battery';
  const canDoPitStop = isLive && Boolean(onPitStop) && result?.activeBatteryId !== 'BAT-02';
  const strategyLabel =
    result?.paceStrategy === 'attack'
      ? 'Ataque'
      : result?.paceStrategy === 'save_battery'
      ? 'Poupar Bateria'
      : 'Normal';

  const batteryBarColor =
    batteryHealth === 'ideal'
      ? 'bg-[#16A34A]'
      : batteryHealth === 'warning'
      ? 'bg-[#EAB308]'
      : 'bg-[#DC2626]';

  const cardBorderColor =
    batteryHealth === 'critical'
      ? 'border-[#DC2626]'
      : batteryHealth === 'warning'
      ? 'border-[#EAB308]'
      : 'border-[#44403C]';

  const isInPointsZone = (result?.position ?? 99) <= 5;

  return (
    <div
      data-testid={`driver-telemetry-card-${driver.id}`}
      className={`bg-[#1C1917] border ${cardBorderColor} rounded-xl p-4 shadow-md space-y-3`}
    >
      {/* Cabeçalho Compacto do Piloto */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#292524]">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span
            data-testid="driver-number-badge"
            className={`px-2 py-0.5 rounded-md bg-[#292524] text-[#FAFAF9] font-mono font-extrabold text-xs border-2 ${
              isPrimaryDriver ? 'border-[#EA580C]' : 'border-[#44403C]'
            }`}
          >
            #{driver.number}
          </span>
          <h3
            className="text-base font-extrabold text-[#FAFAF9] truncate"
            title={driver.carModel}
          >
            {driver.name}
          </h3>
          {isFastestOfDuo && (
            <span
              title="Melhor volta da dupla nesta prova"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/50"
            >
              <Trophy className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Recorde</span>
            </span>
          )}
        </div>

        <div
          className={`px-2.5 py-0.5 rounded-lg bg-[#292524] border font-mono tabular-nums text-lg font-black shrink-0 ${
            isInPointsZone
              ? 'border-[#EA580C] text-[#FAFAF9]'
              : 'border-[#44403C] text-[#A8A29E]'
          }`}
          title="Posição Atual na Prova"
        >
          P{result?.position ?? '—'}
        </div>
      </div>

      {/* 4 KPIs Numéricos Enxutos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left text-xs">
        <div className="bg-[#292524] px-2.5 py-2 rounded-lg border border-[#44403C]">
          <span className="text-[#A8A29E] block text-[10px] font-semibold">Última</span>
          <span className="text-sm font-bold font-mono tabular-nums text-[#FAFAF9] block">
            {result?.lastLapFormatted ?? '—'}
          </span>
          <span className="text-[10px] font-mono tabular-nums text-[#78716C] block">
            Δ Dupla: {lastLapDelta}
          </span>
        </div>

        <div className="bg-[#292524] px-2.5 py-2 rounded-lg border border-[#44403C]">
          <span className="text-[#A8A29E] block text-[10px] font-semibold">Média 3v</span>
          <span className="text-sm font-bold font-mono tabular-nums text-[#FAFAF9] block">
            {computeLast3LapsAvg(result?.laps)}
          </span>
          <span className="text-[10px] font-mono tabular-nums text-[#78716C] block">
            {avg3Delta}
          </span>
        </div>

        <div className="bg-[#292524] px-2.5 py-2 rounded-lg border border-[#44403C]">
          <span className="text-[#A8A29E] block text-[10px] font-semibold">Melhor</span>
          <span className="text-sm font-bold font-mono tabular-nums text-[#16A34A] block">
            {result?.bestLapFormatted ?? '—'}
          </span>
          <span className="text-[10px] font-mono tabular-nums text-[#78716C] block">
            {bestLapDelta}
          </span>
        </div>

        <div
          className={`px-2.5 py-2 rounded-lg border ${
            hasPacingDrop
              ? 'bg-[#EA580C]/15 border-[#EA580C]'
              : 'bg-[#16A34A]/15 border-[#16A34A]/60'
          }`}
        >
          <span
            className={`block text-[10px] font-bold ${
              hasPacingDrop ? 'text-[#F97316]' : 'text-[#16A34A]'
            }`}
          >
            Ritmo
          </span>
          <span className="text-sm font-bold font-mono tabular-nums text-[#FAFAF9] block">
            {result?.estimatedLapFormatted ?? result?.lastLapFormatted ?? '—'}
          </span>
          <span
            className={`text-[10px] font-semibold block ${
              hasPacingDrop ? 'text-[#EAB308]' : 'text-[#16A34A]'
            }`}
          >
            {hasPacingDrop ? 'Queda nas 3v' : 'Estável'}
          </span>
        </div>
      </div>

      {/* Botão Gatilho do Menu de Bateria & Estratégia (abre sob demanda ao clique do técnico) */}
      <button
        type="button"
        data-testid="toggle-battery-menu-btn"
        onClick={() => setShowBatteryMenu((prev) => !prev)}
        aria-expanded={showBatteryMenu}
        aria-label={`Abrir ou fechar menu de bateria e estratégia de ${driver.name}`}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition text-left ${
          showBatteryMenu
            ? 'bg-[#292524] border-[#F97316] text-[#FAFAF9]'
            : batteryHealth === 'critical'
            ? 'bg-[#DC2626]/12 border-[#DC2626]/70 hover:border-[#DC2626] text-[#FAFAF9]'
            : batteryHealth === 'warning'
            ? 'bg-[#EAB308]/12 border-[#EAB308]/60 hover:border-[#F97316] text-[#FAFAF9]'
            : 'bg-[#292524] border-[#44403C] hover:border-[#F97316] text-[#FAFAF9]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Zap className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold truncate">Bateria &amp; Ritmo</span>
          <span className="text-[11px] font-mono text-[#A8A29E] shrink-0">
            {result?.activeBatteryId ?? 'BAT-01'} • {chargePercent}%
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {telemetry && (
            <BatteryHealthBadge
              health={telemetry.health}
              showLaps
              lapsRemaining={telemetry.estimatedLapsRemaining}
            />
          )}
          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#A8A29E]">
            <span className="hidden sm:inline">{showBatteryMenu ? 'Fechar' : 'Opções'}</span>
            {showBatteryMenu ? (
              <ChevronUp className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#A8A29E]" aria-hidden="true" />
            )}
          </span>
        </div>
      </button>

      {/* Menu Expansível de Bateria & Estratégia (visível somente quando o operador abrir) */}
      {showBatteryMenu && (
        <div data-testid="battery-menu-drawer" className="space-y-3 pt-0.5">
          {/* Bloco de Bateria Limpo + Diagnóstico Sob Demanda */}
          <div className="bg-[#0C0A09]/60 p-3 rounded-lg border border-[#44403C] space-y-2.5">
            {/* Sub-grid de 4 células numéricas (rótulos de 1 palavra) */}
            <div
              data-testid="battery-metrics-grid"
              className="grid grid-cols-4 gap-1.5 text-xs"
            >
              <div className="bg-[#292524] px-2 py-1 rounded border border-[#44403C]">
                <span className="text-[9px] uppercase text-[#78716C] block">Pack</span>
                <span className="font-mono font-bold text-[#FAFAF9] text-[11px]">{result?.activeBatteryId ?? 'BAT-01'}</span>
              </div>
              <div className="bg-[#292524] px-2 py-1 rounded border border-[#44403C]">
                <span className="text-[9px] uppercase text-[#78716C] block">Voltas</span>
                <span className="font-mono font-bold text-[#FAFAF9] text-[11px]">{telemetry?.lapsCompleted ?? 0} voltas</span>
              </div>
              <div className="bg-[#292524] px-2 py-1 rounded border border-[#44403C]">
                <span className="text-[9px] uppercase text-[#78716C] block">Tensão</span>
                <span className="font-mono font-bold text-[#FAFAF9] text-[11px]">
                  {(telemetry?.voltage ?? 7.4).toFixed(2)} V
                </span>
              </div>
              <div className="bg-[#292524] px-2 py-1 rounded border border-[#44403C]">
                <span className="text-[9px] uppercase text-[#78716C] block">Uso</span>
                <span className="font-mono font-bold text-[#FAFAF9] text-[11px]">{drainPerLap} %/volta</span>
              </div>
            </div>

            {/* Barra Física LiPo 2S */}
            <div className="space-y-1">
              <div
                data-testid="battery-lipo-bar"
                className="relative w-full h-3 rounded bg-[#292524] border border-[#44403C] overflow-hidden"
                aria-label={`Carga da bateria em ${chargePercent}%`}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-[#DC2626]/20 pointer-events-none"
                  style={{ width: '20%' }}
                />
                <div
                  className={`h-full transition-all duration-300 ${batteryBarColor}`}
                  style={{ width: `${Math.min(100, Math.max(0, chargePercent))}%` }}
                />
                <div
                  data-testid="lipo-cutoff-marker"
                  className="absolute inset-y-0 w-0.5 bg-[#DC2626]"
                  style={{ left: '20%' }}
                  title="Corte ESC: 20% (6.6 V)"
                />
                {isLive && (
                  <div
                    data-testid="lipo-target-v20-marker"
                    className="absolute inset-y-0 w-0.5 bg-[#FAFAF9]"
                    style={{ left: `${neededForFinishPercent}%` }}
                    title={`Meta V20: ~${neededForFinishPercent}%`}
                  />
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#A8A29E] gap-2">
                <span className="font-mono font-bold text-[#FAFAF9]">Carga Atual: {chargePercent}%</span>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-sm bg-[#DC2626]" aria-hidden="true" />
                    Corte ESC: 20% (6.6 V)
                  </span>
                  {isLive && (
                    <span className="inline-flex items-center gap-1 text-[#FAFAF9]">
                      <span className="w-1.5 h-1.5 rounded-sm bg-[#FAFAF9]" aria-hidden="true" />
                      Meta V20: ~{neededForFinishPercent}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Faixa Compacta de Status + Botão "Diagnóstico" + Pit Stop Direto */}
            {isLive && telemetry && (
              <div className="space-y-2">
                <div
                  className={`px-2.5 py-2 rounded-lg border text-[11px] flex items-center justify-between gap-2 flex-wrap ${
                    canCompleteRace
                      ? 'bg-[#16A34A]/12 border-[#16A34A]/45 text-[#FAFAF9]'
                      : isMarginalBattery
                      ? 'bg-[#EAB308]/12 border-[#EAB308]/60 text-[#FAFAF9]'
                      : 'bg-[#DC2626]/15 border-[#DC2626]/70 text-[#FAFAF9]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold min-w-0">
                    {canCompleteRace ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                    ) : isMarginalBattery ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#EAB308] shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertOctagon className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {canCompleteRace
                        ? `Completa as ${remainingLaps} voltas restantes com segurança (~${estLaps} voltas de autonomia)`
                        : isMarginalBattery
                        ? `Limite de autonomia (~${estLaps}v p/ ${remainingLaps}v restantes)`
                        : `Bateria insuficiente (~${estLaps}v estimadas p/ ${remainingLaps}v restantes)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!canCompleteRace && canDoPitStop && (
                      <button
                        type="button"
                        data-testid="pit-stop-action-btn"
                        onClick={() => onPitStop?.(driver.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#292524] hover:bg-[#1C1917] text-[#FAFAF9] border border-[#F97316] text-[10px] font-bold transition"
                        title="Chamar aos boxes (+15s) para instalar BAT-02 com 100% / 7.40 V"
                      >
                        <Wrench className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
                        <span>Box (+15s)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid="toggle-diagnostic-btn"
                      onClick={() => setShowDiagnostic((prev) => !prev)}
                      aria-expanded={showDiagnostic}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#292524] hover:border-[#F97316] text-[#A8A29E] hover:text-[#FAFAF9] border border-[#44403C] text-[10px] font-semibold transition"
                    >
                      <span>{showDiagnostic ? 'Ocultar' : 'Diagnóstico'}</span>
                      {showDiagnostic ? (
                        <ChevronUp className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3 h-3" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Painel Expandido Sob Demanda (3 Passos de Nielsen H9) */}
                {showDiagnostic && (
                  <div
                    data-testid="battery-diagnostic-3steps"
                    className="p-2.5 rounded-lg bg-[#292524] border border-[#44403C] text-[11px] space-y-1 text-[#FAFAF9]"
                  >
                    <p>
                      <strong className="text-[#A8A29E]">Sintoma:</strong>{' '}
                      {hasPacingDrop
                        ? `Queda contínua nas últimas 3 voltas (${result?.lastLapFormatted ?? '—'}).`
                        : `Ritmo estável (${result?.lastLapFormatted ?? '—'}).`}
                    </p>
                    <p>
                      <strong className="text-[#A8A29E]">Causa:</strong>{' '}
                      Tensão em <strong className="font-mono">{telemetry.voltage.toFixed(2)} V</strong> ({chargePercent}%) com consumo de {drainPerLap} %/volta (~{estLaps}v estimadas p/ {remainingLaps}v restantes).
                    </p>
                    <p>
                      <strong className="text-[#A8A29E]">Recuperação:</strong>{' '}
                      {canCompleteRace
                        ? 'Nenhuma ação necessária — autonomia cobre a prova com margem.'
                        : `Selecione "Poupar Bateria" (~${estLapsSave}v, mantém posição) ou clique em "Box (+15s)" para instalar BAT-02 (100% / 7.40 V).`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Seletor de Ritmo Ultra-Limpo */}
          {isLive ? (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onStrategyChange(driver.id, 'attack')}
                aria-label={`Estratégia Ataque para ${driver.name}`}
                aria-pressed={result?.paceStrategy === 'attack'}
                className={`px-2.5 py-2 rounded-lg text-left transition border flex flex-col gap-0.5 ${
                  result?.paceStrategy === 'attack'
                    ? 'bg-[#DC2626] text-[#FAFAF9] border-[#FAFAF9]'
                    : attackCausesCutoff
                    ? 'bg-[#292524] text-[#A8A29E] border-dashed border-[#DC2626]/70 hover:border-[#DC2626]'
                    : 'bg-[#292524] text-[#A8A29E] border-[#44403C] hover:text-[#FAFAF9] hover:border-[#F97316]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold">Ataque</span>
                  {attackCausesCutoff && (
                    <span
                      data-testid="attack-risk-warning"
                      className="text-[9px] font-bold text-[#EAB308] inline-flex items-center gap-0.5"
                      title={`Risco de corte de bateria na Volta ${projectedCutoffLap}`}
                    >
                      <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
                      V{projectedCutoffLap}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono opacity-85">−0.35s/v • ~{estLapsAttack}v</span>
              </button>

              <button
                type="button"
                onClick={() => onStrategyChange(driver.id, 'normal')}
                aria-label={`Estratégia Normal para ${driver.name}`}
                aria-pressed={result?.paceStrategy === 'normal'}
                className={`px-2.5 py-2 rounded-lg text-left transition border flex flex-col gap-0.5 ${
                  result?.paceStrategy === 'normal'
                    ? 'bg-[#292524] text-[#FAFAF9] border-[#FAFAF9]'
                    : 'bg-[#292524] text-[#A8A29E] border-[#44403C] hover:text-[#FAFAF9] hover:border-[#F97316]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold flex items-center gap-1">
                    {result?.paceStrategy === 'normal' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" aria-hidden="true" />
                    )}
                    Normal
                  </span>
                  {result?.paceStrategy === 'normal' && (
                    <span className="text-[9px] font-bold text-[#0284C7]">ATUAL</span>
                  )}
                </div>
                <span className="text-[10px] font-mono opacity-85">Base • ~{estLapsNormal}v</span>
              </button>

              <button
                type="button"
                onClick={() => onStrategyChange(driver.id, 'save_battery')}
                aria-label={`Estratégia Poupar Bateria para ${driver.name}`}
                aria-pressed={result?.paceStrategy === 'save_battery'}
                className={`px-2.5 py-2 rounded-lg text-left transition border flex flex-col gap-0.5 ${
                  result?.paceStrategy === 'save_battery'
                    ? 'bg-[#16A34A] text-[#FAFAF9] border-[#FAFAF9]'
                    : isSaveRecommended
                    ? 'bg-[#EA580C] text-[#FAFAF9] border-[#F97316] hover:bg-[#F97316]'
                    : 'bg-[#292524] text-[#A8A29E] border-[#44403C] hover:text-[#FAFAF9] hover:border-[#F97316]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold">Poupar Bateria</span>
                  {result?.paceStrategy === 'save_battery' ? (
                    <span className="text-[9px] font-bold">ATUAL</span>
                  ) : isSaveRecommended ? (
                    <span className="px-1 rounded bg-[#FAFAF9] text-[#EA580C] text-[8.5px] font-black">
                      RECOMENDADO
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] font-mono opacity-95">
                  +0.40s/v • ~{estLapsSave}v{estLapsSave >= remainingLaps ? ' ✓' : ''}
                </span>
              </button>
            </div>
          ) : race?.status === 'completed' ? (
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#292524]/70 border border-[#44403C] text-[11px] text-[#A8A29E]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#78716C]" aria-hidden="true" />
                <span>Ritmo final: <strong className="text-[#FAFAF9]">{strategyLabel}</strong></span>
              </span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
