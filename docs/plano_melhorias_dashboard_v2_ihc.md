# Plano Completo de Melhorias de UI/UX e IHC — Dashboard Estratégico (V2 → V3)

**Projeto:** Plataforma Digital Web para Campeonato de Corrida de Carros por Controle Remoto (RC)  
**Disciplina:** Interação Humano-Computador (IHC) — Engenharia de Computação — IFCE Fortaleza (2026.2)  
**Tela Alvo:** `Dashboard Estratégico — V2 (Otimizado IHC)` (Figma Node `31:2` • Código React: `Header.tsx`, `DashboardView.tsx`, `DriverTelemetryCard.tsx`, `SemanticBadge.tsx`, `App.tsx`, `index.css`)  
**Persona Principal:** Roberto "Beto" Almeida (Técnico Estrategista — Equipe Nitro RC, operando no *Pit Lane* com leitura alvo `< 5 segundos`)  
**Paleta Oficial Adotada:** **Opção 2 — Asphalt & Racing Ember** (13 tokens oficiais definidos no Node `15:2`)  
**Documento de Referência:** `docs/trabalho_final_ihc_2026_2.pdf` (Seções 4 e 5) e `docs/documento_de_concepcao.md`

---

## 1. Propósito deste Documento

Este documento consolida uma auditoria rigorosa de UI/UX e Interação Humano-Computador (IHC) sobre a tela **`Dashboard Estratégico — V2 (Otimizado IHC)`** frente a **todos os 24 pontos teóricos e práticos exigidos na descrição oficial do trabalho** (`docs/trabalho_final_ihc_2026_2.pdf`):

- **6 Conceitos Fundamentais de IHC** (Seção 5.1 do Edital)
- **8 Critérios Ergonômicos de Bastien e Scapin** e seus subcritérios (Seção 5.2 do Edital)
- **10 Heurísticas de Usabilidade de Nielsen** (Seção 5.3 do Edital)

Ele foi estruturado para cumprir **dois objetivos simultâneos**:
1. **Roteiro Executável Etapa por Etapa (para o Agente):** Cada melhoria possui ID (`M01` a `M24`), status, escopo exato (Figma + arquivos React) e critério de verificação, agrupados em **6 Etapas incrementais** para implementação controlada.
2. **Roteiro de Evidências "Antes × Depois" para a Apresentação Final:** Cada item traz o diagnóstico concreto do **Antes** (falhas reais detectadas na inspeção da V2), a especificação do **Depois** e a justificativa acadêmica pronta para demonstrar à banca avaliadora.

---

## 2. Contrato Estrito de Paleta de Cores (Asphalt & Racing Ember)

Todas as melhorias abaixo devem respeitar **exclusivamente** os 13 tokens hexadecimais definidos na paleta oficial (utilizando variações de opacidade via RGBA/Tailwind `/15`, `/20`, `/30` sobre os tokens base quando necessário para fundos translúcidos de badges e alertas, sem introduzir hexadecimais avulsos):

| Categoria | Token Semântico | Hex Oficial | Uso Estrito na Interface |
| :--- | :--- | :---: | :--- |
| **Superfícies** | `bg-asphalt-950` | `#0C0A09` | Fundo geral da SPA (canvas/viewport) |
| **Superfícies** | `surface-stone-900` | `#1C1917` | Cards principais, header e containers |
| **Superfícies** | `surface-raised-800` | `#292524` | Subcards, inputs, dropdowns, barra de progresso (trilho) |
| **Superfícies** | `border-stone-700` | `#44403C` | Bordas divisórias sutis (1px) e separadores |
| **Identidade / Ações** | `brand-orange-600` | `#EA580C` | Cor primária de corrida, aba ativa, badge Ao Vivo, CTA principal |
| **Identidade / Ações** | `brand-ember-500` | `#F97316` | Estados Hover, anel de foco acessível (`:focus-visible`), destaques |
| **Identidade / Ações** | `accent-cobalt-600` | `#0284C7` | Controles técnicos do motor (`Avançar +1v`), links neutros |
| **Telemetria (Semântica)** | `status-optimal-600` | `#16A34A` | Condição segura/ideal, ritmo estável, ganho de tempo |
| **Telemetria (Semântica)** | `status-warning-500` | `#EAB308` | Atenção preventiva, bateria no limite, queda leve/moderada |
| **Telemetria (Semântica)** | `status-danger-600` | `#DC2626` | Estado crítico/perigo, queda crítica de ritmo, corte iminente |
| **Tipografia** | `text-stone-50` | `#FAFAF9` | Títulos, cronômetros, números principais (Contraste 17.5:1 — AAA) |
| **Tipografia** | `text-stone-400` | `#A8A29E` | Rótulos, unidades, legendas de tabela (Contraste 7.2:1 — AAA) |
| **Tipografia** | `text-stone-500` | `#78716C` | Metadados secundários, atalhos `<kbd>`, elementos inativos (AA) |

---

## 3. Matriz Mestra de Rastreabilidade (Edital × Melhorias × Etapas)

