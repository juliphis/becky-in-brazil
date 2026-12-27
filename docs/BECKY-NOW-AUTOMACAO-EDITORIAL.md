# Becky Now — Especificação da automação editorial

## Objetivo

Transformar o Becky Now em uma central editorial dinâmica, alimentada por coleta automatizada de notícias e publicações sobre Rebecca “Becky” Armstrong. A automação encontra, organiza e apresenta sugestões; **não publica conteúdo por conta própria**.

O visual atual do Becky Now — Shuffle Grid, cartões dinâmicos e identidade existente — deve ser preservado. A mudança é principalmente na origem e no gerenciamento dos dados.

## Regras editoriais obrigatórias

1. Toda notícia, imagem, publicação social ou alteração editorial passa por aprovação antes de aparecer no site.
2. A publicação exige aprovação de Jú e Rayane. Registrar cada aprovação individualmente, com usuário e data/hora.
3. Nunca publicar automaticamente itens apenas porque foram encontrados por uma fonte considerada confiável.
4. Não usar sites de fãs nem fontes expressamente excluídas pela responsável editorial.
5. Priorizar fontes primárias e verificadas: Becky Armstrong, Becky Entertainment, ELLE Thailand, Ralph Lauren, Miu Miu, L’Oréal Paris Thailand, TOD’S, WACAY, CIELOR e Belly; complementar com imprensa reconhecida.
6. Preservar o link para a publicação original e identificar claramente a fonte.
7. Não tratar republicações como notícias novas; não reapresentar conteúdo antigo como recente.
8. Não inferir dias de descanso ou ausência de compromissos quando não houver informação confirmada.
9. Imagens devem manter crédito/origem e só ser exibidas quando houver autorização ou condição de uso adequada. Não copiar imagens protegidas automaticamente.

## Fluxo funcional

1. **Coleta:** tarefas agendadas consultam fontes oficiais, RSS/feeds disponíveis, páginas públicas e integrações autorizadas.
2. **Normalização:** extrair título, texto/resumo, fonte, URL canônica, data original, imagem/thumbnail e categoria provável.
3. **Validação:** verificar se Becky é realmente o assunto; confirmar data e origem; marcar fontes inacessíveis ou dados incompletos para revisão.
4. **Deduplicação:** comparar URL canônica, identificadores da publicação e similaridade de título/conteúdo. Atualizações relevantes de uma mesma matéria ficam vinculadas ao registro original.
5. **Triagem editorial:** classificar por categoria e prioridade; sinalizar republicações, rumores, conteúdo promocional, retrospectivas e itens sem data verificável.
6. **Fila de revisão:** exibir itens pendentes em painel privado, com prévia, imagem, fonte, data, resumo, link original e motivo de sinalização.
7. **Aprovação dupla:** Jú e Rayane aprovam ou rejeitam separadamente. Enquanto as duas aprovações não existirem, o item permanece privado.
8. **Publicação:** somente itens com as duas aprovações são disponibilizados ao feed público consumido pelo Becky Now.
9. **Auditoria:** guardar quem aprovou/rejeitou, quando, alterações feitas, status de publicação e histórico de atualização.

## Categorias iniciais

- Oficial / comunicado
- Campanha / publicidade
- Moda / editorial / capa
- Entrevista / imprensa
- Evento / aparição
- Projeto / entretenimento
- Redes sociais
- Retrospectiva / arquivo

Categorias podem ser ajustadas no painel; a classificação automática é apenas uma sugestão.

## Modelo de dados inicial

### news_items
- id
- title
- summary
- source_name
- source_url
- canonical_url
- original_published_at
- discovered_at
- updated_at
- image_url
- image_credit
- image_usage_note
- category
- language
- content_fingerprint
- editorial_notes
- status: pending, approved, rejected, published, archived
- created_at

### approvals
- id
- news_item_id
- reviewer_id
- decision: approved, rejected, needs_changes
- note
- decided_at

### publication_events
- id
- news_item_id
- action
- actor
- occurred_at
- details

A aprovação de cada pessoa é um registro separado. O serviço de publicação deve validar explicitamente a presença das duas aprovações válidas; não confiar apenas no campo status.

## Arquitetura proposta

