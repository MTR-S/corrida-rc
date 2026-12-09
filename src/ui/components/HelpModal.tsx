import React from 'react';
import { X, Trophy, Users, MessageSquare, Keyboard } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0A09]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#1C1917] border border-[#44403C] shadow-2xl p-6 text-[#FAFAF9]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A8A29E] hover:text-[#FAFAF9] hover:bg-[#292524] transition"
          aria-label="Fechar modal de ajuda"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <h2 id="help-modal-title" className="text-xl font-extrabold flex items-center gap-2 mb-4 text-[#FAFAF9]">
          <Trophy className="w-5 h-5 text-[#F97316]" aria-hidden="true" />
          Regulamento do Campeonato &amp; Atalhos de Teclado
        </h2>

        <div className="space-y-5 text-sm">
          {/* Tabela de Pontuação */}
          <section className="bg-[#292524] p-4 rounded-lg border border-[#44403C]">
            <h3 className="font-bold text-[#FAFAF9] flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              1. Tabela Oficial de Pontuação por Prova
            </h3>
            <p className="text-[#A8A29E] text-xs mb-3">
              Ao final de cada uma das 5 Provas (20 Voltas cada), os pontos são atribuídos aos 5 primeiros colocados:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-medium">
              <div className="p-2 rounded bg-[#EA580C]/20 text-[#FAFAF9] border border-[#EA580C]">
                <div className="font-bold">1º Lugar</div>
                <div className="text-base font-extrabold font-mono text-[#F97316]">10 pts</div>
              </div>
              <div className="p-2 rounded bg-[#1C1917] text-[#FAFAF9] border border-[#44403C]">
                <div className="font-bold">2º Lugar</div>
                <div className="text-base font-extrabold font-mono text-[#FAFAF9]">6 pts</div>
              </div>
              <div className="p-2 rounded bg-[#1C1917] text-[#FAFAF9] border border-[#44403C]">
                <div className="font-bold">3º Lugar</div>
                <div className="text-base font-extrabold font-mono text-[#EAB308]">3 pts</div>
              </div>
              <div className="p-2 rounded bg-[#1C1917] text-[#A8A29E] border border-[#44403C]">
                <div className="font-bold">4º Lugar</div>
                <div className="text-base font-extrabold font-mono text-[#FAFAF9]">2 pts</div>
              </div>
              <div className="p-2 rounded bg-[#1C1917] text-[#A8A29E] border border-[#44403C]">
                <div className="font-bold">5º Lugar</div>
                <div className="text-base font-extrabold font-mono text-[#FAFAF9]">1 pt</div>
              </div>
              <div className="p-2 rounded bg-[#0C0A09]/60 text-[#78716C] border border-[#44403C]">
                <div className="font-bold">6º ao 12º</div>
                <div className="text-base font-extrabold font-mono text-[#78716C]">0 pt</div>
              </div>
            </div>
          </section>

          {/* Regra de Pontuação por Equipe */}
          <section className="bg-[#292524] p-4 rounded-lg border border-[#44403C]">
            <h3 className="font-bold text-[#FAFAF9] flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              2. Regra de Pontuação das Equipes
            </h3>
            <p className="text-[#A8A29E] text-xs leading-relaxed">
              Cada uma das 6 Equipes possui exatamente 2 Pilotos. A pontuação de cada Equipe é calculada pela{' '}
              <strong className="text-[#FAFAF9]">soma exata dos pontos obtidos por seus dois Pilotos</strong> em cada Prova e na Classificação Geral acumulada.
            </p>
          </section>

          {/* Cota do Feed da Corrida */}
          <section className="bg-[#292524] p-4 rounded-lg border border-[#44403C]">
            <h3 className="font-bold text-[#FAFAF9] flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              3. Cota Regulamentar do Feed da Corrida
            </h3>
            <p className="text-[#A8A29E] text-xs leading-relaxed">
              Conforme o regulamento oficial (Seção 4.3 do edital), cada Equipe de corrida pode realizar{' '}
              <strong className="text-[#FAFAF9]">até 4 publicações no feed de cada Prova</strong>. A interface bloqueia preventivamente qualquer tentativa de 5ª publicação pela mesma equipe na mesma prova.
            </p>
          </section>

          {/* Atalhos de Teclado */}
          <section className="bg-[#292524] p-4 rounded-lg border border-[#44403C]">
            <h3 className="font-bold text-[#FAFAF9] flex items-center gap-2 mb-3">
              <Keyboard className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
              4. Atalhos Globais de Teclado
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Selecionar Prova 1 a 5</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">1 - 5</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Abrir / Fechar Ajuda</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">?</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Desfazer Última Ação (Undo)</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">U / Ctrl+Z</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Alternar Tema (Pit Lane / Claro)</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">T</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Alternar Persona (Beto / Camila)</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">P</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Pausar / Retomar Simulação (Prova 4)</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">Espaço</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1C1917] border border-[#44403C]">
                <span className="text-[#A8A29E]">Fechar Janela / Modal</span>
                <kbd className="px-2 py-0.5 rounded bg-[#292524] font-mono font-bold text-[#F97316] border border-[#44403C]">Esc</kbd>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#F97316] font-bold text-[#FAFAF9] transition text-sm"
          >
            Entendido, fechar
          </button>
        </div>
      </div>
    </div>
  );
};