| ID | Eixo do Edital | Conceito / Critério / Heurística | Melhoria Específica no Dashboard V2 | Etapa | Status |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **M01** | 5.1 Fundamental | **Interface do Usuário (UI)** | Eliminar sobreposições de texto no painel de bateria e tabela (grid 8px + Auto Layout `HUG`) | Etapa 3 | `[x]` |
| **M02** | 5.1 Fundamental | **Experiência do Usuário (UX)** | Micro-gráfico *sparkline* de tendência de ritmo (últimas 5 voltas) nos cards dos pilotos | Etapa 3 | `[x]` |
| **M03** | 5.1 Fundamental | **Affordance** | Restaurar affordance explícita de dropdown no Seletor de Equipes (6 equipes) e toggle segmentado de Persona | Etapa 1 | `[x]` |
| **M04** | 5.1 Fundamental | **Usabilidade** | Ação direta de `Simular Pit Stop (Trocar Bateria)` no alerta crítico de Lucas (redução de cliques e tempo) | Etapa 4 | `[x]` |
| **M05** | 5.1 Fundamental | **Design Centrado no Usuário (DCU)** | Reintegrar alternador de tema `Pit Lane (Escuro) ↔ Arquibancada (Claro)` no cabeçalho | Etapa 1 | `[x]` |
| **M06** | 5.1 Fundamental | **Personas e Cenários de Uso** | Contexto fiel da Prova 4 no topo: `GP Pit Lane Fortaleza • Volta 14/20 (Faltam 6 voltas)` | Etapa 2 | `[x]` |
| **M07** | 5.2 Bastien & Scapin | **Condução** *(Presteza, Agrupamento, Feedback, Legibilidade)* | *Feedforward* preditivo nos botões de estratégia (`-0.3s/v`, `+0.4s/v`, autonomia) + folga nos botões de simulação | Etapa 4 | `[x]` |
| **M08** | 5.2 Bastien & Scapin | **Carga de Trabalho** *(Brevidade e Densidade)* | Ordenar tabela volta a volta em ordem decrescente (`V14 AO VIVO` no topo) + filtros rápidos (`Últimas 5v \| Todas \| Alertas`) | Etapa 5 | `[x]` |
| **M09** | 5.2 Bastien & Scapin | **Controle Explícito** | Reintegrar `Restaurar Avaliação` no cabeçalho e dar estado ativo/desabilitado + contador ao `Desfazer` | Etapa 1 | `[x]` |
| **M10** | 5.2 Bastien & Scapin | **Adaptabilidade** *(Flexibilidade e Experiência)* | Alternador de densidade na tabela (`Resumo \| Completo`) + camada progressiva de atalhos de teclado | Etapa 5 | `[x]` |
| **M11** | 5.2 Bastien & Scapin | **Gestão de Erros** *(Prevenção, Mensagens, Correção)* | Aviso preventivo no botão `Ataque` sob risco de pane seca + Toast efêmero com botão `Desfazer` inline | Etapa 4 | `[x]` |
| **M12** | 5.2 Bastien & Scapin | **Homogeneidade e Coerência** | Substituir 100% dos emojis nativos por ícones vetoriais padronizados (16px) e eliminar cores fora dos 13 tokens oficiais | Etapa 6 | `[x]` |
| **M13** | 5.2 Bastien & Scapin | **Significado dos Códigos e Denominações** | Corrigir conflito semântico de `#7` (vermelho) e `#12` (azul), corrigir `~10V` → `~10 voltas` e substituir `+10p no Top 3` por `Gap p/ Líder` | Etapa 2 / 3 | `[x]` |
| **M14** | 5.2 Bastien & Scapin | **Compatibilidade** | Barra de bateria com marcadores físicos reais LiPo 2S: zona de corte ESC (`< 20% / 6.6V`) e linha de meta da Volta 20 | Etapa 3 | `[x]` |
| **M15** | 5.3 Nielsen (H1) | **Visibilidade do Estado do Sistema** | Pill explícito de status do motor (`● Simulando` / `❚❚ Pausado`) + barra de progresso temporal da corrida (`70%`) | Etapa 2 | `[x]` |
| **M16** | 5.3 Nielsen (H2) | **Correspondência com o Mundo Real** | Padronizar unidades físicas (`V`, `%/volta`, `s`, `voltas`) e exibir coluna/badge da bateria usada (`BAT-01` / `PIT`) por volta | Etapa 5 | `[x]` |
| **M17** | 5.3 Nielsen (H3) | **Controle e Liberdade do Usuário** | Tooltip descritivo da última ação reversível no `Desfazer` + saída de emergência consistente em 1 clique | Etapa 6 | `[x]` |
| **M18** | 5.3 Nielsen (H4) | **Consistência e Padrões** | Alinhar nomes exatos das abas globais (`Resultados & Classificação`, `Feed da Corrida & Imprensa`) e padronizar `:focus-visible` em `#F97316` | Etapa 1 | `[x]` |
| **M19** | 5.3 Nielsen (H5) | **Prevenção de Erros** | Estado explícito de "Modo Análise Histórica" para provas concluídas/agendadas (travando simulação e estratégia com motivo claro) | Etapa 4 | `[x]` |
| **M20** | 5.3 Nielsen (H6) | **Reconhecimento em vez de Memorização** | Legenda explícita `1º:10 • 2º:6 • 3º:3 • 4º:2 • 5º:1 • 6º+:0` no card de projeção + legenda de sinal no cabeçalho da coluna Delta | Etapa 2 | `[x]` |
| **M21** | 5.3 Nielsen (H7) | **Flexibilidade e Eficiência de Uso** | Tags `<kbd>` discretas (`1–5`, `Espaço`, `U`, `T`, `P`, `?`) nos controles + micro-barra de atalhos no rodapé | Etapa 6 | `[x]` |
| **M22** | 5.3 Nielsen (H8) | **Design Estético e Minimalista** | Eliminar repetição quádrupla da recomendação de Lucas (remover banner redundante do rodapé e enxugar rodapé da tabela) | Etapa 6 | `[x]` |
| **M23** | 5.3 Nielsen (H9) | **Reconhecer, Diagnosticar e Recuperar-se de Erros** | Reestruturar o alerta crítico de bateria no formato escaneável `Sintoma → Causa Física → Ações Recuperativas` | Etapa 4 | `[x]` |
| **M24** | 5.3 Nielsen (H10) | **Ajuda e Documentação** | Renomear `❓ Info` para `[?] Ajuda & Regras` + adicionar ícones de ajuda contextual `(i)` nos indicadores técnicos (Queda ≥ 0.35s, LiPo 2S, Pontuação) | Etapa 1 | `[x]` |

---

## 4. Análise Detalhada das 24 Melhorias (Antes × Depois + Conceito de IHC)

### Parte A — Conceitos Fundamentais de IHC (Seção 5.1 do Edital)

---

#### `M01` — Interface do Usuário (UI): Eliminação de Colisões Visuais e Reestruturação em Grid 8px
* **Conceito Relacionado:** **Interface do Usuário (UI)** *(Seção 5.1)* + *Condução: Legibilidade (Bastien & Scapin)*.
* **Antes (V2 — Node `31:2`):**
  - No painel de bateria dos dois pilotos, o texto corrido `| Tensão: 6.78V • Consumo: 4.2%/v (14 voltas feitas)` colide e fica **cortado por baixo** do badge de status (`⚠️ ATENÇÃO: POUPAR` / `✓ IDEAL`).
  - Na tabela comparativa, o badge `Queda Moderada (+0.93s)` (V13) vaza a borda direita de sua caixa (`150px`), e o texto `+1.180s (Perda Acentuada)` (V14) encosta no limite direito do container.
* **Depois (Especificação V3):**
  - Separar o painel de bateria em **2 faixas independentes**:
    - *Faixa 1 (Header):* Título `Telemetria da Bateria` à esquerda + Badge de status com largura automática (`HUG`) à direita, sem colisão possível.
    - *Faixa 2 (Sub-grid de 4 colunas iguais):* `Bateria Ativa: BAT-01` | `Voltas na Bateria: 14 voltas` | `Tensão: 6.78 V` | `Consumo: 4.2 %/volta`.
  - Na tabela, aplicar containers com `Auto Layout` (`HUG` horizontal) nos badges de status e ajustar a largura das colunas para respiro mínimo de `16px` à direita do Delta.
* **Impacto para Apresentação (Antes × Depois):** Demonstra melhoria imediata de limpeza visual e acessibilidade de leitura na **Missão 2** (Beto encontra "14 voltas", "6.78V" e "BAT-01" em células dedicadas sem sobreposição).
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`, `Card_Pedro_Santos`, `Secao_Historico_Voltas`) • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M02` — Experiência do Usuário (UX): Sparkline de Tendência de Ritmo nos Cards dos Pilotos
* **Conceito Relacionado:** **Experiência do Usuário (UX)** *(Seção 5.1)* + *H6: Reconhecimento em vez de Memorização*.
* **Antes (V2 — Node `31:2`):**
  - Para sentir a gravidade da queda de desempenho de Lucas frente à regularidade de Pedro, Beto precisa comparar mentalmente 4 valores decimais no card e depois descer o olhar até a tabela de voltas.