- **Cloudflare Worker:** agendamento/coleta, normalização, API e regras de publicação.
- **Cloudflare D1:** notícias, fontes, aprovações, deduplicação e auditoria.
- **Painel editorial privado:** autenticação obrigatória; permissões separadas para revisão e administração.
- **API pública somente de leitura:** retorna exclusivamente itens publicados/aprovados.
- **Becky Database Brasil / GitHub Pages:** mantém o front-end e o Shuffle Grid; Becky Now consome o feed público.
- **Segredos:** tokens e chaves apenas em variáveis/segredos do ambiente, nunca no HTML ou repositório.

A escolha final dos conectores de redes sociais depende das APIs e permissões efetivamente disponíveis. Não presumir acesso irrestrito a X, Instagram ou outras plataformas; prever RSS, fontes oficiais e alternativas autorizadas.

## Frequência e operação

A frequência de coleta deve ser configurável por fonte e respeitar limites e termos de uso. Proposta inicial para o piloto: executar a cada 30 minutos nas fontes que permitirem consulta automatizada; fontes com limites menores terão cadência própria. Uma coleta manual sob demanda também deve existir.

Falhas de coleta não podem apagar notícias já publicadas. Registrar erros, tentativas e horário da última coleta bem-sucedida.

## Painel editorial — requisitos

- Lista de pendentes, aprovadas, rejeitadas, publicadas e arquivadas.
- Filtros por categoria, fonte, data e status.
- Prévia do card como aparecerá no Becky Now.
- Acesso à fonte original em nova aba.
- Campos editáveis para título, resumo, categoria, crédito e observações.
- Ações aprovar, rejeitar e solicitar ajuste, com justificativa opcional/obrigatória conforme decisão.
- Identificação clara de qual aprovação ainda falta.
- Histórico de decisões e alterações.

## Integração com o Becky Now

- Preservar o design, animações, Shuffle Grid e responsividade existentes.
- Alimentar os cards com o endpoint público de itens publicados.
- Ordenação padrão por data original, com destaque editorial configurável.
- Não exibir itens sem título, fonte, URL original ou data suficientemente validada.
- Tratar imagens indisponíveis com fallback visual consistente.
- Exibir fonte, data e link original em cada item.
- Se a API falhar, mostrar a última versão válida/cacheada, sem esvaziar o feed.

## Etapas de implementação

### Fase 1 — Fundação
Criar Worker, banco D1, esquema, autenticação e API privada/pública. Ainda sem publicar conteúdo novo.

### Fase 2 — Coleta piloto
Integrar primeiro fontes oficiais e RSS disponíveis. Testar normalização, datas, duplicatas e erros. Resultados ficam apenas em pendentes.

### Fase 3 — Painel e aprovação dupla
Construir fila editorial e fluxo de aprovação independente de Jú e Rayane. Testar permissões e auditoria.

### Fase 4 — Feed de prévia
Conectar Becky Now a um feed de homologação, mantendo o feed público atual intacto. Validar cartões, imagens, links, ordenação e mobile.

### Fase 5 — Ativação
Somente após aprovação da prévia, apontar o Becky Now para o feed de produção. A publicação de cada notícia continuará condicionada às duas aprovações.

## Critérios de aceite

- Nenhum item pendente/rejeitado aparece no feed público.
- Um único aceite não é suficiente: as duas aprovações precisam existir.
- Duplicatas e republicações são sinalizadas e não aparecem como novidades independentes.
- Fonte, URL original, data e crédito de imagem são rastreáveis.
- A falha de uma fonte não interrompe as demais.
- O layout atual do Becky Now não é descaracterizado.
- O processo é auditável e permite corrigir/retirar uma publicação.
- Nenhuma alteração é publicada no site principal sem revisão e autorização explícita.

## Fora do escopo do piloto

- Publicação automática baseada apenas em IA.
- Reprodução/armazenamento indiscriminado de imagens de terceiros.
- Scraping que viole termos de uso ou contorne autenticação.
- Publicação automática de rumores, conteúdo de fãs ou agenda inferida.


## Experiência unificada: bolha de informações + modo editorial na mesma tela

A administração editorial deve acontecer dentro da própria seção Becky Now, sem criar uma página administrativa visualmente desconectada.

