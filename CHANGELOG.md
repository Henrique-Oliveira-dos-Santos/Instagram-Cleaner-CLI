# Changelog

Alteracoes relevantes deste projeto serao registradas aqui.

## [0.1.0] - 2026-12-28

### Added
- Estrutura inicial da CLI em JavaScript ES Modules.
- Importacao local dos JSONs oficiais de seguidores e seguindo.
- Comparacao de reciprocidade e classificacao pelo limite de seguidores.
- Protecao quando a exportacao tem lacunas detectaveis ou dados incompletos.
- Persistencia local SQLite, historico e exportacao CSV.
- Testes com Node.js Test Runner e workflow de CI.

### Notas
- Esta versao e uma base inicial em desenvolvimento, nao a versao estavel 1.0.0.
- A quantidade de seguidores nao e obtida por scraping; dados ausentes ficam protegidos.
- Nenhuma automacao de login ou unfollow e implementada.