* **Depois (Especificação V3):**
  - Adicionar um **mini-gráfico *sparkline* vetorial de 5 pontos (V10→V14)** diretamente dentro ou abaixo do bloco de métricas de volta em cada card:
    - *Lucas (#7):* curva subindo (tempos piorando de `21.85s` para `23.32s`) com gradiente sutil `#EAB308` → `#DC2626` e rótulo `+1.47s em 3 voltas`.
    - *Pedro (#12):* linha horizontal constante (`~22.11s`) em `#16A34A` com rótulo `Variação ±0.03s`.
* **Impacto para Apresentação (Antes × Depois):** Reduz o tempo de percepção da tendência de degradação de ~4 segundos de leitura numérica para **menos de 1 segundo** por reconhecimento visual imediato.
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`, `Card_Pedro_Santos`) • `src/ui/components/DriverTelemetryCard.tsx` (novo subcomponente leve SVG `<LapTrendSparkline />`).

---

#### `M03` — Affordance: Controles Explícitos para Seletor de Equipes (6 Equipes) e Seletor de Persona
* **Conceito Relacionado:** **Affordance** *(Seção 5.1)* + *Condução: Presteza (Bastien & Scapin)*.
* **Antes (V2 — Node `31:2`):**
  - O card `EQUIPE SELECIONADA: Nitro RC` perdeu o seletor dropdown `<select>` presente no código original — visualmente parece um texto fixo não clicável.
  - O botão `👤 Técnico (Beto)` no topo parece apenas um crachá informativo, sem indicar que o usuário pode alternar para `Repórter (Camila)`.
* **Depois (Especificação V3):**
  - No card de Equipe Selecionada, transformar o nome `Nitro RC` em um **dropdown interativo explícito** com fundo `#292524`, borda `#44403C` (hover `#F97316`), ícone chevron (`▾`) e indicação `Trocar equipe (6)`.
  - No cabeçalho, substituir o chip estático por um **Segmented Switch de Persona**: `[ Técnico (Beto) | Repórter (Camila) ]` com estado ativo em `#EA580C` e inativo clicável em `#A8A29E`.
* **Impacto para Apresentação (Antes × Depois):** Qualquer avaliador da Dupla App percebe imediatamente (sem instrução prévia) que pode inspecionar todas as 6 equipes do regulamento e alternar entre as 2 personas.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`, `Secao_Resumo_Equipe`) • `src/ui/components/Header.tsx` • `src/ui/components/PersonaSelector.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M04` — Usabilidade: Ação Direta de Pit Stop (Troca de Bateria) no Alerta Crítico do Dashboard
* **Conceito Relacionado:** **Usabilidade (Eficácia, Eficiência e Satisfação)** *(Seção 5.1)* + *Carga de Trabalho: Brevidade*.
* **Antes (V2 — Node `31:2`):**
  - O cenário de uso de Beto (Seção 2.2 do Documento de Concepção) define duas decisões possíveis na Volta 14: *(A) Trocar Bateria no box* ou *(B) Poupar Bateria*. Na V2, só existe o botão `Poupar Bateria` no Dashboard; para acionar o Pit Stop, Beto precisa sair da tela e ir para `Baterias & Pilotos`.
* **Depois (Especificação V3):**
  - Adicionar um botão secundário acionável **`Chamar p/ Box (Trocar Bateria)`** ao lado/abaixo do alerta de autonomia quando o status for `Atenção` ou `Crítico`, exibindo preview claro do custo (`+25s no box • instala BAT-02 100% / 7.4V`) e acionando diretamente `store.swapBattery()` com feedback imediato e suporte a `Desfazer`.
* **Impacto para Apresentação (Antes × Depois):** Elimina uma troca de tela desnecessária sob pressão de corrida, unificando 100% do ciclo diagnóstico → decisão → ação tática em um único ponto focal.
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`) • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M05` — Design Centrado no Usuário (DCU): Reintegração do Alternador de Tema (Pit Lane ↔ Arquibancada)
* **Conceito Relacionado:** **Design Centrado no Usuário (DCU)** *(Seção 5.1)* + *Adaptabilidade (Bastien & Scapin)*.
* **Antes (V2 — Node `31:2`):**
  - O botão de alternância entre **Modo Escuro (Pit Lane)** e **Modo Claro (Arquibancada)** foi removido do cabeçalho da V2 para economizar espaço, deixando de atender ao contexto físico variável (tenda escura vs. sol direto na pista aberta).
* **Depois (Especificação V3):**
  - Reintegrar no canto direito da Linha 1 do cabeçalho um botão compacto de alternância de tema com ícone vetorial Lua/Sol + texto `Pit Lane` + `<kbd>T</kbd>`, mantendo o cabeçalho enxuto (em 2 linhas) sem sacrificar o requisito ergonômico de ambiente.
* **Impacto para Apresentação (Antes × Depois):** Comprova que a compactação do layout não removeu recursos essenciais ao contexto ambiental real das personas.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`) • `src/ui/components/Header.tsx` • `src/ui/components/ThemeToggle.tsx`.

---

#### `M06` — Personas e Cenários de Uso: Contextualização Completa da Prova 4 e Voltas Restantes
* **Conceito Relacionado:** **Personas e Cenários de Uso** *(Seção 5.1)* + *Compatibilidade (Bastien & Scapin)*.
* **Antes (V2 — Node `31:2`):**
  - A pílula ativa mostra apenas `Prova 4 • AO VIVO (V14)`, omitindo o nome do circuito (`GP Pit Lane Fortaleza`), o total regulamentar (`20 voltas`) e quantas voltas faltam (`6 voltas restantes`), forçando Beto a fazer a subtração mental `20 - 14`.
* **Depois (Especificação V3):**
  - Enriquecer a Linha 2 do cabeçalho com o rótulo completo da etapa ativa: **`Prova 4 • AO VIVO — V14/20 (Faltam 6v)`** e subtítulo/tooltip com o nome do circuito (`GP Pit Lane Fortaleza`), conectando imediatamente a contagem regressiva de voltas com a autonomia da bateria de Lucas (`~6v`).
