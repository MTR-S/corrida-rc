import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from './App';
import { ChampionshipStore } from '../domain/ChampionshipStore';
import { InMemoryAdapter } from '../domain/storage';

describe('Shell de Navegação da SPA, Temas e Controles Globais (App)', () => {
  let storage: InMemoryAdapter;
  let store: ChampionshipStore;

  beforeEach(() => {
    storage = new InMemoryAdapter();
    store = new ChampionshipStore(storage);
  });

  it('deve inicializar e renderizar o shell com as 5 Provas e status semânticos', () => {
    render(<App store={store} />);

    expect(screen.getByText(/CAMPEONATO RC/i)).toBeInTheDocument();

    // Seletor de provas com dupla codificação semântica
    expect(screen.getByRole('button', { name: /Selecionar Prova 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Selecionar Prova 2/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Selecionar Prova 3/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Selecionar Prova 4/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Selecionar Prova 5/i })).toBeInTheDocument();

    // Status textual presente nos seletores
    expect(screen.getAllByText(/Concluída/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Ao Vivo \(14\/20\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Agendada/i)).toBeInTheDocument();
  });

  it('deve alternar a Prova selecionada ao clicar no seletor global', () => {
    render(<App store={store} />);

    // Inicialmente Prova 4 está selecionada
    expect(store.getState().selectedRaceNumber).toBe(4);

    // Clicar na Prova 2
    const btnRace2 = screen.getByRole('button', { name: /Selecionar Prova 2/i });
    fireEvent.click(btnRace2);

    expect(store.getState().selectedRaceNumber).toBe(2);
  });

  it('deve responder aos atalhos de teclado 1 a 5 para seleção de Prova', () => {
    render(<App store={store} />);

    // Pressionar tecla '3'
    fireEvent.keyDown(window, { key: '3' });
    expect(store.getState().selectedRaceNumber).toBe(3);

    // Pressionar tecla '1'
    fireEvent.keyDown(window, { key: '1' });
    expect(store.getState().selectedRaceNumber).toBe(1);
  });

  it('deve alternar o foco de trabalho entre Técnico (Beto) e Repórter (Camila)', () => {
    render(<App store={store} />);

    // Inicialmente Técnico de Equipe
    expect(store.getState().selectedPersona).toBe('tech_lead');

    // Clicar no botão Repórter
    const btnReporter = screen.getByRole('button', { name: /Repórter \(Camila\)/i });
    fireEvent.click(btnReporter);

    expect(store.getState().selectedPersona).toBe('reporter');
    // Contextualmente muda a visualização para resultados
    expect(store.getState().currentView).toBe('results');
  });

  it('deve alternar entre Modo Escuro (Pit Lane) e Modo Claro (Arquibancada)', () => {
    render(<App store={store} />);

    expect(store.getState().theme).toBe('dark');

    // Alternar via botão de tema
    const themeBtn = screen.getByRole('button', { name: /Alternar tema/i });
    fireEvent.click(themeBtn);

    expect(store.getState().theme).toBe('light');

    // Alternar via atalho de teclado 't'
    fireEvent.keyDown(window, { key: 't' });
    expect(store.getState().theme).toBe('dark');
  });

  it('deve abrir o modal de ajuda (?) exibindo a tabela 10-6-3-2-1-0, regra de equipe e atalhos', () => {
    render(<App store={store} />);

    // Modal fechado inicialmente
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Pressionar atalho '?'
    fireEvent.keyDown(window, { key: '?' });

    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(within(modal).getByText(/Tabela Oficial de Pontuação por Prova/i)).toBeInTheDocument();
    expect(within(modal).getByText(/10 pts/i)).toBeInTheDocument();
    expect(within(modal).getByText(/6 pts/i)).toBeInTheDocument();
    expect(within(modal).getByText(/3 pts/i)).toBeInTheDocument();
    expect(within(modal).getByText(/2 pts/i)).toBeInTheDocument();
    expect(within(modal).getByText(/1 pt/i)).toBeInTheDocument();
    expect(within(modal).getByText(/soma exata dos pontos obtidos por seus dois Pilotos/i)).toBeInTheDocument();
    expect(within(modal).getByText(/até 4 publicações no feed de cada Prova/i)).toBeInTheDocument();

    // Fechar ao pressionar Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('deve solicitar confirmação explícita ao acionar "Restaurar Dados da Avaliação" e restaurar o estado', () => {
    render(<App store={store} />);

    // Mudar a Prova selecionada para 1
    fireEvent.keyDown(window, { key: '1' });
    expect(store.getState().selectedRaceNumber).toBe(1);

    // Clicar no botão "Restaurar Avaliação"
    const resetBtn = screen.getByRole('button', { name: /Restaurar dados determinísticos/i });
    fireEvent.click(resetBtn);

    // Modal de confirmação preventiva visível
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText(/Restaurar Dados da Avaliação\?/i)).toBeInTheDocument();

    // Confirmar restauração
    const confirmBtn = screen.getByRole('button', { name: /Sim, Restaurar Dados/i });
    fireEvent.click(confirmBtn);

    // Estado determinístico original restaurado (Prova 4 volta a ser a selecionada por padrão)
    expect(store.getState().selectedRaceNumber).toBe(4);
    expect(store.getState().selectedPersona).toBe('tech_lead');
  });

  it('deve reverter a última alteração com Desfazer (Undo)', () => {
    render(<App store={store} />);

    // Prova 4 inicial
    expect(store.getState().selectedRaceNumber).toBe(4);

    // Mudar para Prova 2
    fireEvent.click(screen.getByRole('button', { name: /Selecionar Prova 2/i }));
    expect(store.getState().selectedRaceNumber).toBe(2);

    // Pressionar tecla 'u' para Desfazer
    fireEvent.keyDown(window, { key: 'u' });
    expect(store.getState().selectedRaceNumber).toBe(4);
  });

  it('Etapa 1 (M03, M05, M09, M18, M24): deve renderizar cabeçalho compacto em 2 linhas com abas oficiais, affordance de persona, tema, contador de desfazer, restaurar e ajuda explícita', () => {
    render(<App store={store} />);

    // Arquitetura compacta em 2 linhas (sem 3ª barra separada)
    const row1 = screen.getByTestId('header-row-1');
    const row2 = screen.getByTestId('header-row-2');
    expect(row1).toBeInTheDocument();
    expect(row2).toBeInTheDocument();

    // M18: Abas globais integradas na Linha 1 com nomenclatura oficial
    expect(within(row1).getByRole('button', { name: /Dashboard Estratégico/i })).toBeInTheDocument();
    expect(within(row1).getByRole('button', { name: /Baterias & Pilotos/i })).toBeInTheDocument();
    expect(within(row1).getByRole('button', { name: /Resultados & Classificação/i })).toBeInTheDocument();
    expect(within(row1).getByRole('button', { name: /Feed da Corrida & Imprensa/i })).toBeInTheDocument();

    // M03: Segmented control explícito de Persona na Linha 1
    const techBtn = within(row1).getByRole('button', { name: /Técnico \(Beto\)/i });
    const reporterBtn = within(row1).getByRole('button', { name: /Repórter \(Camila\)/i });
    expect(techBtn).toHaveAttribute('aria-pressed', 'true');
    expect(reporterBtn).toHaveAttribute('aria-pressed', 'false');

    // M05: Alternador de tema presente na Linha 1
    expect(within(row1).getByRole('button', { name: /Alternar tema/i })).toBeInTheDocument();

    // M09: Botão Desfazer desabilitado inicialmente (sem contador) e Restaurar visível
    const undoBtn = within(row1).getByRole('button', { name: /Desfazer última alteração/i });
    expect(undoBtn).toBeDisabled();
    expect(screen.queryByTestId('undo-count-badge')).not.toBeInTheDocument();
    expect(within(row1).getByRole('button', { name: /Restaurar dados determinísticos/i })).toBeInTheDocument();

    // M24: Botão Ajuda & Regras rotulado explicitamente na Linha 1
    const helpBtn = within(row1).getByRole('button', { name: /Abrir regulamento do campeonato/i });
    expect(helpBtn).toHaveTextContent(/Ajuda & Regras/i);

    // Após uma mutação, Desfazer habilita e mostra contador (1)
    fireEvent.click(within(row2).getByRole('button', { name: /Selecionar Prova 2/i }));
    expect(store.getUndoCount()).toBe(1);
    expect(undoBtn).not.toBeDisabled();
    expect(screen.getByTestId('undo-count-badge')).toHaveTextContent('1');

    // Após clicar em Desfazer, volta para desabilitado e sem contador
    fireEvent.click(undoBtn);
    expect(store.getUndoCount()).toBe(0);
    expect(undoBtn).toBeDisabled();
    expect(screen.queryByTestId('undo-count-badge')).not.toBeInTheDocument();
  });

  it('Etapa 6 (M12, M17, M21, M22): deve exibir descrição da última ação reversível no Desfazer, micro-barra de atalhos no rodapé e tags kbd sem redundância visual', () => {
    render(<App store={store} />);

    // M17 (H3): Inicialmente sem última ação reversível
    expect(store.getLastUndoLabel()).toBeNull();

    // Abre o menu de bateria de Lucas e executa uma ação tática (Poupar Bateria)
    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');
    fireEvent.click(within(lucasCard).getByTestId('toggle-battery-menu-btn'));
    const saveBtn = within(lucasCard).getByRole('button', { name: /Estratégia Poupar Bateria para Lucas Silveira/i });
    fireEvent.click(saveBtn);

    // M17: Store e botão Desfazer descrevem exatamente a ação que será revertida
    expect(store.getLastUndoLabel()).toMatch(/Lucas Silveira.*Poupar Bateria/i);
    const undoBtn = screen.getByRole('button', { name: /Desfazer última alteração/i });
    expect(undoBtn.getAttribute('title')).toMatch(/Lucas Silveira.*Poupar Bateria/i);

    // M21 (H7) + M22 (H8) + Divulgação Progressiva: Atalhos colapsados por padrão e expandem ao clicar no botão
    const shortcutsFooter = screen.getByTestId('keyboard-shortcuts-footer');
    expect(shortcutsFooter).toBeInTheDocument();
    expect(shortcutsFooter).not.toHaveTextContent(/Espaço/i);
    fireEvent.click(screen.getByTestId('toggle-shortcuts-bar-btn'));
    expect(shortcutsFooter).toHaveTextContent(/1–5/);
    expect(shortcutsFooter).toHaveTextContent(/Espaço/i);
    expect(shortcutsFooter).toHaveTextContent(/Desfazer/i);
    expect(shortcutsFooter).toHaveTextContent(/Tema/i);
    expect(shortcutsFooter).toHaveTextContent(/Persona/i);
    expect(shortcutsFooter).toHaveTextContent(/Regulamento/i);

    // Desfazer limpa novamente o último rótulo
    fireEvent.click(undoBtn);
    expect(store.getLastUndoLabel()).toBeNull();
  });

  it('deve aplicar a paleta oficial Asphalt & Racing Ember (sem classes legadas slate/purple) nas telas de Baterias, Resultados e Feed', () => {
    const { container } = render(<App store={store} />);
    const legacyColorRegex = /\b(?:bg|text|border|ring|from|to|divide)-(?:slate|purple|emerald|amber|rose|sky)-\d+/;

    // 1. Baterias & Pilotos
    fireEvent.click(screen.getByRole('button', { name: /Baterias & Pilotos/i }));
    expect(screen.getByText(/Monitor de Autonomia da Bateria/i)).toBeInTheDocument();
    const mainBatteries = container.querySelector('main')!;
    expect(mainBatteries.innerHTML).not.toMatch(legacyColorRegex);
    expect(mainBatteries.innerHTML).toContain('#1C1917');

    // 2. Resultados & Classificação
    fireEvent.click(screen.getByRole('button', { name: /Resultados & Classificação/i }));
    expect(screen.getByText(/Resultados Oficiais/i)).toBeInTheDocument();
    const mainResults = container.querySelector('main')!;
    expect(mainResults.innerHTML).not.toMatch(legacyColorRegex);
    expect(mainResults.innerHTML).toContain('#1C1917');

    // 3. Feed da Corrida & Imprensa
    fireEvent.click(screen.getByRole('button', { name: /Feed da Corrida & Imprensa/i }));
    expect(screen.getByText(/Publicador Oficial de Equipe/i)).toBeInTheDocument();
    const mainFeed = container.querySelector('main')!;
    expect(mainFeed.innerHTML).not.toMatch(legacyColorRegex);
    expect(mainFeed.innerHTML).toContain('#1C1917');
  });
});
