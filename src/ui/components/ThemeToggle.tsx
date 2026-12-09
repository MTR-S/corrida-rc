import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeType } from '../../domain/types';

interface ThemeToggleProps {
  theme: ThemeType;
  onToggleTheme: () => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggleTheme}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition bg-[#1C1917] text-[#FAFAF9] border-[#44403C] hover:border-[#F97316] hover:bg-[#292524]"
      aria-label={`Alternar tema atual: ${isDark ? 'Modo Escuro (Pit Lane)' : 'Modo Claro (Arquibancada)'}`}
      title={`Alternar Tema (Atalho: T) — Atualmente em ${isDark ? 'Modo Escuro (Pit Lane)' : 'Modo Claro (Arquibancada)'}`}
    >
      {isDark ? (
        <>
          <Moon className="w-3.5 h-3.5 text-[#F97316] shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline">Pit Lane</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-[#EAB308] shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline">Claro</span>
        </>
      )}
      <kbd className="hidden 2xl:inline-flex items-center justify-center px-1 py-0.2 text-[10px] font-mono rounded bg-[#292524] text-[#A8A29E] border border-[#44403C]">
        T
      </kbd>
    </button>
  );
};