* **Impacto para Apresentação (Antes × Depois):** Alinha diretamente o número "Faltam 6v" no topo ao alerta "~6v de autonomia" no card de Lucas, viabilizando a leitura tática em menos de 5 segundos.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha2_Provas`) • `src/ui/components/Header.tsx` • `src/ui/components/RaceSelector.tsx`.

---

### Parte B — Os 8 Critérios Ergonômicos de Bastien e Scapin (Seção 5.2 do Edital)

---

#### `M07` — Condução *(Presteza, Agrupamento, Feedback Imediato e Legibilidade)*: Feedforward nos Botões de Estratégia e Respiro nos Controles
* **Conceito Relacionado:** **Critério 1 — Condução** *(Presteza e Legibilidade)* + *H6: Reconhecimento em vez de Memorização*.
* **Antes (V2 — Node `31:2`):**
  - Os botões `Ataque`, `Normal (Ativo)` e `Poupar Bateria` não exibem o impacto quantitativo de cada modo *antes* do clique.
  - Os botões `Pausar (Espaço)` e `Avançar (+1v)` têm texto comprimido dentro de caixas estreitas (`105px`), prejudicando a legibilidade rápida.
* **Depois (Especificação V3):**
  - Exibir micro-métrica de **presteza (*feedforward*)** em cada opção do seletor de ritmo:
    - `Ataque`: `-0.3s/v • ~4 voltas`
    - `Normal`: `Ritmo base • ~6 voltas`
    - `Poupar Bateria`: `+0.4s/v • ~8 voltas ✓`
  - Ampliar os botões de simulação no cabeçalho (`min-width: 132px`, padding horizontal `12px`) e aplicar `font-variant-numeric: tabular-nums` em todos os cronômetros.
* **Impacto para Apresentação (Antes × Depois):** O usuário antecipa o efeito físico da escolha antes de executá-la (Presteza), sem precisar testar por tentativa e erro.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha2_Provas`, `Card_Lucas_Silveira`, `Card_Pedro_Santos`) • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M08` — Carga de Trabalho *(Brevidade e Densidade Informacional)*: Tabela Decrescente (Mais Recente no Topo) e Filtros Rápidos
* **Conceito Relacionado:** **Critério 2 — Carga de Trabalho** *(Brevidade e Densidade Informacional)*.
* **Antes (V2 — Node `31:2`):**
  - A tabela lista as voltas em ordem crescente (`V10` → `V14`), deixando a volta ao vivo (`V14`) na última linha — o ponto mais distante da primeira dobra.
  - A coluna `STATUS RITMO PEDRO` repete 5 caixas cinzas com o texto `"Estável"`, criando poluição visual sem agregar sinal novo.
* **Depois (Especificação V3):**
  - Inverter a ordenação padrão para **Mais Recente Primeiro (`V14 AO VIVO` na 1ª linha)** durante provas em andamento (com botão de alternância de ordem `↓ Recentes / ↑ V1→V20`).
  - Adicionar pílulas de filtro no topo da tabela: **`Últimas 5v (Padrão)` | `Todas (14v)` | `Apenas Eventos/Alertas`**.
  - Nas células sem evento anômalo, substituir badges repetitivos por texto discreto `— Estável` em `#78716C`, fazendo os alertas reais (`Queda Crítica`, `Recorde`, `Troca Bateria`) saltarem aos olhos.
* **Impacto para Apresentação (Antes × Depois):** Reduz o caminho visual do olhar até o dado mais quente da corrida e diminui drasticamente a carga cognitiva de varredura na tabela.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Historico_Voltas`) • `src/ui/views/DashboardView.tsx`.

---

#### `M09` — Controle Explícito: Estado Claro do "Desfazer" e Retorno do Botão "Restaurar Avaliação"
* **Conceito Relacionado:** **Critério 3 — Controle Explícito** *(Ações Explícitas e Controle do Usuário)* + *H3: Controle e Liberdade*.
* **Antes (V2 — Node `31:2`):**
  - O botão `Desfazer` aparece visualmente inerte, sem diferenciar estado habilitado vs. desabilitado nem quantas ações existem na pilha.
  - O botão `Restaurar Avaliação` (obrigatório para reiniciar o cenário determinístico nas missões de usabilidade) desapareceu do cabeçalho na V2.
* **Depois (Especificação V3):**
  - Exibir `Desfazer` com estado binário inequívoco: quando há ações reversíveis, fundo `#292524`, borda `#0284C7`, texto `#FAFAF9` + contador sutil (`(1)`); quando vazio, opacidade reduzida (`#78716C`) e `disabled`.
  - Reintegrar o botão `Restaurar` no bloco de utilidades da Linha 1 com ícone vetorial `RotateCcw` e borda cautelar `#EAB308/40`, sempre abrindo o modal de confirmação preventiva.
* **Impacto para Apresentação (Antes × Depois):** Garante controle explícito total ao usuário e viabiliza a execução repetível das 6 missões durante a avaliação cruzada.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`) • `src/ui/components/Header.tsx`.

---

#### `M10` — Adaptabilidade *(Flexibilidade e Consideração da Experiência)*: Modo de Visualização da Tabela e Descoberta Progressiva
* **Conceito Relacionado:** **Critério 4 — Adaptabilidade** *(Flexibilidade e Experiência do Usuário)* + *H7: Flexibilidade e Eficiência*.
* **Antes (V2 — Node `31:2`):**
  - A tabela e os controles possuem um único modo estático de apresentação, não se adaptando entre o técnico experiente (que quer densidade compacta + atalhos) e o avaliador iniciante (que precisa de descrições claras e filtros guiados).
* **Depois (Especificação V3):**
  - Disponibilizar controle segmentado de densidade na tabela (`Compacto` para pit lane rápido vs. `Detalhado` com explicação de variação por volta) e expor atalhos de teclado de forma não intrusiva (tags `<kbd>` sutis), adaptando a interface tanto ao uso via teclado quanto via mouse.
* **Impacto para Apresentação (Antes × Depois):** Evidencia atenção explícita a múltiplos níveis de proficiência do usuário na mesma interface.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Historico_Voltas`, `Header_Global_Otimizado`) • `src/ui/views/DashboardView.tsx`.

---

#### `M11` — Gestão de Erros: Prevenção no Botão "Ataque" sob Bateria Crítica + Correção Imediata no Toast
* **Conceito Relacionado:** **Critério 5 — Gestão de Erros** *(Prevenção, Qualidade das Mensagens e Correção)* + *H5: Prevenção de Erros*.
* **Antes (V2 — Node `31:2`):**
  - Mesmo com Lucas no limite da bateria (`26%`), o botão `Ataque` não traz nenhum aviso preventivo de que essa escolha derrubará a autonomia para `~4 voltas` (causando pane seca na Volta 18).
  - Não existe botão de correção imediata (`Desfazer`) acoplado ao toast de feedback quando uma estratégia é alterada por engano.
* **Depois (Especificação V3):**
  - Quando a bateria estiver em alerta (`warning` ou `critical`), exibir no botão `Ataque` um aviso de prevenção claro (`⚠ Risco pane V18` em `#EAB308`/`#DC2626`) e borda tracejada cautelar.
  - Adicionar um botão **`Desfazer`** diretamente dentro do Toast efêmero de confirmação toda vez que uma estratégia ou volta for alterada, permitindo correção em 1 clique sem deslocar o cursor até o topo.
* **Impacto para Apresentação (Antes × Depois):** Atua nos três pilares do critério de Bastien & Scapin: previne a decisão destrutiva, explica o risco em português claro e oferece correção instantânea.
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`, `Toast_Feedback_Status`) • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/App.tsx`.

