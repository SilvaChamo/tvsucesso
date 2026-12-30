# TV Sucesso: regras do projecto

Valem por cima de tudo o que for copiado de outros projectos (ex.: painel único). As regras globais do Silva continuam a valer.

1. **Antes de criar qualquer componente, verificar se já existe** (no código e no ecrã). Se existe, reutiliza-se; nunca duplicar
2. **Nunca repetir o título do painel dentro da secção**: o topo já mostra o título e a descrição
3. **Popups com formulário: um só modelo, o escuro** (fundo `#0f1729`, linha dourada `#e5a93c` em cima, campos `#0b111e`). Nunca popups de fundo branco nem `alert()`/`prompt()`/`confirm()` do navegador. Usar a classe `.popup-escuro` (`app/globals.css`) ou `popup()` (`lib/popup.ts`); na página principal (`components/site/`), o modelo `.mq-pop`
4. **Pastas e cartões em listagem: 4 colunas** no computador, 2 no tablet, 1 no telemóvel
5. **Todas as subpáginas do painel têm o botão «← Voltar a …»** no canto da barra lateral (`useVoltar`), sem arredondamento à direita
6. **Todas as secções entram com o mesmo efeito**, também os itens (`components/gestao/Entrada.tsx`)
7. **Aspecto do site:** **cartões e popups 8px, botões e campos 6px** (dentro dos popups, campos 5px, como no `.mq-pop`). Nunca inventar outro arredondamento: medir o dos componentes iguais, sem ponto final em títulos e descrições
8. **Base de dados:** só no esquema `tvsucesso` e no balde `tvsucesso-media`, nunca em `public`
9. **Aspecto medido** com `~/.claude/verificador/` antes e depois; o painel pede login, mede-se no navegador interno
10. **Popups e listas que abrem seguem o ESJ:** sombra, cada opção numa só linha, margem interior de 20px nos popups (nunca menos de 15px), 8px nas listas com 15px de cada lado em cada opção, 6px de folga até ao campo, botões 36px. Todos os popups com a mesma margem nos 4 cantos; nos submenus 15px, largura só a do item maior e linha amarela de 3px em cima (Silva, 30/12/2026)
11. **Site público: o layout principal é a regra das letras.** Título de notícia ou vídeo: 14px, sempre em maiúsculas (`.titulo-noticia`); título de secção, página ou artigo: `clamp(16px, 2.6vw, 22px)` (`.titulo-seccao`); restante texto entre 10 e 16px. Vale por cima das regras globais de tamanhos e de 1280px. Verificar cada página pública com `scripts/verificar-letras.js`: nada passa fora disto
12. **Texto e ícones centrados em botões, etiquetas e círculos:** ao meio, na horizontal e na vertical. Confirmar com ampliação no navegador antes de dar por feito. A letra do site e do painel é a Montserrat
13. **Todo o componente novo é responsivo:** funciona de 320px ao computador, sem deslocamento horizontal da página nem nada cortado. Medir sempre, no navegador interno, a 320px (Android pequeno), 768, 1024, 1440 e 1920×1080 (ecrãs de 21 a 24 polegadas) antes de dar por feito
14. **Relatório em lista numerada** (Silva, 30/12/2026): no fim de cada ronda de pedidos, as tarefas concluídas em lista com numeração (sem tabela); o que falta numa lista curta à parte
15. **Selectores, sempre com o popup padrão do painel** (Silva, 30/12/2026): ao criar um selector, em qualquer sítio, nunca fica a lista nativa do navegador, nem dentro de popups. Usar `escolhaDoPainel()` (`components/site/comportamento.ts`); medidas da lista na regra 10. Abrir a lista no navegador antes de dar por feito. O texto do selector é igual ao dos que já existem: Montserrat 13px, sem negrito no campo (peso 400) e 500 nas opções, 36px de altura. Listas compridas: máximo 320px com barra de rolagem
16. **Nada desenquadrado** (Silva, 30/12/2026): antes de criar ou mexer num componente, medir no navegador um igual já existente (letra, peso, altura, margens, arredondamento) e seguir as definições do layout; reutilizar, nunca inventar um componente novo diferente
15. **Nada salta** (Silva, 30/12/2026): quando um componente se move, aparece, desaparece ou é trocado (ex.: recolher e abrir a barra lateral), desliza com o mesmo efeito (0,35s). O que tem posição própria não sobe nem desce entre os dois estados
17. **Selectores fora do painel** (Silva, 30/12/2026): menu com o fundo azul escuro dos formulários (`#0f1729`), linha amarela de 3px em cima, a mesma largura do selector (é o menu que acompanha o selector; nunca alargar o selector), contorno suave e a mesma entrada e saída dos do painel (modelo `.mq-progs`, no Entretenimento)
