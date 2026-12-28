# Changelog

Alteracoes relevantes deste projeto serao registradas aqui.

## [0.1.0] - 2026-12-28

### Added
- Estrutura modular inicial em JavaScript ES Modules.
- CLI numerada e compatibilidade de navegacao por teclado simples.
- Importacao recursiva de exportacoes JSON oficiais, incluindo partes de seguidores.
- Comparacao e normalizacao de usernames com deduplicacao.
- Classificacao por limite configuravel de 10.000 seguidores.
- Protecao de perfis mutuos, dados ausentes, exportacoes incompletas e protecao manual.
- Complementacao manual de contagens e persistencia do dado no SQLite.
- Banco SQLite com migration inicial, historico e snapshots.
- Comparacao entre exportacoes e exportacao CSV.
- Testes automatizados iniciais e GitHub Actions para Node.js 24/26.
- Documentacao de pesquisa, seguranca, formato de contagens e estrutura tecnica.

### Fixed
- Contagem nula nao e convertida em zero.
- Reciprocidade inconclusiva e separada de nao-reciprocidade confirmada.
- Lacunas na numeracao followers_N, incluindo parte inicial ausente, acionam protecao.
- Contagens manuais salvas sao reaproveitadas nas analises seguintes.
- Banco local recebe permissao restrita quando suportada.

### Limitations
- Versao de desenvolvimento, nao release estavel.
- Contagem de seguidores nao costuma vir na exportacao de relacoes e precisa ser complementada manualmente.
- Sem login automatizado, scraping ou unfollow.
- Termux e CI para o HEAD atual ainda precisam de validacao.