---

#### `M12` — Homogeneidade e Coerência: Iconografia Vetorial Única e Conformidade 100% com os 13 Tokens Oficiais
* **Conceito Relacionado:** **Critério 6 — Homogeneidade e Coerência** + *H4: Consistência e Padrões*.
* **Antes (V2 — Node `31:2`):**
  - Mistura de emojis coloridos do sistema operacional (`👤`, `❓`, `⏸`, `⏩`, `🏆`, `⚠️`, `🚨`, `⚡`) com ícones geométricos simples — renderização inconsistente entre Windows/Mac/Linux e quebra visual da estética de telemetria.
  - Presença de 8 hexadecimais fora da paleta oficial aprovada (`#4ADE80`, `#FACC15`, `#F87171`, `#38BDF8`, `#451A03`, `#064E3B`, `#7F1D1D`, `#141210`).
* **Depois (Especificação V3):**
  - Substituir **100% dos emojis** por ícones vetoriais uniformes (estilo Lucide, `16px`, traço `2px`, alinhados verticalmente ao texto).
  - Migrar todos os preenchimentos, bordas e textos para **exclusivamente os 13 tokens oficiais de *Asphalt & Racing Ember*** (usando opacidades sobre os tokens base para superfícies semânticas translúcidas, como `#16A34A` a 15% e `#EAB308` a 15%), garantindo paridade absoluta entre Figma e `tailwind.config.js` / `index.css`.
* **Impacto para Apresentação (Antes × Depois):** Eleva instantaneamente a percepção de acabamento profissional e consistência visual do Design System criado pela equipe.
* **Arquivos Alvo:** Figma `31:2` (todos os grupos) • `tailwind.config.js` • `src/ui/index.css` • `src/ui/components/*.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M13` — Significado dos Códigos e Denominações: Fim dos Conflitos Semânticos de Cor, Unidade e Siglas
* **Conceito Relacionado:** **Critério 7 — Significado dos Códigos e Denominações** + *Dupla Codificação Semântica*.
* **Antes (V2 — Node `31:2`):**
  - **Conflito semântico 1:** A badge `#7` de Lucas usa fundo `#DC2626` (cor reservada exclusivamente para *Crítico/Perigo*) e `#12` de Pedro usa `#0284C7` (cor reservada para *Controles de Simulação*).
  - **Conflito semântico 2 (Erro de unidade física):** O badge de bateria de Pedro exibe `✓ IDEAL (~10V)` — o `V` maiúsculo significa **Volts** (quando a bateria é de `7.02V`!), gerando ambiguidade grave com "10 voltas".
  - **Conflito semântico 3:** O chip `+10p no Top 3` no card de Pontos Acumulados é obscuro e não corresponde à regra oficial (`10-6-3-2-1-0`).
* **Depois (Especificação V3):**
  - Padronizar as badges de número da dupla com superfície neutra da equipe (`#292524` com borda `#EA580C` para `#7` e borda `#44403C` para `#12`), reservando `#DC2626` exclusivamente para estados críticos.
  - Corrigir todas as abreviações de voltas para **`voltas`** ou **`v.`** minúsculo (ex.: `Ideal (~10 voltas)`), reservando `V` maiúsculo **estritamente** para tensão elétrica (`6.78 V`, `7.02 V`).
  - Substituir `+10p no Top 3` por **`2º Geral • -4 pts p/ Líder`** (ou indicador dinâmico exato calculado pelo `ChampionshipStore`).
* **Impacto para Apresentação (Antes × Depois):** Exemplo didático impecável de como uma revisão orientada a **Significado dos Códigos** elimina ambiguidades perigosas de leitura em sistemas críticos.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Resumo_Equipe`, `Card_Lucas_Silveira`, `Card_Pedro_Santos`) • `src/ui/components/SemanticBadge.tsx` • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/views/DashboardView.tsx`.

---

#### `M14` — Compatibilidade: Barra de Bateria com Referências Físicas LiPo 2S (Corte 6.6V e Meta V20)
* **Conceito Relacionado:** **Critério 8 — Compatibilidade** + *H2: Correspondência com o Mundo Real*.
* **Antes (V2 — Node `31:2`):**
  - A barra de carga da bateria é apenas uma barra genérica de 0% a 100%; Beto ainda precisa comparar mentalmente se `26%` é suficiente para `6 voltas` antes do corte eletrônico do ESC.
* **Depois (Especificação V3):**
  - Aprimorar a barra de bateria com **2 marcadores físicos de pista**:
    1. **Zona Crítica `< 20%` (Corte ESC 6.6V):** faixa inicial marcada sutilmente em `#DC2626/30` com linha delimitadora vertical.
    2. **Marcador de Meta Volta 20 (`~25%` necessários):** traço vertical branco (`#FAFAF9`) indicando o consumo mínimo projetado para fechar as `6 voltas restantes`.
  - Assim, no card de Lucas (`26%`), a barra aparece *colada* na linha da Meta V20; no card de Pedro (`42%`), aparece com folga visual evidente além da linha.
* **Impacto para Apresentação (Antes × Depois):** Traduz diretamente o modelo mental do engenheiro de pista para a geometria do componente, sem exigir nenhum cálculo mental.
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`, `Card_Pedro_Santos`) • `src/ui/components/DriverTelemetryCard.tsx`.

---

### Parte C — As 10 Heurísticas de Usabilidade de Nielsen (Seção 5.3 do Edital)

---

#### `M15` — H1 (Visibilidade do Estado do Sistema): Status Explícito do Motor e Barra de Progresso da Corrida
* **Conceito Relacionado:** **Heurística 1 — Visibilidade do Estado do Sistema** + *Condução: Feedback Imediato*.
* **Antes (V2 — Node `31:2`):**
  - Não há indicador explícito dizendo se a simulação está *em execução* ou *pausada* (o usuário precisa deduzir pelo rótulo do botão `Pausar`), nem barra visual de progresso da corrida (`14/20`).
* **Depois (Especificação V3):**
  - Exibir pill de estado explícito no módulo de simulação: **`● Rodando`** (em `#16A34A`) quando ativo e **`❚❚ Pausado`** (em `#EAB308`) quando pausado.
  - Inserir uma fina barra de progresso contínua (`3px` de altura em `#EA580C` sobre trilho `#292524`) na base da Linha 2 do cabeçalho indicando `70%` da Prova 4 concluída (`14/20 voltas`).
