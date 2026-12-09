import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Keyboard, ChevronDown, ChevronUp } from 'lucide-react';
import { ChampionshipStore } from '../domain/ChampionshipStore';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { DashboardView } from './views/DashboardView';
import { BatteriesView } from './views/BatteriesView';
import { ResultsView } from './views/ResultsView';
import { FeedView } from './views/FeedView';
import { AppView, PersonaType } from '../domain/types';

interface AppProps {
  store?: ChampionshipStore;
}

export const App: React.FC<AppProps> = ({ store: propStore }) => {
  // Use provided store or create singleton instance
  const store = useMemo(() => propStore || new ChampionshipStore(), [propStore]);
  const [state, setState] = useState(() => store.getState());
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [showShortcutsBar, setShowShortcutsBar] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Subscribe to store updates
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState({ ...store.getState() });
    });
    return unsubscribe;
  }, [store]);

  // Apply theme to DOM
  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [state.theme]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleUndo = useCallback(() => {
    if (store.canUndo()) {
      const success = store.undo();
      if (success) {
        showToast('Última alteração desfeita com sucesso.');
      }
    }
  }, [store, showToast]);

  const handleConfirmReset = useCallback(() => {
    store.resetToDeterministicSeed();
    showToast('Estado determinístico da avaliação restaurado com 100% de sucesso.');
  }, [store, showToast]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      //Don't intercept if focus is inside an input, textarea, select, or button (for Spacebar)
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        return;
      }

      // Spacebar: Toggle live simulation pause/resume
      if (e.code === 'Space' || e.key === ' ') {
        if (target.tagName === 'BUTTON' || target.tagName === 'A') {
          return;
        }
        e.preventDefault();
        store.toggleSimulation();
        const isPaused = store.getState().isSimulationPaused;
        showToast(
          isPaused
            ? 'Simulação da Prova 4 pausada via atalho [Espaço].'
            : 'Simulação da Prova 4 retomada via atalho [Espaço].'
        );
        return;
      }

      // Keys 1 to 5: Select Race 1 to 5
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        const raceNum = parseInt(e.key, 10);
        store.selectRace(raceNum);
        showToast(`Prova ${raceNum} selecionada via atalho [${raceNum}].`);
        return;
      }

      // Key '?': Toggle Help Modal
      if (e.key === '?') {
        e.preventDefault();
        setIsHelpOpen((prev) => !prev);
        return;
      }

      // Key 'u' or Ctrl+Z / Cmd+Z: Undo
      if (
        (e.key.toLowerCase() === 'u' && !e.ctrlKey && !e.metaKey) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleUndo();
        return;
      }

      // Key 't': Toggle theme
      if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        store.toggleTheme();
        const nextTheme = store.getState().theme;
        showToast(`Tema alterado para ${nextTheme === 'dark' ? 'Modo Escuro (Pit Lane)' : 'Modo Claro (Arquibancada)'}.`);
        return;
      }

      // Key 'p': Toggle persona
      if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const current = store.getState().selectedPersona;
        const next: PersonaType = current === 'tech_lead' ? 'reporter' : 'tech_lead';
        store.selectPersona(next);
        showToast(`Modo alterado para ${next === 'tech_lead' ? 'Técnico de Equipe (Beto)' : 'Repórter (Camila)'}.`);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store, showToast, handleUndo]);

  const renderActiveView = () => {
    switch (state.currentView) {
      case 'dashboard':
        return <DashboardView store={store} onShowToast={showToast} />;
      case 'batteries':
        return <BatteriesView store={store} onShowToast={showToast} />;
      case 'results':
        return <ResultsView store={store} onShowToast={showToast} />;
      case 'feed':
        return <FeedView store={store} onShowToast={showToast} />;
      default:
        return <DashboardView store={store} onShowToast={showToast} />;
    }
  };

  const isDark = state.theme === 'dark';

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-[#0C0A09] text-[#FAFAF9]' : 'bg-[#FAFAF9] text-[#1C1917]'
      }`}
    >
      <Header
        races={state.races}
        selectedRaceNumber={state.selectedRaceNumber}
        selectedPersona={state.selectedPersona}
        currentView={state.currentView}
        theme={state.theme}
        canUndo={store.canUndo()}
        undoCount={store.getUndoCount()}
        lastUndoLabel={store.getLastUndoLabel()}
        onSelectRace={(num) => store.selectRace(num)}
        onSelectPersona={(persona) => store.selectPersona(persona)}
        onSelectView={(view: AppView) => store.setCurrentView(view)}
        onToggleTheme={() => store.toggleTheme()}
        onUndo={handleUndo}
        onRequestReset={() => setIsResetConfirmOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderActiveView()}
      </main>

      {/* Progressive Disclosure: Rodapé ultra-enxuto com botão "Atalhos" sob demanda */}
      <footer
        data-testid="keyboard-shortcuts-footer"
        className="border-t border-[#44403C]/60 bg-[#1C1917]/90 mt-4"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A8A29E]">
          <button
            type="button"
            data-testid="toggle-shortcuts-bar-btn"
            onClick={() => setShowShortcutsBar((prev) => !prev)}
            aria-expanded={showShortcutsBar}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#292524] hover:border-[#F97316] text-[#FAFAF9] border border-[#44403C] text-[11px] font-semibold transition"
          >
            <Keyboard className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
            <span>Atalhos de Teclado</span>
            {showShortcutsBar ? (
              <ChevronUp className="w-3 h-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            )}
          </button>

          {showShortcutsBar && (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  1–5
                </kbd>
                <span>Provas</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  Espaço
                </kbd>
                <span>Pausar/Retomar</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  U
                </kbd>
                <span>Desfazer</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  T
                </kbd>
                <span>Tema</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  P
                </kbd>
                <span>Persona</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#292524] border border-[#44403C] text-[#FAFAF9] font-mono text-[10px]">
                  ?
                </kbd>
                <span>Regulamento</span>
              </span>
            </div>
          )}

          <span className="text-[10px] text-[#78716C]">IFCE IHC 2026.2</span>
        </div>
      </footer>

      {/* Toast Efêmero de Feedback Imediato + Correção Inline (M11: Gestão de Erros) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#1C1917] border border-[#EA580C] text-[#FAFAF9] text-xs font-semibold shadow-2xl"
        >
          <span className="w-2 h-2 rounded-full bg-[#EA580C] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          {store.canUndo() && (
            <button
              type="button"
              data-testid="toast-undo-btn"
              onClick={handleUndo}
              className="px-2 py-0.5 rounded bg-[#292524] hover:bg-[#0284C7] text-[#FAFAF9] border border-[#0284C7] text-[11px] font-bold transition"
            >
              Desfazer (U)
            </button>
          )}
        </div>
      )}

      {/* Help & Regulation Modal */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Confirm Reset Modal */}
      <ConfirmResetModal
        isOpen={isResetConfirmOpen}
        onConfirm={handleConfirmReset}
        onClose={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
export default App;
