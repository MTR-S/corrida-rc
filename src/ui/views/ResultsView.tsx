import React, { useState } from 'react';
import { Trophy, Medal, Award, Copy, Check, Filter, Info } from 'lucide-react';
import { ChampionshipStore } from '../../domain/ChampionshipStore';
import { RaceStatusBadge } from '../components/SemanticBadge';

interface ResultsViewProps {
  store: ChampionshipStore;
  onShowToast: (msg: string) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ store, onShowToast }) => {
  const state = store.getState();
  const raceNumber = state.selectedRaceNumber;
  const race = state.races[raceNumber];
  const results = state.raceResults[raceNumber] || [];

  const [standingsTab, setStandingsTab] = useState<'drivers' | 'teams'>('drivers');
  const [historicalRaceFilter, setHistoricalRaceFilter] = useState<number>(3);
  const [copied, setCopied] = useState(false);

  const driverStandings = store.getDriverStandings(historicalRaceFilter);
  const teamStandings = store.getTeamStandings(historicalRaceFilter);

  // Top 3 for podium
  const p1 = results.find((r) => r.position === 1);
  const p2 = results.find((r) => r.position === 2);
  const p3 = results.find((r) => r.position === 3);

  const getDriver = (id?: string) => state.drivers.find((d) => d.id === id);
  const getTeam = (id?: string) => state.teams.find((t) => t.id === id);

  const handleCopyResults = () => {
    let text = `=== RESULTADOS DA ${race?.name.toUpperCase()} ===\n`;
    results.forEach((r) => {
      const d = getDriver(r.driverId);
      const t = getTeam(r.teamId);
      text += `P${r.position} - #${d?.number} ${d?.name} (${t?.shortCode}) - Melh. Volta: ${r.bestLapFormatted} - Última: ${r.lastLapFormatted} - Pontos: ${store.getOfficialPoints(r.position)}\n`;
    });
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    onShowToast('Resultados copiados para a área de transferência!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Seção 01: Central de Resultados da Prova Selecionada */}
      <section className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#EA580C] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#FAFAF9] flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-[#EA580C] text-[#FAFAF9] font-mono text-xs font-black">
                01
              </span>
              <Trophy className="w-4 h-4 text-[#EAB308]" aria-hidden="true" />
              <span>Resultados Oficiais — {race?.name}</span>
              {race && <RaceStatusBadge status={race.status} currentLap={race.currentLap} />}
            </h2>
            <p className="text-xs text-[#A8A29E]">
              {race?.highlights ?? 'Classificação completa e distribuição oficial de pontos.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyResults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] text-xs font-semibold border border-[#44403C] transition"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            )}
            <span>Copiar Resultados</span>
          </button>
        </div>

        {/* Pódio (Destaque 1º, 2º e 3º) */}
        {results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* 1º Lugar */}
            <div className="bg-[#1C1917] border-2 border-[#EAB308] rounded-xl p-4 text-center shadow-lg relative order-1 md:order-2">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#EAB308] text-[#0C0A09] font-black text-xs uppercase flex items-center gap-1 shadow">
                <Trophy className="w-3 h-3" aria-hidden="true" /> 1º Lugar
              </div>
              <div className="pt-2">
                <div className="text-xs text-[#EAB308] font-bold uppercase tracking-wider">
                  Vencedor (+10 pts)
                </div>
                <h3 className="text-lg font-black text-[#FAFAF9] mt-1">
                  {getDriver(p1?.driverId)?.name}
                </h3>
                <span className="text-xs text-[#A8A29E]">{getTeam(p1?.teamId)?.name}</span>
                <div className="mt-3 pt-3 border-t border-[#44403C] flex justify-around text-xs">
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Melhor Volta</span>
                    <strong className="text-[#16A34A] font-mono tabular-nums">
                      {p1?.bestLapFormatted}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Última Volta</span>
                    <strong className="text-[#FAFAF9] font-mono tabular-nums">
                      {p1?.lastLapFormatted}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 2º Lugar */}
            <div className="bg-[#1C1917] border border-[#A8A29E]/70 rounded-xl p-4 text-center shadow relative order-2 md:order-1">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#A8A29E] text-[#0C0A09] font-bold text-xs uppercase flex items-center gap-1 shadow">
                <Medal className="w-3 h-3" aria-hidden="true" /> 2º Lugar
              </div>
              <div className="pt-2">
                <div className="text-xs text-[#A8A29E] font-semibold uppercase tracking-wider">
                  +6 pontos
                </div>
                <h3 className="text-base font-bold text-[#FAFAF9] mt-1">
                  {getDriver(p2?.driverId)?.name}
                </h3>
                <span className="text-xs text-[#A8A29E]">{getTeam(p2?.teamId)?.name}</span>
                <div className="mt-3 pt-3 border-t border-[#292524] flex justify-around text-xs">
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Melhor Volta</span>
                    <strong className="text-[#16A34A] font-mono tabular-nums">
                      {p2?.bestLapFormatted}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Última Volta</span>
                    <strong className="text-[#FAFAF9] font-mono tabular-nums">
                      {p2?.lastLapFormatted}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 3º Lugar */}
            <div className="bg-[#1C1917] border border-[#EA580C]/70 rounded-xl p-4 text-center shadow relative order-3">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#EA580C] text-[#FAFAF9] font-bold text-xs uppercase flex items-center gap-1 shadow">
                <Award className="w-3 h-3" aria-hidden="true" /> 3º Lugar
              </div>
              <div className="pt-2">
                <div className="text-xs text-[#F97316] font-semibold uppercase tracking-wider">
                  +3 pontos
                </div>
                <h3 className="text-base font-bold text-[#FAFAF9] mt-1">
                  {getDriver(p3?.driverId)?.name}
                </h3>
                <span className="text-xs text-[#A8A29E]">{getTeam(p3?.teamId)?.name}</span>
                <div className="mt-3 pt-3 border-t border-[#292524] flex justify-around text-xs">
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Melhor Volta</span>
                    <strong className="text-[#16A34A] font-mono tabular-nums">
                      {p3?.bestLapFormatted}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#A8A29E] block text-[11px]">Última Volta</span>
                    <strong className="text-[#FAFAF9] font-mono tabular-nums">
                      {p3?.lastLapFormatted}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabela Completa de Resultados */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#292524] text-[#A8A29E] uppercase tracking-wider text-[11px] border-b border-[#44403C]">
                <tr>
                  <th className="py-2.5 px-3">Pos</th>
                  <th className="py-2.5 px-3">Piloto</th>
                  <th className="py-2.5 px-3">Equipe</th>
                  <th className="py-2.5 px-3">Voltas</th>
                  <th className="py-2.5 px-3">Melhor Volta</th>
                  <th className="py-2.5 px-3">Última Volta</th>
                  <th className="py-2.5 px-3">Bateria</th>
                  <th className="py-2.5 px-3 text-right">Pontos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292524] font-medium">
                {results.map((r) => {
                  const driver = getDriver(r.driverId);
                  const team = getTeam(r.teamId);
                  const pts = store.getOfficialPoints(r.position);

                  return (
                    <tr
                      key={r.driverId}
                      className={`hover:bg-[#292524]/60 transition ${
                        r.position <= 3 ? 'bg-[#292524]/30 font-semibold' : ''
                      }`}
                    >
                      <td className="py-2 px-3">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-black font-mono ${
                            r.position === 1
                              ? 'bg-[#EAB308] text-[#0C0A09]'
                              : r.position === 2
                              ? 'bg-[#A8A29E] text-[#0C0A09]'
                              : r.position === 3
                              ? 'bg-[#EA580C] text-[#FAFAF9]'
                              : 'text-[#A8A29E]'
                          }`}
                        >
                          {r.position}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[#FAFAF9]">
                        #{driver?.number} {driver?.name}
                      </td>
                      <td className="py-2 px-3 text-[#A8A29E]">{team?.name}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#A8A29E]">
                        {r.lapsCompleted}/20
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#16A34A]">
                        {r.bestLapFormatted}
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#FAFAF9]">
                        {r.lastLapFormatted}
                      </td>
                      <td className="py-2 px-3 font-mono text-[#A8A29E]">{r.activeBatteryId}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-black text-[#0284C7]">
                        {pts > 0 ? `+${pts}` : '0'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legenda do Regulamento Oficial */}
        <div className="p-3 bg-[#292524] border border-[#44403C] rounded-lg flex items-center justify-between text-xs text-[#A8A29E]">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-[#FAFAF9]">Regra de Pontuação Oficial:</strong> 1º = 10 pts, 2º = 6 pts, 3º = 3 pts, 4º = 2 pts, 5º = 1 pt, 6º ao 12º = 0 pt.
            </span>
          </div>
          <span className="text-[11px] text-[#78716C] hidden sm:inline">
            Reconhecimento em vez de memorização
          </span>
        </div>
      </section>

      {/* Seção 02: Classificação Geral do Campeonato (Acumulada por Prova) */}
      <section className="rounded-2xl bg-[#1C1917]/40 border border-[#292524] border-l-4 border-l-[#0284C7] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#FAFAF9] flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#0284C7] text-[#FAFAF9] font-mono text-xs font-black">
                02
              </span>
              <Trophy className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>Classificação Geral do Campeonato</span>
            </h2>
            <p className="text-xs text-[#A8A29E]">
              Evolução histórica acumulada, pontuação e critérios de desempate.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Tabs Pilotos vs Equipes */}
            <div className="inline-flex rounded-lg bg-[#292524] p-1 border border-[#44403C]">
              <button
                type="button"
                onClick={() => setStandingsTab('drivers')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  standingsTab === 'drivers'
                    ? 'bg-[#EA580C] text-[#FAFAF9]'
                    : 'text-[#A8A29E] hover:text-[#FAFAF9]'
                }`}
              >
                Pilotos (12)
              </button>
              <button
                type="button"
                onClick={() => setStandingsTab('teams')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  standingsTab === 'teams'
                    ? 'bg-[#EA580C] text-[#FAFAF9]'
                    : 'text-[#A8A29E] hover:text-[#FAFAF9]'
                }`}
              >
                Equipes (6)
              </button>
            </div>

            {/* Filtro Histórico de Prova */}
            <div className="flex items-center gap-1.5 bg-[#292524] px-2.5 py-1 rounded-lg border border-[#44403C] text-xs text-[#A8A29E]">
              <Filter className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Acumulado até:</span>
              <select
                value={historicalRaceFilter}
                onChange={(e) => setHistoricalRaceFilter(Number(e.target.value))}
                className="bg-[#1C1917] border border-[#44403C] rounded px-1.5 py-0.5 text-xs text-[#FAFAF9] focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    Prova {num}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tabela de Classificação */}
        <div className="bg-[#1C1917] border border-[#44403C] rounded-xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            {standingsTab === 'drivers' ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#292524] text-[#A8A29E] uppercase tracking-wider text-[11px] border-b border-[#44403C]">
                  <tr>
                    <th className="py-2.5 px-3">Pos</th>
                    <th className="py-2.5 px-3">Piloto</th>
                    <th className="py-2.5 px-3">Equipe</th>
                    <th className="py-2.5 px-3 text-center">P1</th>
                    <th className="py-2.5 px-3 text-center">P2</th>
                    <th className="py-2.5 px-3 text-center">P3</th>
                    <th className="py-2.5 px-3 text-center">Vitórias</th>
                    <th className="py-2.5 px-3 text-right">Gap Líder</th>
                    <th className="py-2.5 px-3 text-right">Gap Anterior</th>
                    <th className="py-2.5 px-3 text-right">Total Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292524]">
                  {driverStandings.map((ds) => (
                    <tr key={ds.driverId} className="hover:bg-[#292524]/60 transition">
                      <td className="py-2 px-3 font-mono font-bold text-[#FAFAF9]">{ds.position}º</td>
                      <td className="py-2 px-3 font-semibold text-[#FAFAF9]">
                        #{ds.carNumber} {ds.driverName}
                      </td>
                      <td className="py-2 px-3 text-[#A8A29E]">{ds.teamName}</td>
                      <td className="py-2 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ds.pointsByRace[1] ?? '—'}
                      </td>
                      <td className="py-2 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ds.pointsByRace[2] ?? '—'}
                      </td>
                      <td className="py-2 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ds.pointsByRace[3] ?? '—'}
                      </td>
                      <td className="py-2 px-3 text-center font-mono text-[#EAB308] font-bold">
                        {ds.wins}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[#A8A29E]">
                        {ds.gapToLeader > 0 ? `-${ds.gapToLeader} pts` : '—'}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[#A8A29E]">
                        {ds.gapToAhead > 0 ? `-${ds.gapToAhead} pts` : '—'}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-black text-[#F97316] text-sm">
                        {ds.totalPoints} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#292524] text-[#A8A29E] uppercase tracking-wider text-[11px] border-b border-[#44403C]">
                  <tr>
                    <th className="py-2.5 px-3">Pos</th>
                    <th className="py-2.5 px-3">Equipe</th>
                    <th className="py-2.5 px-3">Pilotos (Pontos Individuais)</th>
                    <th className="py-2.5 px-3 text-center">P1</th>
                    <th className="py-2.5 px-3 text-center">P2</th>
                    <th className="py-2.5 px-3 text-center">P3</th>
                    <th className="py-2.5 px-3 text-right">Gap Líder</th>
                    <th className="py-2.5 px-3 text-right">Gap Anterior</th>
                    <th className="py-2.5 px-3 text-right">Total Pontos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292524]">
                  {teamStandings.map((ts) => (
                    <tr key={ts.teamId} className="hover:bg-[#292524]/60 transition">
                      <td className="py-2.5 px-3 font-mono font-bold text-[#FAFAF9]">{ts.position}º</td>
                      <td className="py-2.5 px-3 font-semibold text-[#FAFAF9]">
                        {ts.teamName} ({ts.shortCode})
                      </td>
                      <td className="py-2.5 px-3 text-[#A8A29E]">
                        {ts.driverScores.map((ds) => `${ds.driverName}: ${ds.points}p`).join(' + ')}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ts.pointsByRace[1] ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ts.pointsByRace[2] ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums text-[#A8A29E]">
                        {ts.pointsByRace[3] ?? '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#A8A29E]">
                        {ts.gapToLeader > 0 ? `-${ts.gapToLeader} pts` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#A8A29E]">
                        {ts.gapToAhead > 0 ? `-${ts.gapToAhead} pts` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-black text-[#F97316] text-sm">
                        {ts.totalPoints} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