### Modo público
- Uma única composição visual contínua (bolha/mosaico de informações), não uma lista convencional separada abaixo do painel.
- Novas matérias aprovadas recebem maior destaque e ocupam cards maiores inicialmente.
- À medida que o acervo cresce, cards anteriores reduzem gradualmente sua escala e reorganizam-se para acomodar mais itens, preservando legibilidade mínima e acesso a cada matéria.
- A composição deve ter limites de tamanho e regras responsivas para não produzir sobreposição inacessível.
- Cards podem variar de tamanho conforme recência e destaque editorial, sem esconder notícias antigas.
- Selecionar um card abre uma visualização ampliada/detalhe da matéria, mantendo o contexto Becky Now.
- Movimento suave, com opção de pausar; respeitar prefers-reduced-motion e não depender de hover em dispositivos móveis.

### Modo editorial
- Um controle dentro do cabeçalho/toolbar do Becky Now alterna entre “Público” e “Editorial”.
- A alternância mantém a pessoa na mesma seção e preserva a identidade visual e o contexto da bolha.
- O modo editorial mostra, dentro da própria tela, a fila de itens pendentes e seus estados: aguardando revisão, aguardando segunda aprovação, aprovado para publicação, rejeitado ou publicado.
- Cada item pode ser aberto para revisar imagem, título, resumo, fonte, data e URL original.
- Aprovar/rejeitar atualiza o estado visível imediatamente após confirmação do servidor.
- A fila editorial é privada e exige autenticação real; ocultar controles via CSS/JavaScript não é controle de acesso.
- A aprovação dupla de Jú e Rayane continua obrigatória antes de qualquer publicação.

### Protótipo e validação
- Criar primeiro uma prévia visual com dados fictícios claramente identificados como demonstração.
- Permitir testar a alternância de modos, ampliação/redução dos cards, reorganização da bolha e ações simuladas de aprovação/rejeição.
- Ações simuladas não podem alterar o feed público nem fingir persistência. Indicar claramente que são dados de demonstração.
- Validar desktop e mobile com teclado, toque, leitores de tela e movimento reduzido.
- Só depois da aprovação do protótipo implementar autenticação, persistência e integrações reais.


## Direção visual confirmada pela responsável editorial

A referência de mosaico/bolha apresentada em 27/12/2026 representa a intenção visual aprovada para orientar o protótipo. Ela **não substitui nem descarta** a identidade e a estrutura atual do Becky Now.

### Preservar
- O título, identidade visual, paleta, cards, imagens, textos e experiência editorial que já existem no Becky Now.
- A organização de notícias em cards e a possibilidade de destacar/abrir uma matéria.
- A composição original do portal; não transformar a página numa dashboard genérica ou num feed tradicional de três colunas.

### Corrigir a sensação de estagnação
A bolha/mosaico deve parecer viva e em constante reorganização, inclusive no celular. A implementação mobile atual contém regras que definem `animation:none` e `transform:none` para os cards, tornando a composição deliberadamente estática. O protótipo deve substituir esse comportamento, não apenas aumentar a velocidade das animações.

### Comportamento de movimento desejado
- Cards flutuam com deslocamentos pequenos, contínuos e independentes, com ritmos e durações variados.
- O conjunto também pode reorganizar suavemente posições e tamanhos ao entrar notícia nova ou ao mudar o destaque editorial.
- Em telas pequenas, manter movimento perceptível e composição orgânica, sem congelar a animação nem reduzir tudo a uma grade rígida.
- O toque seleciona/expande um card sem impedir que o usuário continue explorando os demais; um segundo toque pode abrir a matéria original.
- Evitar colisões visuais excessivas, tremores, movimentos bruscos, sobreposição que impeça leitura ou cards que saiam da área visível.
- Usar transições com transform/opacity e animação eficiente; não animar propriedades de layout pesadas continuamente.
- Oferecer pausa/reprodução e respeitar `prefers-reduced-motion`; nesses casos, manter uma composição estável e acessível.
- Garantir controles e leitura equivalentes por toque, teclado e ponteiro.

### Integração com o acervo
O mosaico não deve ser composto apenas pelos oito cards atuais. Ele deve crescer conforme o acervo aprovado aumenta: novos itens entram em destaque e os antigos se acomodam em tamanhos menores, mantendo acesso a todos por expansão, busca/filtro ou navegação do acervo. A regra de escala deve preservar limites mínimos de leitura e não descartar matérias antigas.

### Validação obrigatória
Produzir uma prévia desktop e mobile com quantidade variada de notícias (poucas, médias e muitas). A responsável editorial deve conseguir perceber o movimento no celular sem precisar tocar na tela. Não substituir a experiência atual nem publicar a mudança antes da avaliação.
