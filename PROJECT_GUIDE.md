# PROJECT GUIDE

## Objetivo
Aplicacao CLI local para Termux que compara exportacoes JSON do proprio Instagram. A fonte de verdade para reciprocidade e a exportacao fornecida pelo usuario, nao endpoints privados.

## Requisitos de runtime
- Node.js >= 24.15.0.
- O projeto usa o modulo nativo node:sqlite. A documentacao Node classifica a API como Release Candidate nas versoes atuais; validar no dispositivo antes de usar.
- Sem dependencias npm de runtime: reduzir instalacao, superficie de ataque e problemas de compilacao nativa no Termux.

## Comandos
- npm start: abre o menu.
- npm test: executa testes automatizados.
- npm run check: verifica sintaxe dos pontos de entrada e modulos principais.

## Estrutura
- src/instagram: leitura/validacao da exportacao oficial.
- src/analyzer: comparacao das listas e calculo de metricas.
- src/classifier: regras deterministicas de decisao.
- src/database: conexao SQLite, migrations e persistencia.
- src/cli: interface textual compativel com teclado Android.
- src/reports: exportacao CSV.
- migrations: schema SQL versionado.
- tests: testes Node Test Runner.
- docs: pesquisa e decisoes tecnicas.

## Formato esperado do Instagram
A exportacao precisa conter um ou mais arquivos followers_N.json (ou followers.json) e um following.json. O importador procura os arquivos recursivamente dentro da pasta indicada. Se houver varios following.json, o usuario deve apontar para a pasta de um unico perfil/exportacao.

O formato esperado segue o padrao JSON com string_list_data[].value e/ou string_list_data[].href; tambem aceita title como fallback de username.

Partes de followers com lacunas numeradas sao detectadas. Uma lacuna faz com que a ausencia de um username nao seja considerada prova de nao-reciprocidade: esses perfis ficam protegidos.

## Regras
1. Perfil que segue de volta: manter.
2. Nao segue de volta e followers_count > threshold: manter protegido.
3. Nao segue de volta e followers_count <= threshold: candidato a revisao.
4. Contagem desconhecida ou lista de seguidores incompleta: proteger.
5. Protecao manual sempre prevalece.

## Contagem de seguidores
A exportacao de relacoes normalmente nao inclui contagem de seguidores por perfil. O sistema aceita complemento manual pela opcao de menu correspondente ou arquivo profile_counts.json. Nunca coleta contagem por scraping. A contagem deve ser recente e a origem informada; o banco guarda origem e data.

## Persistencia
- Diretorio padrao: ~/.instagram-cleaner/
- Sobrescrever o diretorio padrao: IG_CLEANER_DATA_DIR.
- SQLite: instagram-cleaner.sqlite.
- Exportacoes e banco sao dados privados; nunca versionar.

## Seguranca
- Nao solicitar senha, cookie, token ou codigo 2FA.
- Nao realizar login automatizado, scraping, requests para endpoints privados nem unfollow.
- Nao contornar CAPTCHA, rate limits, bloqueios ou controles de plataforma.
- Nao commitar arquivos de exportacao, DB, CSVs ou dados pessoais.
- Usar revisao humana para decidir qualquer acao no Instagram.

## Desenvolvimento
1. Criar testes antes de alterar regras de classificacao.
2. Manter os modulos pequenos e as responsabilidades separadas.
3. Atualizar README, CHANGELOG e PROJECT_MEMORY ao concluir mudancas relevantes.
4. Executar npm test e npm run check.
5. Confirmar CI verde antes de declarar validacao no GitHub.
6. Testar tambem no Termux real; CI Linux nao comprova compatibilidade Android.

## Proximas tarefas
- Validar o parser contra uma exportacao real anonimizando dados pessoais.
- Testar node:sqlite no Termux do usuario.
- Adicionar selecao de pasta/exportacoes historicas e revisao paginada.
- Revisar acessibilidade CLI e tamanho de memoria com exportacoes grandes.
