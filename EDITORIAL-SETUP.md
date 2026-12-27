# Central Editorial — Becky Database

## O que está implementado nesta prévia

- Portal separado em `editorial/index.html`, somente leitura.
- O portal lista solicitações de revisão com título iniciado por `[EDITORIAL]`.
- O radar `scripts/news_radar.py` consulta feeds RSS do Google News restritos a domínios previamente permitidos.
- Cada candidato precisa ter menção à Becky, origem no domínio permitido, URL canônica do artigo e imagem OG/RSS.
- O radar abre uma Pull Request que altera apenas `news.json`.
- **A notícia só aparece no Becky Now depois que a Pull Request é mesclada por uma pessoa autorizada.**
- Para evitar conflitos no arquivo `news.json`, o robô mantém no máximo uma revisão editorial aberta por vez. Após aprovar ou rejeitar, a próxima verificação poderá abrir a seguinte.

## Ativação necessária no GitHub

Depois de revisar e mesclar esta prévia na branch `main`:

1. Abra **Settings → Actions → General** no repositório.
2. Em **Workflow permissions**, selecione **Read and write permissions**.
3. Habilite **Allow GitHub Actions to create and approve pull requests**.
4. Salve as configurações.
5. Abra **Actions → Becky Database | Radar Editorial → Run workflow** para a primeira execução manual. Depois disso, o agendamento roda a cada hora (minuto 17 UTC).

O workflow usa somente o token temporário `GITHUB_TOKEN` fornecido pelo GitHub Actions. Não é necessário criar ou colar um Personal Access Token.

## Fontes e limites

O coletor consulta resultados RSS indexados pelo Google News para estes domínios: Becky Entertainment, ELLE Thailand, Harper's Bazaar Thailand, Ralph Lauren, Miu Miu, L'Oréal Paris e TOD'S. A consulta é restrita ao domínio e a termos relacionados à Becky Armstrong.

Isso não equivale a monitoramento direto de Instagram/X nem garante que todo post será indexado pelo Google News. Matérias sem imagem original identificável são deixadas de fora, pois o feed público atual do Becky Now exige `imageUrl`. Todos os candidatos permanecem sujeitos à revisão humana.

## Segurança e publicação

A página `editorial/index.html` é uma interface pública de leitura (o repositório é público); ela não contém credenciais nem pode publicar. A autorização para aprovar é controlada pelo próprio GitHub: somente alguém com permissão de escrita no repositório pode mesclar a Pull Request. O portal inclui `noindex`, mas isso não é controle de acesso.

Não há mudanças em `index.html` nem em `news.json` nesta prévia.
