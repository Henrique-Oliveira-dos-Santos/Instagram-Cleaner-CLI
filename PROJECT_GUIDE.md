# PROJECT GUIDE

## Objetivo
Aplicacao CLI local para Termux que compara exportacoes JSON oficiais do Instagram. A fonte de verdade para reciprocidade e a exportacao fornecida pelo titular da conta, nao endpoints privados.

## Requisitos
- Node.js >= 24.15.0.
- SQLite pelo modulo nativo node:sqlite. Consultar https://nodejs.org/api/sqlite.html; a estabilidade do modulo varia por versao do runtime e deve ser confirmada no dispositivo.
- JavaScript ES Modules.
- Sem dependencias npm de runtime: reduzir instalacao, superficie de ataque e problemas de compilacao nativa no Termux.

## Comandos
- npm start: abre o menu.
- npm test: executa testes automatizados pelo Node Test Runner.
- npm run check: verifica sintaxe dos modulos principais.

## Estrutura
- src/instagram: leitura/validacao da exportacao oficial.
- src/analyzer: comparacao de listas e metricas.
- src/classifier: regras deterministicas de decisao.
- src/database: conexao SQLite, migrations e persistencia.
- src/cli: interface textual compativel com teclado Android.
- src/reports: exportacao CSV.
- src/utils: normalizacao e funcoes auxiliares.
- migrations: schema SQL versionado.
- tests: testes Node Test Runner.
- docs: pesquisa, seguranca e decisao de dados complementares.

## Formato da exportacao
A exportacao precisa conter um ou mais arquivos followers_N.json (ou followers.json) e exatamente um following.json. O importador procura esses arquivos recursivamente dentro da pasta indicada. Se houver varios following.json, selecione a pasta de uma unica exportacao/perfil.

O parser suporta arrays com string_list_data[].value e/ou string_list_data[].href e usa title/username como fallback. O arquivo following normalmente e um objeto com relationships_following.

Partes de followers com lacunas numeradas sao detectadas. Uma lacuna faz com que um perfil ausente seja considerado de reciprocidade inconclusiva, portanto protegido. Um perfil presente em uma parte recebida continua identificado como seguidor.
A ausencia de lacunas nao comprova que o arquivo final nao foi omitido; verifique se selecionou todos os arquivos da exportacao.

## Regras
1. Perfil que segue de volta: manter.
2. Nao segue de volta e followers_count > threshold: manter protegido pelo limite.
3. Nao segue de volta e followers_count <= threshold: candidato a revisao.
4. Contagem desconhecida/nula ou reciprocidade inconclusiva: proteger.
5. Protecao manual: manter protegido.
6. Limite padrao: 10.000; exatamente 10.000 e candidato quando a nao-reciprocidade esta confirmada.

## Contagem de seguidores
A exportacao de relacoes nao fornece necessariamente a contagem de seguidores por perfil. O Cleaner nao consulta automaticamente perfis. O usuario pode complementar as contagens pela opcao 6 ou por profile_counts.json. Ver docs/PROFILE_COUNTS.md. Guardar a origem e data; numeros manuais podem estar desatualizados.

## Persistencia
- Diretorio padrao: ~/.instagram-cleaner/
- Alternativa: IG_CLEANER_DATA_DIR.
- Banco: instagram-cleaner.sqlite.
- SQLite tem migrations; exportacoes e relatorios sao dados privados e nunca devem ser versionados.
- Diretorio privado; chmod restrito do banco quando suportado.

## Seguranca
- Nao solicitar senha ou codigo 2FA.
- Nao salvar cookies/tokens de sessao.
- Nao realizar login automatizado, scraping, acesso a endpoints privados nem unfollow.
- Nao contornar CAPTCHA, rate limits, bloqueios ou protecoes da plataforma.
- Nao commitar exportacoes, banco, CSVs ou dados pessoais.
- Revisao humana e responsavel por qualquer acao no Instagram.

## Desenvolvimento e validacao
1. Criar/ajustar testes junto das regras de negocio.
2. Manter modulos pequenos e responsabilidades separadas.
3. Atualizar README, CHANGELOG e PROJECT_MEMORY em mudancas relevantes.
4. Executar npm test e npm run check em Node compativel.
5. Confirmar CI verde no commit atual antes de declarar validacao.
6. Testar tambem no Termux real; CI Ubuntu nao comprova compatibilidade Android.

## Proximas tarefas
- Validar parser com exportacao real anonimizada.
- Validar node:sqlite no Termux.
- Testar listas grandes e consumo de memoria.
- Revisar fluxo de historico e protecao entre varias contas.
- Melhorar paginação e controles de CLI antes da 1.0.0.