* **Impacto para Apresentação (Antes × Depois):** Garante consciência situacional contínua do tempo de prova e do estado do simulador em qualquer instante.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha2_Provas`) • `src/ui/views/DashboardView.tsx` • `src/ui/components/Header.tsx`.

---

#### `M16` — H2 (Correspondência entre o Sistema e o Mundo Real): Coluna de Bateria por Volta e Padronização de Grandezas Físicas
* **Conceito Relacionado:** **Heurística 2 — Correspondência com o Mundo Real** + *Seção 4.1 do Edital (Voltas com uma bateria)*.
* **Antes (V2 — Node `31:2`):**
  - A tabela volta a volta não mostra com qual bateria cada volta foi registrada (`BAT-01` vs `BAT-02`), dificultando rastrear o antes e depois de uma parada de box no histórico.
* **Depois (Especificação V3):**
  - Exibir micro-tag discreta da bateria (`BAT-01` em `#78716C`, ou badge destacado `PIT → BAT-02` em `#0284C7` na volta de troca) junto ao tempo de cada piloto na tabela, e padronizar todas as unidades físicas reais (`23.320 s`, `6.78 V`, `4.2 %/volta`, `14 voltas`).
* **Impacto para Apresentação (Antes × Depois):** Reflete fielmente os registros de telemetria reais de uma equipe RC e conecta diretamente o Dashboard ao Monitor de Baterias.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Historico_Voltas`) • `src/ui/views/DashboardView.tsx`.

---

#### `M17` — H3 (Controle e Liberdade do Usuário): Saída de Emergência Contextual com Descrição da Última Ação
* **Conceito Relacionado:** **Heurística 3 — Controle e Liberdade do Usuário** + *Controle Explícito*.
* **Antes (V2 — Node `31:2`):**
  - Ao interagir com estratégias ou avançar voltas, o usuário não vê *qual* ação será revertida se clicar em `Desfazer`, gerando hesitação ao usar o recurso.
* **Depois (Especificação V3):**
  - Enriquecer o controle `Desfazer` com `title`/tooltip descritivo da última mutação (ex.: *"Desfazer: Estratégia de Lucas → Poupar Bateria [U]"*) e parear com o botão `Desfazer` dentro do toast efêmero de confirmação, oferecendo saída segura imediata em 1 clique.
* **Impacto para Apresentação (Antes × Depois):** Aumenta a confiança exploratória do técnico e da dupla avaliadora sem medo de "estragar" o estado da prova.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`, `Toast_Feedback_Status`) • `src/domain/ChampionshipStore.ts` (opcional: rótulo da última ação) • `src/ui/App.tsx` • `src/ui/components/Header.tsx`.

---

#### `M18` — H4 (Consistência e Padrões): Nomenclatura Global Unificada e Foco Acessível na Paleta Oficial
* **Conceito Relacionado:** **Heurística 4 — Consistência e Padrões** + *Homogeneidade e Coerência*.
* **Antes (V2 — Node `31:2`):**
  - As abas 3 e 4 da V2 foram abreviadas para `Resultados & Tabela` e `Feed da Corrida`, divergindo das telas reais e dos documentos do projeto (`Resultados & Classificação` e `Feed da Corrida & Imprensa`).
  - No `src/ui/index.css`, o anel de foco acessível (`:focus-visible`) ainda usa `#38bdf8` (azul da paleta antiga), quebrando o padrão cromático da Opção 2.
* **Depois (Especificação V3):**
  - Padronizar os rótulos exatos das 4 abas: `Dashboard Estratégico`, `Baterias & Pilotos`, `Resultados & Classificação`, `Feed da Corrida & Imprensa`.
  - Atualizar `:focus-visible` global para `outline: 2px solid #F97316; outline-offset: 2px;` (token `brand-ember-500`) e padronizar o badge de posição (`P1`–`P5` com borda `#EA580C` indicando zona de pontuação; `P6`–`P12` em `#44403C`).
* **Impacto para Apresentação (Antes × Depois):** Garante consistência interna (entre abas e telas) e externa (padrões web WCAG de foco por teclado).
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`) • `src/ui/components/Header.tsx` • `src/ui/index.css`.

---

#### `M19` — H5 (Prevenção de Erros): Modo Somente Leitura Explícito em Provas Concluídas e Agendadas
* **Conceito Relacionado:** **Heurística 5 — Prevenção de Erros** + *Gestão de Erros (Bastien & Scapin)*.
* **Antes (V2 — Node `31:2`):**
  - A especificação visual da V2 não documenta nem padroniza como a barra de simulação e o seletor de estratégia se comportam quando Beto troca para a Prova 2 (Missão 1 — Concluída) ou Prova 5 (Agendada), abrindo margem para tentativas de edição inválidas.
* **Depois (Especificação V3):**
  - Definir e implementar o estado preventivo de **Modo Histórico / Agendado**:
    - Em provas `Concluídas` (P1–P3), o bloco de simulação no cabeçalho vira um pill informativo `Prova Concluída • Modo Análise` e o seletor de estratégia é ocultado/bloqueado com rótulo `Estratégia final utilizada: Normal` (somente leitura).
    - Em provas `Agendadas` (P5), exibe empty-state claro com botão rápido `Voltar à Prova 4 (Ao Vivo)` para evitar sensação de erro ou tela vazia.
* **Impacto para Apresentação (Antes × Depois):** Impede o usuário de tentar executar ações impossíveis em corridas já encerradas ou ainda não iniciadas.
* **Arquivos Alvo:** Figma `31:2` (nota/variante de estado) • `src/ui/views/DashboardView.tsx` • `src/ui/components/DriverTelemetryCard.tsx`.

---

#### `M20` — H6 (Reconhecimento em vez de Memorização): Regra de Pontos Explícita e Legenda de Sinal do Delta
* **Conceito Relacionado:** **Heurística 6 — Reconhecimento em vez de Memorização** + *Seção 4.2 do Edital*.
* **Antes (V2 — Node `31:2`):**
  - O card de projeção exibe apenas `(REGRA 10-6-3-2-1)`, omitindo a correspondência explícita por posição (`1º` a `6º+`).
  - O cabeçalho `DELTA (LUCAS vs PEDRO)` não indica o significado do sinal negativo vs. positivo na primeira batida de olho.
* **Depois (Especificação V3):**
  - Exibir na base do card de Projeção a régua explícita: **`1º:10 • 2º:6 • 3º:3 • 4º:2 • 5º:1 • 6º+:0`** com destaque em `#EA580C` nas posições atuais dos pilotos da equipe (`3º:3` destacado para Lucas).
  - No cabeçalho da coluna Delta da tabela, adicionar micro-legenda: **`DELTA (LUCAS − PEDRO)`** / subtexto **`(−) Lucas mais rápido • (+) Pedro mais rápido`**.
