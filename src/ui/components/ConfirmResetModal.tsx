import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface ConfirmResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  isOpen,
  onConfirm,
  onClose,
}) => {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0A09]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-reset-title"
    >
      <div className="relative w-full max-w-md rounded-xl bg-[#1C1917] border border-[#EAB308]/70 shadow-2xl p-6 text-[#FAFAF9]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A8A29E] hover:text-[#FAFAF9] hover:bg-[#292524] transition"
          aria-label="Cancelar e fechar"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-full bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/50">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2 id="confirm-reset-title" className="text-lg font-extrabold text-[#FAFAF9]">
              Restaurar Dados da Avaliação?
            </h2>
            <p className="text-xs text-[#EAB308] font-semibold">
              Prevenção de Erros de Usabilidade
            </p>
          </div>
        </div>

        <p className="text-sm text-[#A8A29E] leading-relaxed mb-5">
          Esta ação irá redefinir <strong className="text-[#FAFAF9]">100% do estado do Campeonato</strong> para o cenário determinístico inicial das{' '}
          <strong className="text-[#FAFAF9]">6 Missões de Usabilidade</strong>:
        </p>

        <ul className="text-xs text-[#A8A29E] space-y-1.5 mb-6 list-disc list-inside bg-[#292524] p-3.5 rounded-lg border border-[#44403C]">
          <li>Provas 1 a 3 Concluídas (com ultrapassagem na última volta da Prova 3);</li>
          <li>Prova 4 Ao Vivo na Volta 14 de 20 (cenário do Técnico Beto);</li>
          <li>6 Equipes e 12 Pilotos no estado padrão;</li>
          <li>Cotas de publicações do feed restauradas para os valores iniciais.</li>
        </ul>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] font-semibold text-sm transition border border-[#44403C]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#F97316] text-[#FAFAF9] font-bold text-sm transition shadow-lg"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Sim, Restaurar Dados
          </button>
        </div>
      </div>
    </div>
  );
};
