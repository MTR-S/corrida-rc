import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../App';
import { ChampionshipStore } from '../../domain/ChampionshipStore';
import { InMemoryAdapter } from '../../domain/storage';

describe('DashboardView — Painel Estratégico, Comparativo Lado a Lado e Simulação da Prova 4 (Issue #3)', () => {
  let storage: InMemoryAdapter;
  let store: ChampionshipStore;

  beforeEach(() => {
    storage = new InMemoryAdapter();
    store = new ChampionshipStore(storage);
  });

  it('deve exibir lado a lado os dois Pilotos da Equipe selecionada com posição atual, última volta, média das últimas 3 voltas, melhor volta e delta entre a dupla', () => {
    render(<App store={store} />);

    // Equipe padrão: Nitro RC (Lucas Silveira #7 e Pedro Santos #12)
    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');
    const pedroCard = screen.getByTestId('driver-telemetry-card-drv-pedro-santos');

    expect(lucasCard).toBeInTheDocument();
    expect(pedroCard).toBeInTheDocument();

    // Lucas Silveira: P3 na Prova 4
    expect(within(lucasCard).getByText('Lucas Silveira')).toBeInTheDocument();
    expect(within(lucasCard).getByText('P3')).toBeInTheDocument();
    expect(within(lucasCard).getAllByText('23.320s').length).toBeGreaterThanOrEqual(1); // Última volta (V14)
    expect(within(lucasCard).getByText('22.803s')).toBeInTheDocument(); // Média últimas 3v (12, 13, 14)
    expect(within(lucasCard).getByText('21.110s')).toBeInTheDocument(); // Melhor volta
    expect(within(lucasCard).getByText(/Δ Dupla:/i)).toBeInTheDocument();

    // Pedro Santos: P6 na Prova 4
    expect(within(pedroCard).getByText('Pedro Santos')).toBeInTheDocument();
    expect(within(pedroCard).getByText('P6')).toBeInTheDocument();
    expect(within(pedroCard).getByText(/Δ Dupla:/i)).toBeInTheDocument();
  });

  it('deve reproduzir na Prova 4 o cenário do Técnico Beto (Lucas Silveira em P3 com queda de ritmo nas últimas 3 voltas e alerta de autonomia)', () => {
    render(<App store={store} />);

    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');
    expect(within(lucasCard).getByText('P3')).toBeInTheDocument();
    expect(within(lucasCard).getByText(/Queda nas 3v/i)).toBeInTheDocument();
    expect(within(lucasCard).getByText(/Atenção: Poupar/i)).toBeInTheDocument();

    // Menu de bateria inicia recolhido e abre ao clique do botão
    expect(within(lucasCard).queryByTestId('battery-menu-drawer')).not.toBeInTheDocument();
    fireEvent.click(within(lucasCard).getByTestId('toggle-battery-menu-btn'));
    expect(within(lucasCard).getByText(/Limite de autonomia/i)).toBeInTheDocument();

    // Na tabela comparativa de voltas deve destacar "Queda de Ritmo"
    const lapTable = screen.getByRole('table', { name: /Tabela Comparativa de Voltas da Dupla/i });
    expect(within(lapTable).getAllByText(/Queda de Ritmo/i).length).toBeGreaterThanOrEqual(2);
  });

  it('deve permitir identificar rapidamente qual dos dois Pilotos da Equipe registrou o melhor tempo de Volta em qualquer Prova (1 a 4) e inspecionar qualquer das 6 Equipes', () => {
    render(<App store={store} />);

    // Prova 4 inicial
    const duoSummaryP4 = screen.getByTestId('duo-fastest-lap-summary');
    expect(duoSummaryP4).toHaveTextContent(/Lucas Silveira/i);

    // Alternar para Prova 2 via seletor global
    fireEvent.click(screen.getByRole('button', { name: /Selecionar Prova 2/i }));
    const duoSummaryP2 = screen.getByTestId('duo-fastest-lap-summary');
    expect(duoSummaryP2).toHaveTextContent(/Pedro Santos/i);

    // Alternar para Prova 1
    fireEvent.click(screen.getByRole('button', { name: /Selecionar Prova 1/i }));
    const duoSummaryP1 = screen.getByTestId('duo-fastest-lap-summary');
    expect(duoSummaryP1).toHaveTextContent(/Lucas Silveira/i);

    // Inspecionar outra equipe (Apex Racing)
    const teamSelect = screen.getByLabelText(/Selecionar Equipe no Painel Estratégico/i);
    fireEvent.change(teamSelect, { target: { value: 'apex-racing' } });
    expect(store.getState().selectedTeamId).toBe('apex-racing');
    expect(screen.getByTestId('driver-telemetry-card-drv-gabriel-ramos')).toBeInTheDocument();
    expect(screen.getByTestId('driver-telemetry-card-drv-felipe-duarte')).toBeInTheDocument();
  });

  it('deve exibir os pontos atuais de cada Piloto, a soma total da Equipe na Classificação Geral e os pontos projetados na Prova conforme a regra 10-6-3-2-1-0', () => {
    render(<App store={store} />);

    // Na Prova 4 (acumulado das Provas 1 a 3):
    // Lucas Silveira: P1 (10) + P4 (2) + P3 (3) = 15 pts
    // Pedro Santos: P4 (2) + P3 (3) + P6 (0) = 5 pts
    // Soma da Nitro RC = 20 pts
    expect(screen.getByText('20 pts')).toBeInTheDocument();
    expect(screen.getByText(/Lucas Silveira: 15 pts \+ Pedro Santos: 5 pts/i)).toBeInTheDocument();

    // Pontos projetados na Prova 4: Lucas P3 (3 pts) + Pedro P6 (0 pts) = +3 pts
    expect(screen.getByText(/\+3 pts/i)).toBeInTheDocument();
    expect(screen.getByText(/Lucas Silveira: P3 \(3 pts\) • Pedro Santos: P6 \(0 pts\)/i)).toBeInTheDocument();
  });

  it('deve atualizar instantaneamente a projeção de Autonomia da Bateria até a Volta 20 ao alterar a Estratégia de Ritmo e permitir Desfazer', () => {
    render(<App store={store} />);

    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');

    // Abrir menu de bateria e estratégia sob demanda
    fireEvent.click(within(lucasCard).getByTestId('toggle-battery-menu-btn'));

    // Inicialmente em modo Normal: ~6v de autonomia (alerta Atenção)
    expect(within(lucasCard).getByText(/Limite de autonomia/i)).toBeInTheDocument();

    // Selecionar "Poupar Bateria" para Lucas Silveira
    const saveBtn = within(lucasCard).getByRole('button', { name: /Estratégia Poupar Bateria para Lucas Silveira/i });
    fireEvent.click(saveBtn);

    // Agora deve projetar ~8 voltas e indicar que completa as 6 voltas restantes com segurança
    expect(within(lucasCard).getByText(/Completa as 6 voltas restantes com segurança \(~8 voltas de autonomia\)/i)).toBeInTheDocument();
    expect(within(lucasCard).getByText(/Ideal \(~8 v\.\)/i)).toBeInTheDocument();

    // Selecionar "Ataque" para Lucas Silveira
    const attackBtn = within(lucasCard).getByRole('button', { name: /Estratégia Ataque para Lucas Silveira/i });
    fireEvent.click(attackBtn);

    // Agora projeta ~4 voltas (insuficiente para 6 voltas restantes)
    expect(within(lucasCard).getByText(/Bateria insuficiente \(~4v estimadas p\/ 6v restantes\)/i)).toBeInTheDocument();

    // Desfazer volta para Poupar Bateria
    fireEvent.keyDown(window, { key: 'u' });
    expect(within(lucasCard).getByText(/Completa as 6 voltas restantes com segurança/i)).toBeInTheDocument();
  });

  it('deve permitir pausar/retomar (botão e atalho Espaço) e avançar uma Volta na simulação da Prova 4', () => {
    render(<App store={store} />);

    expect(store.getState().isSimulationPaused).toBe(false);

    // Pressionar barra de espaço pausa a simulação
    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(store.getState().isSimulationPaused).toBe(true);
    expect(screen.getByRole('button', { name: /Retomar simulação/i })).toBeInTheDocument();

    // Clicar no botão retoma a simulação
    fireEvent.click(screen.getByRole('button', { name: /Retomar simulação/i }));
    expect(store.getState().isSimulationPaused).toBe(false);

    // Avançar uma volta (Volta 14 -> Volta 15)
    const advanceBtn = screen.getByRole('button', { name: /Avançar uma Volta na simulação/i });
    fireEvent.click(advanceBtn);

    expect(store.getState().races[4].currentLap).toBe(15);
    expect(screen.getByText(/Simulação Prova 4 \(Volta 15\/20\):/i)).toBeInTheDocument();
  });

  it('Etapa 2 (M06, M13, M15, M20): deve exibir voltas restantes, barra de progresso da corrida, pill explícito de status do motor, gap real do líder e régua visual 10-6-3-2-1-0', () => {
    render(<App store={store} />);

    // M06: Voltas restantes explícitas na Prova 4 (14/20 -> Faltam 6 voltas)
    expect(screen.getAllByText(/Faltam 6v/i).length).toBeGreaterThanOrEqual(1);

    // M15: Barra de progresso da prova (14 de 20 = 70%)
    const progressBar = screen.getByRole('progressbar', { name: /Progresso da Prova 4/i });
    expect(progressBar).toHaveAttribute('aria-valuenow', '14');
    expect(progressBar).toHaveAttribute('aria-valuemax', '20');

    // M15: Pill explícito de status do motor (Rodando -> Pausado)
    const statusPill = screen.getByTestId('simulation-status-pill');
    expect(statusPill).toHaveTextContent(/Rodando/i);

    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(statusPill).toHaveTextContent(/Pausado/i);

    // M20 + Divulgação Progressiva: Régua oculta por padrão e expande ao clicar em "Regra"
    expect(screen.queryByTestId('scoring-rule-ruler')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-scoring-rule-btn'));
    const ruler = screen.getByTestId('scoring-rule-ruler');
    expect(ruler).toHaveTextContent(/1º:10/);
    expect(ruler).toHaveTextContent(/2º:6/);
    expect(ruler).toHaveTextContent(/3º:3/);
    expect(ruler).toHaveTextContent(/4º:2/);
    expect(ruler).toHaveTextContent(/5º:1/);
    expect(ruler).toHaveTextContent(/6º\+:0/);
    expect(within(ruler).getByTestId('rule-chip-3')).toHaveAttribute('data-active', 'true');
    expect(within(ruler).getByTestId('rule-chip-6')).toHaveAttribute('data-active', 'true');

    // Avançar 1 volta atualiza progresso (15/20) e voltas restantes (Faltam 5v)
    fireEvent.click(screen.getByRole('button', { name: /Avançar uma Volta na simulação/i }));
    expect(progressBar).toHaveAttribute('aria-valuenow', '15');
    expect(screen.getAllByText(/Faltam 5v/i).length).toBeGreaterThanOrEqual(1);

    // M13: Badge de posição e gap real (sem sigla obscura "+10p no Top 3")
    const gapBadge = screen.getByTestId('team-standing-gap-badge');
    expect(gapBadge).toBeInTheDocument();
    expect(gapBadge.textContent).toMatch(/(Líder|Gap p\/ Líder)/i);
  });

  it('Etapa 3 (M01, M02, M13, M14): deve renderizar sub-grid de 4 células da bateria, sparkline de ritmo, badges de piloto sem conflito semântico e barra LiPo 2S com corte ESC e meta V20', () => {
    render(<App store={store} />);

    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');
    const pedroCard = screen.getByTestId('driver-telemetry-card-drv-pedro-santos');

    // Menu de bateria inicia recolhido por padrão para reduzir carga visual
    expect(within(lucasCard).queryByTestId('battery-metrics-grid')).not.toBeInTheDocument();
    fireEvent.click(within(lucasCard).getByTestId('toggle-battery-menu-btn'));

    // M01: Sub-grid estruturado de 4 células na telemetria de bateria (sem colisão)
    const lucasBatteryGrid = within(lucasCard).getByTestId('battery-metrics-grid');
    expect(lucasBatteryGrid).toHaveTextContent(/BAT-01/i);
    expect(lucasBatteryGrid).toHaveTextContent(/14 voltas/i);
    expect(lucasBatteryGrid).toHaveTextContent(/6\.78 V/i);
    expect(lucasBatteryGrid).toHaveTextContent(/%\/volta/i);

    // Card limpo sem sparkline redundante
    expect(within(lucasCard).queryByTestId('lap-trend-sparkline')).not.toBeInTheDocument();
    expect(within(pedroCard).queryByTestId('lap-trend-sparkline')).not.toBeInTheDocument();

    // M13: Badges de número dos pilotos sem conflito semântico com vermelho crítico (#DC2626)
    const lucasNumBadge = within(lucasCard).getByTestId('driver-number-badge');
    const pedroNumBadge = within(pedroCard).getByTestId('driver-number-badge');
    expect(lucasNumBadge.className).not.toContain('bg-red-600');
    expect(pedroNumBadge.className).not.toContain('bg-red-800');
    expect(lucasNumBadge).toHaveTextContent('#7');
    expect(pedroNumBadge).toHaveTextContent('#12');

    // M14: Barra física LiPo 2S com zona de corte ESC (20% / 6.6V) e marcador da Meta V20
    expect(within(lucasCard).getByTestId('battery-lipo-bar')).toBeInTheDocument();
    expect(within(lucasCard).getByTestId('lipo-cutoff-marker')).toBeInTheDocument();
    expect(within(lucasCard).getByTestId('lipo-target-v20-marker')).toBeInTheDocument();
    expect(within(lucasCard).getByText(/Corte ESC: 20% \(6\.6 V\)/i)).toBeInTheDocument();
    expect(within(lucasCard).getByText(/Meta V20:/i)).toBeInTheDocument();
  });

  it('Etapa 4 (M04, M07, M11, M19, M23): deve exibir diagnóstico em 3 passos, feedforward nos botões, aviso preventivo no Ataque, Pit Stop direto com Undo inline no toast e Modo Análise Histórica', () => {
    render(<App store={store} />);

    const lucasCard = screen.getByTestId('driver-telemetry-card-drv-lucas-silveira');

    // Abrir menu de bateria e estratégia
    fireEvent.click(within(lucasCard).getByTestId('toggle-battery-menu-btn'));

    // M23 (H9) + Divulgação Progressiva: Diagnóstico detalhado em 3 passos oculto por padrão e expande sob demanda
    expect(within(lucasCard).queryByTestId('battery-diagnostic-3steps')).not.toBeInTheDocument();
    fireEvent.click(within(lucasCard).getByTestId('toggle-diagnostic-btn'));
    const diag = within(lucasCard).getByTestId('battery-diagnostic-3steps');
    expect(diag).toHaveTextContent(/Sintoma:/i);
    expect(diag).toHaveTextContent(/Causa:/i);
    expect(diag).toHaveTextContent(/Recuperação:/i);

    // M07 (Condução / Presteza): Feedforward preditivo e distinção clara ATUAL vs RECOMENDADO
    const attackBtn = within(lucasCard).getByRole('button', { name: /Estratégia Ataque para Lucas Silveira/i });
    const normalBtn = within(lucasCard).getByRole('button', { name: /Estratégia Normal para Lucas Silveira/i });
    const saveBtn = within(lucasCard).getByRole('button', { name: /Estratégia Poupar Bateria para Lucas Silveira/i });

    expect(attackBtn).toHaveTextContent(/0\.35s\/v/i);
    expect(normalBtn).toHaveTextContent(/ATUAL/i);
    expect(saveBtn).toHaveTextContent(/0\.40s\/v/i);
    expect(saveBtn).toHaveTextContent(/RECOMENDADO/i);

    // M11 (Gestão de Erros): Aviso preventivo no botão Ataque sob bateria no limite
    expect(within(attackBtn).getByTestId('attack-risk-warning')).toBeInTheDocument();

    // M04 (Usabilidade): Pit Stop direto no card crítico -> instala BAT-02 (100% / 7.40 V)
    const pitBtn = within(lucasCard).getByTestId('pit-stop-action-btn');
    fireEvent.click(pitBtn);
    expect(within(lucasCard).getByTestId('battery-metrics-grid')).toHaveTextContent(/BAT-02/i);
    expect(within(lucasCard).getByText(/Carga Atual: 100%/i)).toBeInTheDocument();

    // M11: Toast efêmero oferece botão Desfazer inline em 1 clique -> reverte para BAT-01
    const toastUndoBtn = screen.getByTestId('toast-undo-btn');
    fireEvent.click(toastUndoBtn);
    expect(within(lucasCard).getByTestId('battery-metrics-grid')).toHaveTextContent(/BAT-01/i);

    // M19 (H5 Prevenção de Erros): Modo Análise Histórica em Prova Concluída (P2)
    fireEvent.click(screen.getByRole('button', { name: /Selecionar Prova 2/i }));
    expect(screen.getByTestId('readonly-race-banner')).toHaveTextContent(/Modo Análise Histórica/i);

    // M19: Prova Agendada (P5) exibe empty-state preventivo com retorno rápido para Prova 4
    fireEvent.click(screen.getByRole('button', { name: /Selecionar Prova 5/i }));
    const schedBanner = screen.getByTestId('scheduled-race-banner');
    expect(schedBanner).toBeInTheDocument();
    fireEvent.click(within(schedBanner).getByRole('button', { name: /Voltar à Prova 4/i }));
    expect(store.getState().selectedRaceNumber).toBe(4);
  });

  it('Etapa 5 (M08, M10, M16, M20): deve ordenar tabela decrescente (V14 no topo), oferecer filtros rápidos, alternar densidade, exibir bateria por volta e legenda de sinal do Delta', () => {
    render(<App store={store} />);

    const lapTable = screen.getByRole('table', { name: /Tabela Comparativa de Voltas da Dupla/i });

    // M20 (H6) + Divulgação Progressiva: Legenda da tabela oculta por padrão e expande ao clicar em "Legenda"
    expect(screen.queryByTestId('delta-header-legend')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-table-legend-btn'));
    const deltaLegend = screen.getByTestId('delta-header-legend');
    expect(deltaLegend).toHaveTextContent(/\(−\) Lucas \+rápido/i);

    // M08: Padrão exibe Últimas 5v em ordem decrescente (V14 AO VIVO na 1ª linha!)
    const bodyRowsInitial = within(lapTable).getAllByRole('row').slice(1);
    expect(bodyRowsInitial.length).toBe(5);
    expect(bodyRowsInitial[0]).toHaveTextContent(/V14/);
    expect(bodyRowsInitial[0]).toHaveTextContent(/AO VIVO/i);

    // M16 (H2): Tag de bateria usada na volta presente na linha
    expect(bodyRowsInitial[0]).toHaveTextContent(/BAT-01/);

    // M08: Filtro "Todas (14v)" exibe todas as 14 voltas
    const filterBar = screen.getByTestId('lap-filter-bar');
    fireEvent.click(within(filterBar).getByRole('button', { name: /Todas/i }));
    const bodyRowsAll = within(lapTable).getAllByRole('row').slice(1);
    expect(bodyRowsAll.length).toBe(14);
    expect(bodyRowsAll[0]).toHaveTextContent(/V14/);

    // M08: Inverter ordenação coloca V1 na 1ª linha
    const sortBtn = screen.getByTestId('lap-sort-toggle');
    fireEvent.click(sortBtn);
    const bodyRowsAsc = within(lapTable).getAllByRole('row').slice(1);
    expect(bodyRowsAsc[0]).toHaveTextContent(/V1/);

    // M08: Filtro "Só Alertas" reduz para voltas com eventos (Melhor Volta / Queda / Pit Stop)
    fireEvent.click(within(filterBar).getByRole('button', { name: /Só Alertas/i }));
    const bodyRowsAlerts = within(lapTable).getAllByRole('row').slice(1);
    expect(bodyRowsAlerts.length).toBeGreaterThanOrEqual(2);
    expect(bodyRowsAlerts.length).toBeLessThan(14);

    // M10 (Adaptabilidade): Alternador de densidade Compacto -> Detalhado exibe variação vs volta anterior
    fireEvent.click(within(filterBar).getByRole('button', { name: /Últimas 5v/i }));
    fireEvent.click(sortBtn); // volta p/ decrescente (V14 no topo)
    const densityToggle = screen.getByTestId('lap-density-toggle');
    fireEvent.click(within(densityToggle).getByRole('button', { name: /Detalhado/i }));
    const detailedRows = within(lapTable).getAllByRole('row').slice(1);
    expect(detailedRows[0]).toHaveTextContent(/vs V13/i);
  });

  it('deve separar visualmente de cara as 3 sessões do dashboard (01 Panorama Global, 02 Pilotos da Equipe e 03 Volta a Volta) com navegação rápida', () => {
    render(<App store={store} />);

    // Barra visual de mapa das 3 sessões logo no topo
    const sectionNav = screen.getByTestId('dashboard-section-nav');
    expect(within(sectionNav).getByRole('button', { name: /01.*Panorama Global/i })).toBeInTheDocument();
    expect(within(sectionNav).getByRole('button', { name: /02.*Pilotos/i })).toBeInTheDocument();
    expect(within(sectionNav).getByRole('button', { name: /03.*Volta a Volta/i })).toBeInTheDocument();

    // Sessão 1: Informações globais (seletor de equipe, pontos e controle da prova)
    const globalSection = screen.getByTestId('dashboard-section-global');
    expect(within(globalSection).getByText('01')).toBeInTheDocument();
    expect(within(globalSection).getByText(/Panorama Global/i)).toBeInTheDocument();
    expect(within(globalSection).getByLabelText(/Selecionar Equipe no Painel Estratégico/i)).toBeInTheDocument();

    // Sessão 2: Infos dos pilotos (cards lado a lado da dupla)
    const driversSection = screen.getByTestId('dashboard-section-drivers');
    expect(within(driversSection).getByText('02')).toBeInTheDocument();
    expect(within(driversSection).getByText(/Pilotos da Equipe/i)).toBeInTheDocument();
    expect(within(driversSection).getByTestId('driver-telemetry-card-drv-lucas-silveira')).toBeInTheDocument();
    expect(within(driversSection).getByTestId('driver-telemetry-card-drv-pedro-santos')).toBeInTheDocument();

    // Sessão 3: Tabela volta a volta
    const lapsSection = screen.getByTestId('dashboard-section-laps');
    expect(within(lapsSection).getByText('03')).toBeInTheDocument();
    expect(within(lapsSection).getByText(/Volta a Volta/i)).toBeInTheDocument();
    expect(within(lapsSection).getByRole('table', { name: /Tabela Comparativa de Voltas da Dupla/i })).toBeInTheDocument();
  });
});