* **Impacto para Apresentação (Antes × Depois):** Resolve a **Missão 3** sem exigir que o avaliador memorize o regulamento de pontos nem interprete convenções matemáticas de sinais de cronometragem.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Resumo_Equipe`, `Secao_Historico_Voltas`) • `src/ui/views/DashboardView.tsx`.

---

#### `M21` — H7 (Flexibilidade e Eficiência de Uso): Tags `<kbd>` Visíveis e Micro-barra de Atalhos no Rodapé
* **Conceito Relacionado:** **Heurística 7 — Flexibilidade e Eficiência de Uso** + *Adaptabilidade*.
* **Antes (V2 — Node `31:2`):**
  - Embora o `App.tsx` já suporte 6 grupos de atalhos (`1–5`, `Espaço`, `U`, `T`, `P`, `?`), a interface da V2 só revela `(Espaço)`, deixando os demais aceleradores invisíveis.
* **Depois (Especificação V3):**
  - Inserir pequenas pílulas tipográficas `<kbd>` em `#292524` com borda `#44403C` e texto `#A8A29E` nos botões principais (`P1 [1]`..`P5 [5]`, `Desfazer [U]`, `Tema [T]`, `Ajuda [?]`).
  - Substituir o rodapé redundante por uma **barra discreta de atalhos rápidos (`32px`)**: `[1–5] Provas • [Espaço] Pausar/Retomar • [U] Desfazer • [T] Tema • [P] Persona • [?] Regulamento`.
* **Impacto para Apresentação (Antes × Depois):** Valoriza um dos maiores diferenciais ergonômicos da Persona Beto (operação ultrarrápida por teclado no notebook da bancada de boxes).
* **Arquivos Alvo:** Figma `31:2` (`Header_Global_Otimizado`, `Toast_Feedback_Status`) • `src/ui/components/Header.tsx` • `src/ui/components/RaceSelector.tsx` • `src/ui/App.tsx`.

---

#### `M22` — H8 (Design Estético e Minimalista): Remoção da Redundância Quádrupla de Alertas
* **Conceito Relacionado:** **Heurística 8 — Design Estético e Minimalista** + *Carga de Trabalho: Densidade Informacional*.
* **Antes (V2 — Node `31:2`):**
  - A mesma informação ("Lucas com queda de ritmo e bateria no limite → usar Poupar Bateria") aparece **4 vezes** na tela: (1) card `Ritmo Estimado`, (2) caixa de alerta da bateria, (3) diagnóstico textual no rodapé da tabela e (4) barra fixa `RECOMENDAÇÃO TÁTICA ATIVA` no rodapé da página. Essa repetição dilui a hierarquia e aumenta o cansaço visual.
* **Depois (Especificação V3):**
  - **Consolidar a recomendação tática em um único ponto focal** (dentro do card de Lucas, exatamente acima dos botões de ação onde Beto clicará).
  - Enxugar o rodapé da tabela para uma métrica sintética de 1 linha (`Tendência V11→V14: Lucas +1.470s | Pedro +0.030s`).
  - Remover o banner fixo redundante do rodapé, deixando o espaço exclusivo para a micro-barra discreta de atalhos (`M21`) e exibindo o **Toast flutuante** apenas de forma efêmera após ações do usuário.
* **Impacto para Apresentação (Antes × Depois):** Demonstra corte consciente de ruído: menos texto repetido resulta em **mais destaque** para o único alerta que realmente importa.
* **Arquivos Alvo:** Figma `31:2` (`Secao_Historico_Voltas`, `Toast_Feedback_Status`) • `src/ui/views/DashboardView.tsx` • `src/ui/App.tsx`.

---

#### `M23` — H9 (Ajudar o Usuário a Reconhecer, Diagnosticar e Recuperar-se de Erros): Alerta Estruturado em 3 Passos (Sintoma → Causa → Recuperação)
* **Conceito Relacionado:** **Heurística 9 — Ajudar Usuários a Reconhecer, Diagnosticar e Recuperar-se de Erros**.
* **Antes (V2 — Node `31:2`):**
  - O alerta de Lucas traz um parágrafo único corrido: *"Autonomia estimada em apenas ~6 voltas para exatamente 6 voltas restantes. Risco real de esgotamento total."* Ele não conecta a causa física (tensão `6.78V` + consumo `4.2%/v`) nem apresenta lado a lado as duas rotas de recuperação.
* **Depois (Especificação V3):**
  - Estruturar o bloco de alerta crítico em **3 micro-camadas escaneáveis** com dupla codificação (ícone vetorial + cor + rótulo):
    1. **Reconhecimento (Sintoma):** `Queda contínua em 3 voltas (+1.470s)`
    2. **Diagnóstico (Causa):** `Bateria em 6.78 V (26%) — ~6 voltas de autonomia para 6 voltas restantes (risco de corte ESC)`
    3. **Recuperação (Opções):** Destaque visual no botão primário `Poupar Bateria (mantém P3)` + link/botão secundário `Pit Stop (+25s, 100%)`.
* **Impacto para Apresentação (Antes × Depois):** Espelha literalmente os três verbos da Heurística 9 de Nielsen (*Reconhecer, Diagnosticar e Recuperar-se*) diretamente na anatomia do card.
* **Arquivos Alvo:** Figma `31:2` (`Card_Lucas_Silveira`) • `src/ui/components/DriverTelemetryCard.tsx`.

---

#### `M24` — H10 (Ajuda e Documentação): Rótulo Explícito do Guia Global e Tooltips Contextuais Inline
* **Conceito Relacionado:** **Heurística 10 — Ajuda e Documentação** + *Condução: Presteza*.
* **Antes (V2 — Node `31:2`):**
  - O botão de ajuda no cabeçalho exibe apenas `❓ Info` — um termo vago que não comunica que ali residem o regulamento de pontuação, as faixas de bateria LiPo 2S e o guia de atalhos. Além disso, não há ajuda contextual inline junto às métricas técnicas.
* **Depois (Especificação V3):**
  - Renomear o controle global no cabeçalho para **`Ajuda & Regras [?]`** (com ícone vetorial `HelpCircle`).
  - Adicionar 3 micro-ícones discretos de ajuda contextual `(i)` com tooltip/popover acessível por hover e foco de teclado:
    1. No card de Projeção: explicação da soma exata da equipe (`Lucas + Pedro`).
    2. Na barra de Bateria: faixas LiPo 2S (`Ideal > 30% • Atenção 20–30% • Crítico < 20% / 6.6V`).
    3. Na coluna Status da Tabela: critério determinístico de alerta (`Queda de Ritmo = piora ≥ 0.35s em relação à volta anterior`).
* **Impacto para Apresentação (Antes × Depois):** Reduz dúvidas de usuários novatos ou avaliadores da Dupla App sem poluir a tela com blocos longos de texto explicativo.
* **Arquivos Alvo:** Figma `31:2` (`Header_Linha1_Nav`, `Secao_Resumo_Equipe`, `Card_Lucas_Silveira`, `Secao_Historico_Voltas`) • `src/ui/components/Header.tsx` • `src/ui/components/DriverTelemetryCard.tsx` • `src/ui/views/DashboardView.tsx`.

---

## 5. Roteiro de Implementação Etapa por Etapa (6 Etapas)

Para facilitar a execução incremental (tanto no Figma quanto no código React + testes) e permitir capturar evidências limpas de **Antes × Depois** para a apresentação final, as 24 melhorias estão organizadas em **6 etapas sequenciais**:

