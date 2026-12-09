import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  AlertCircle,
  Copy,
  Check,
  FileText,
  Clock,
  Filter,
} from 'lucide-react';
import { ChampionshipStore } from '../../domain/ChampionshipStore';
import { PostCategory } from '../../domain/types';

interface FeedViewProps {
  store: ChampionshipStore;
  onShowToast: (msg: string) => void;
}

export const FeedView: React.FC<FeedViewProps> = ({ store, onShowToast }) => {
  const state = store.getState();
  const raceNumber = state.selectedRaceNumber;
  const race = state.races[raceNumber];

  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [newPostTeamId, setNewPostTeamId] = useState<string>('nitro-rc');
  const [newPostCategory, setNewPostCategory] = useState<PostCategory>('acontecimentos');
  const [newPostContent, setNewPostContent] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPress, setCopiedPress] = useState<boolean>(false);

  const posts = state.teamPosts[raceNumber] || [];
  const events = state.raceEvents[raceNumber] || [];
  const quota = store.getTeamPostQuota(raceNumber, newPostTeamId);

  // Filter posts
  const filteredPosts = posts.filter((p) => {
    if (selectedTeamFilter !== 'all' && p.teamId !== selectedTeamFilter) return false;
    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    return true;
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const team = state.teams.find((t) => t.id === newPostTeamId);
    const result = store.addTeamPost({
      raceNumber,
      teamId: newPostTeamId,
      author: team?.teamPrincipal ?? 'Representante',
      role: 'Chefe / Técnico de Equipe',
      category: newPostCategory,
      lapNumber: race?.currentLap ?? 14,
      content: newPostContent,
    });

    if (!result.success) {
      setErrorMsg(result.error ?? 'Erro ao publicar.');
      return;
    }

    setNewPostContent('');
    onShowToast(`Publicação da equipe ${team?.name} realizada com sucesso!`);
  };

  const handleCopyPressRelease = () => {
    const p1 = (state.raceResults[raceNumber] || []).find((r) => r.position === 1);
    const winnerDriver = state.drivers.find((d) => d.id === p1?.driverId);
    const winnerTeam = state.teams.find((t) => t.id === p1?.teamId);

    const draft = state.pressReleaseDrafts[raceNumber] || {
      headline: `Boletim de Imprensa: Resumo Oficial da ${race?.name ?? `Prova ${raceNumber}`}`,
      body: p1
        ? `Vitória de ${winnerDriver?.name ?? 'Piloto'} (${winnerTeam?.name ?? 'Equipe'}) na etapa ${race?.name}. Volta mais rápida de ${race?.fastestLapFormatted ?? p1.bestLapFormatted}. Acompanhe as declarações oficiais no feed.`
        : `Confira os principais fatos e declarações oficiais após a etapa...`,
    };

    const text = `=== BOLETIM DE IMPRENSA — RC EM FOCO ===\n${draft.headline}\n\n${draft.body}\n\nEtapa: ${race?.name} (${race?.date})\nCanal: RC em Foco • Repórter Camila Rocha`;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedPress(true);
    onShowToast('Boletim de imprensa copiado para a área de transferência!');
    setTimeout(() => setCopiedPress(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Coluna 1 & 2: Feed da Corrida & Publicador */}
      <div className="lg:col-span-2 space-y-6">
        {/* Publicador com Controle de Cota */}
        <section className="bg-[#1C1917] border border-[#44403C] border-l-4 border-l-[#EA580C] rounded-xl p-5 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292524] pb-3">
            <h2 className="text-sm font-extrabold text-[#FAFAF9] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              <span>Publicador Oficial de Equipe — Prova {raceNumber}</span>
            </h2>

            {/* Contador de Cota */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                quota.remaining > 0
                  ? 'bg-[#292524] text-[#F97316] border-[#EA580C]/60'
                  : 'bg-[#DC2626]/20 text-[#DC2626] border-[#DC2626]'
              }`}
            >
              <span>Cota Regulamentar:</span>
              <strong className="font-mono text-sm">
                {quota.used} / {quota.max}
              </strong>
              <span>utilizadas</span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#DC2626]/15 border border-[#DC2626] text-[#FAFAF9] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handlePublish} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#A8A29E] mb-1">
                  Equipe Autora:
                </label>
                <select
                  value={newPostTeamId}
                  onChange={(e) => {
                    setNewPostTeamId(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#292524] border border-[#44403C] hover:border-[#F97316] rounded-lg px-3 py-1.5 text-xs text-[#FAFAF9] focus:outline-none transition"
                >
                  {state.teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A8A29E] mb-1">
                  Categoria:
                </label>
                <select
                  value={newPostCategory}
                  onChange={(e) => setNewPostCategory(e.target.value as PostCategory)}
                  className="w-full bg-[#292524] border border-[#44403C] hover:border-[#F97316] rounded-lg px-3 py-1.5 text-xs text-[#FAFAF9] focus:outline-none transition"
                >
                  <option value="pilotos">Pilotos</option>
                  <option value="acontecimentos">Acontecimentos</option>
                  <option value="resultados">Resultados</option>
                  <option value="bastidores">Bastidores</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A8A29E] mb-1">
                Conteúdo do Comunicado:
              </label>
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={
                  quota.canPost
                    ? 'Escreva a declaração oficial da equipe para o feed desta prova...'
                    : 'Limite regulamentar de 4 publicações atingido nesta prova.'
                }
                disabled={!quota.canPost}
                rows={3}
                className="w-full bg-[#292524] border border-[#44403C] focus:border-[#F97316] rounded-lg p-2.5 text-xs text-[#FAFAF9] placeholder-[#78716C] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
              <span className="text-[11px] text-[#A8A29E]">
                Regulamento: máx. 4 publicações por equipe por prova.
              </span>
              <button
                type="submit"
                disabled={!quota.canPost || !newPostContent.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#F97316] disabled:bg-[#292524] disabled:text-[#78716C] text-[#FAFAF9] text-xs font-bold transition shadow"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Publicar no Feed</span>
              </button>
            </div>
          </form>
        </section>

        {/* Filtros e Lista do Feed */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1C1917] p-3 rounded-xl border border-[#44403C]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FAFAF9]">
              <Filter className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Filtrar Feed da Prova {raceNumber}:</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={selectedTeamFilter}
                onChange={(e) => setSelectedTeamFilter(e.target.value)}
                className="bg-[#292524] border border-[#44403C] rounded-lg px-2.5 py-1 text-xs text-[#FAFAF9]"
              >
                <option value="all">Todas as Equipes</option>
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#292524] border border-[#44403C] rounded-lg px-2.5 py-1 text-xs text-[#FAFAF9]"
              >
                <option value="all">Todas as Categorias</option>
                <option value="pilotos">Pilotos</option>
                <option value="acontecimentos">Acontecimentos</option>
                <option value="resultados">Resultados</option>
                <option value="bastidores">Bastidores</option>
              </select>
            </div>
          </div>

          {/* Timeline de Publicações */}
          <div className="space-y-3">
            {filteredPosts.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#78716C] bg-[#1C1917] border border-[#44403C] rounded-xl">
                Nenhuma publicação encontrada para os filtros selecionados nesta prova.
              </div>
            ) : (
              filteredPosts.map((post) => {
                const team = state.teams.find((t) => t.id === post.teamId);

                return (
                  <div
                    key={post.id}
                    className="bg-[#1C1917] border border-[#44403C] rounded-xl p-4 shadow-md space-y-2 hover:border-[#F97316]/60 transition"
                  >
                    <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: team?.color ?? '#A8A29E' }}
                          aria-hidden="true"
                        />
                        <strong className="text-[#FAFAF9]">{team?.name}</strong>
                        <span className="text-[#A8A29E]">
                          • {post.author} ({post.role})
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#292524] text-[#F97316] border border-[#EA580C]/50 uppercase">
                        {post.category}
                      </span>
                    </div>

                    <p className="text-xs text-[#FAFAF9] leading-relaxed font-normal bg-[#0C0A09]/70 p-2.5 rounded-lg border border-[#292524]">
                      "{post.content}"
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-[#A8A29E] pt-1">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-[#78716C]" aria-hidden="true" />
                        {post.timestamp} (Volta {post.lapNumber})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const quote = `"${post.content}" — ${post.author} (${team?.name})`;
                          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                            navigator.clipboard.writeText(quote).catch(() => {});
                          }
                          onShowToast('Citação copiada para o boletim!');
                        }}
                        className="text-[#0284C7] hover:text-[#F97316] font-bold transition"
                      >
                        Citar no Boletim
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Coluna 3: Eventos da Prova & Estúdio de Boletim de Imprensa */}
      <div className="space-y-6">
        {/* Estúdio de Boletim de Imprensa */}
        <section className="bg-[#1C1917] border border-[#44403C] border-l-4 border-l-[#0284C7] rounded-xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-[#292524] pb-3 gap-2">
            <h2 className="text-sm font-extrabold text-[#FAFAF9] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              <span>Estúdio de Boletim — Camila Rocha</span>
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#0284C7]/15 text-[#0284C7] font-bold border border-[#0284C7]/50 shrink-0">
              RC em Foco
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-[#292524] rounded-lg border border-[#44403C] space-y-1.5">
              <span className="text-[#A8A29E] block text-[11px] uppercase font-bold">
                Matéria Gerada:
              </span>
              <h3 className="font-bold text-[#FAFAF9] text-sm">
                {state.pressReleaseDrafts[raceNumber]?.headline ??
                  `Giro Rápido: Fatos e Números da ${race?.name ?? 'Prova'}`}
              </h3>
              <p className="text-[#A8A29E] text-xs leading-relaxed">
                {state.pressReleaseDrafts[raceNumber]?.body ??
                  `Cobertura completa da etapa com destaques de tempos de volta, pódio oficial e as declarações mais marcantes das equipes.`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyPressRelease}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#0284C7] hover:bg-[#0284C7]/90 text-[#FAFAF9] font-bold text-xs transition shadow"
            >
              {copiedPress ? (
                <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Copiar Matéria Completa (&lt; 10 min)</span>
            </button>
          </div>
        </section>

        {/* Linha do Tempo de Eventos de Prova */}
        <section className="bg-[#1C1917] border border-[#44403C] border-l-4 border-l-[#78716C] rounded-xl p-5 shadow-md space-y-3">
          <h2 className="text-sm font-extrabold text-[#FAFAF9] flex items-center gap-2 border-b border-[#292524] pb-2">
            <Clock className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            <span>Eventos de Prova (Volta a Volta)</span>
          </h2>

          <div className="space-y-2 text-xs max-h-80 overflow-y-auto pr-1">
            {events.length === 0 ? (
              <p className="text-[#78716C] text-center py-4">
                Nenhum evento registrado nesta etapa.
              </p>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-lg bg-[#292524] border border-[#44403C] space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#F97316]">Volta {ev.lapNumber}</span>
                    <span className="text-[#78716C] font-mono">{ev.timestamp}</span>
                  </div>
                  <p className="text-[#FAFAF9]">{ev.description}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
