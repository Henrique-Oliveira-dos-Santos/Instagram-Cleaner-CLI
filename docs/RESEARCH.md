# Pesquisa tecnica e referencias

Pesquisa documental realizada em 28/12/2026. Os projetos citados foram examinados pelo README publico; nenhum codigo de terceiros foi copiado.

## Projetos de referencia

### MajorUnfazed/instagram-unfollowers-checker
https://github.com/MajorUnfazed/instagram-unfollowers-checker

O README descreve uma ferramenta de navegador que processa os arquivos oficiais localmente, permite comparar exportacoes de datas diferentes, suporta arquivos JSON divididos em partes e alerta sobre lacunas detectaveis. A documentacao relata teste com arquivos sinteticos muito grandes; esse resultado pertence ao autor e nao e uma medicao deste projeto. O README declara licenca MIT.

### vahidtakro/Instagram-Unfollowers-Checker
https://github.com/vahidtakro/Instagram-Unfollowers-Checker

O README descreve um script Node.js pequeno que recebe followers_N.json e following.json e produz JSON/HTML. Serve como referencia simples de fluxo de importacao. O README indica MIT; verificar o arquivo de licenca antes de reutilizar codigo.

## Bibliotecas e estrategia

A versao inicial evita dependencias npm de runtime. O Node.js fornece:
- node:readline/promises para entrada de terminal.
- node:fs/promises para leitura local.
- node:sqlite para persistencia SQLite.
- node:test para testes.

A estrategia reduz instalacao e dependencias nativas, importante em dispositivos Android. Bibliotecas como Chalk, Ora e Inquirer podem ser avaliadas futuramente, mas nao sao obrigatorias para uma interface numerada amigavel ao teclado Android.

## Decisoes por precisao

1. Comparar nomes normalizados em lowercase.
2. Remover duplicatas antes de contar.
3. Importar todas as partes numeradas followers_N.json.
4. Detectar lacunas internas na sequencia de partes.
5. Se houver lacuna, nao concluir que ausencia significa falta de reciprocidade.
6. Nao assumir que ausencia de lacunas prova que a exportacao esta completa; parte final omitida nao pode ser detectada apenas pelos nomes.
7. Nao presumir que quantidade de seguidores esta nos arquivos de relacoes.
8. Contagens nao disponiveis ficam nulas e perfis sao protegidos.
9. Historico registra snapshots de seguidores e seguindo, mas uma diferenca de nomes nao identifica a causa.
10. A ferramenta nunca automatiza login nem unfollow.

## Links oficiais e tecnicos
- Meta Accounts Center: https://accountscenter.instagram.com/info_and_permissions/dyi/
- Instagram API / Postman da Meta: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api
- Node.js SQLite: https://nodejs.org/api/sqlite.html
- Node.js Test Runner: https://nodejs.org/api/test.html