### Etapa 1 — Cabeçalho Global, Affordance, Controles e Ajuda (`M03`, `M05`, `M09`, `M18`, `M24`)
- **Escopo:** Compactar o `Header.tsx` real para a arquitetura de **2 linhas** da V2/V3 com paleta *Asphalt & Racing Ember*, reintegrando:
  - Abas com nomes oficiais (`Dashboard Estratégico`, `Baterias & Pilotos`, `Resultados & Classificação`, `Feed da Corrida & Imprensa`) (`M18`)
  - Segmented control explícito de Persona (`Técnico (Beto) | Repórter (Camila)`) (`M03`)
  - Alternador de Tema `Pit Lane / Claro [T]` (`M05`)
  - Botão `Desfazer [U]` com estado ativo/desabilitado e contador + botão `Restaurar` com modal preventivo (`M09`)
  - Botão `Ajuda & Regras [?]` + anel `:focus-visible` em `#F97316` (`M18`, `M24`)
- **Critério de Aceite:** `npm run check` verde; cabeçalho com altura ≤ 120px em desktop 1440px; todos os controles acessíveis via mouse e teclado.

### Etapa 2 — Contexto da Prova, Visibilidade do Motor e Cards de Resumo da Equipe (`M06`, `M13`, `M15`, `M20`)
- **Escopo:** Refinar a Linha 2 do cabeçalho e os 3 cards de resumo da equipe em `DashboardView.tsx`:
  - Etapa ativa com `Prova 4 • AO VIVO — V14/20 (Faltam 6v)` + barra de progresso (`70%`) + pill de status do motor (`● Rodando` / `❚❚ Pausado`) (`M06`, `M15`)
  - Seletor dropdown explícito de Equipes (6 equipes) integrado ao Card 1 (`M03`)
  - Substituir `+10p no Top 3` por posição/gap real da equipe (`M13`)
  - Régua explícita `1º:10 • 2º:6 • 3º:3 • 4º:2 • 5º:1 • 6º+:0` com destaque nas posições atuais no Card 3 + ícone `(i)` de ajuda contextual (`M20`, `M24`)
- **Critério de Aceite:** Missão 3 respondida em `< 5s` diretamente nos cards sem cálculo mental; zero siglas ambíguas.

### Etapa 3 — Cards dos Pilotos: Grid sem Sobreposição, Sparkline e Barra LiPo 2S (`M01`, `M02`, `M13`, `M14`)
- **Escopo:** Refatorar `DriverTelemetryCard.tsx` e `SemanticBadge.tsx`:
  - Corrigir sobreposição no cabeçalho de bateria usando layout em 2 faixas (Header + Sub-grid 4 colunas: `Bateria`, `Voltas feitas`, `Tensão V`, `Consumo %/v`) (`M01`)
  - Corrigir conflito semântico de cores das badges `#7` e `#12` e unidade `~10 voltas` (nunca `~10V`) (`M13`)
  - Adicionar `<LapTrendSparkline />` das últimas 5 voltas em cada card (`M02`)
  - Adicionar marcadores físicos na barra de bateria: zona de corte ESC (`< 20% / 6.6V`) e linha de meta da Volta 20 (`M14`)
- **Critério de Aceite:** Zero colisões visuais em 1280px e 1440px; Missão 2 legível em `< 3s`; dupla codificação mantida em todos os status.

### Etapa 4 — Decisão Tática, Diagnóstico 3 Passos, Pit Stop Direto e Prevenção de Erros (`M04`, `M07`, `M11`, `M19`, `M23`)
- **Escopo:** Evoluir o bloco de diagnóstico e decisão tática em `DriverTelemetryCard.tsx` e `DashboardView.tsx`:
  - Estruturar alerta crítico em 3 linhas (`Sintoma → Causa → Recuperação`) (`M23`)
  - Adicionar *feedforward* preditivo em cada botão de estratégia (`Ataque`, `Normal`, `Poupar Bateria`) (`M07`)
  - Sinalizar aviso preventivo (`⚠ Risco pane V18`) no botão `Ataque` quando bateria estiver em risco (`M11`)
  - Integrar ação direta `Chamar p/ Box (Trocar Bateria)` no alerta crítico (`M04`)
  - Implementar estado explícito de "Modo Análise Histórica" em provas concluídas/agendadas (`M19`)
- **Critério de Aceite:** Beto distingue inequivocamente estratégia ativa vs. recomendada, antecipa consequências e consegue executar tanto *Poupar Bateria* quanto *Pit Stop* sem sair do Dashboard.

### Etapa 5 — Tabela Comparativa Volta a Volta: Ordem Decrescente, Filtros e Mundo Real (`M08`, `M10`, `M16`, `M20`)
- **Escopo:** Otimizar a tabela comparativa em `DashboardView.tsx`:
  - Ordenação padrão decrescente (`V14 AO VIVO` na 1ª linha) com controle de inversão (`M08`)
  - Filtros rápidos (`Últimas 5v | Todas | Só Alertas`) + alternador de densidade (`Compacto | Detalhado`) (`M08`, `M10`)
  - Exibir badge da bateria por volta (`BAT-01` / `PIT → BAT-02`) e unidades físicas padronizadas (`M16`)
  - Adicionar legenda de sinal no cabeçalho do Delta (`(−) Lucas mais rápido`) e remover ruído dos badges repetidos de "Estável" (`M08`, `M20`)
- **Critério de Aceite:** Volta ao vivo visível imediatamente no topo da tabela; zero overflow de badges; rastreabilidade de bateria por volta preservada.

### Etapa 6 — Design System Estrito (13 Tokens + Ícones Vetoriais), Minimalismo e Atalhos (`M12`, `M17`, `M21`, `M22`)
- **Escopo:** Polimento global de design system e microinterações em `tailwind.config.js`, `index.css`, `App.tsx`, `DashboardView.tsx` e no frame final **V3** do Figma:
  - Consolidar **100% dos 13 tokens oficiais** de *Asphalt & Racing Ember* e remover todos os emojis nativos em favor de ícones Lucide `16px` (`M12`)
  - Remover redundância textual entre alerta de Lucas, rodapé da tabela e banner inferior (`M22`)
  - Adicionar Toast efêmero com botão `Desfazer` inline + tooltip descritivo da última ação (`M11`, `M17`)
  - Adicionar tags `<kbd>` nos controles e micro-barra discreta de atalhos no rodapé (`M21`)
  - Gerar o frame **`Dashboard Estratégico — V3 (Final IHC)`** no Figma lado a lado com o Original e a V2 para captura de slides **Antes × Depois**.
- **Critério de Aceite:** `npm run check` e `npm run build` 100% verdes; auditoria visual no Figma confirmando contraste WCAG AAA e aderência integral aos 24 itens do edital.

---

## 6. Como Usar Este Arquivo nas Próximas Sessões

Quando quiser avançar na implementação, basta solicitar algo como:
- *"Leia `docs/plano_melhorias_dashboard_v2_ihc.md` e implemente a **Etapa 1** no código (e/ou no Figma), atualizando o status dos itens concluídos."*
- *"Gere o comparativo Antes × Depois da Etapa X para os meus slides da apresentação final."*
