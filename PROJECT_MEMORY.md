# PROJECT MEMORY

## Estado atual
- 0.1.0: primeira implementacao base em desenvolvimento.
- Repositorio publico: Henrique-Oliveira-dos-Santos/Instagram-Cleaner-CLI.
- Branch principal: main.
- Prioridade: precisao da comparacao e protecao contra falsos positivos.

## Decisoes arquiteturais
- Fonte primaria: exportacao oficial JSON solicitada pelo proprietario da conta.
- Processamento local; sem credenciais, cookies ou tokens do Instagram.
- Sem Playwright, endpoints privados, scraping ou automacao de unfollow.
- Node.js ES Modules e APIs nativas para reduzir dependencias no Termux.
- SQLite via node:sqlite (Release Candidate nas versoes atuais); requer Node >=24.15.
- Node Test Runner para testes.
- Perfil sem contagem conhecida e protegido por padrao.
- Se houver lacuna detectavel entre partes followers_N, ausencia no arquivo nao prova falta de reciprocidade; proteger.
- Limite padrao de classificacao: 10.000 seguidores; exatamente 10.000 e candidato quando a nao-reciprocidade e confirmada.

## Fontes e pesquisa
- MajorUnfazed/instagram-unfollowers-checker: analisado o README; ferramenta local de navegador que consome exportacao oficial, trata multiplos segmentos e tem comparacao de exportacoes. Referencia: https://github.com/MajorUnfazed/instagram-unfollowers-checker
- vahidtakro/Instagram-Unfollowers-Checker: analisado o README; script Node.js simples para exportacao JSON. Referencia: https://github.com/vahidtakro/Instagram-Unfollowers-Checker
- Node.js node:sqlite: https://nodejs.org/api/sqlite.html
- Meta Accounts Center: https://accountscenter.instagram.com/info_and_permissions/dyi/
- Esta pesquisa foi documental; nenhum codigo de terceiros foi copiado.

## Implementado nesta etapa
- Pendente de validacao CI: parser, analise, classificador, persistencia, CLI e testes iniciais.
- README inicial criado em 2026-12-28.
- Nenhum dado de usuario ou exportacao do Instagram foi adicionado ao repositorio.

## Testes
- Ainda nao executados nesta memoria inicial.
- Resultado de CI deve ser registrado somente apos consultar o workflow.

## Problemas e pendencias
- node:sqlite esta em Release Candidate, nao deve ser descrito como estavel.
- Compatibilidade real com Termux ainda precisa de teste no aparelho.
- Quantidade de seguidores nao faz parte necessariamente da exportacao; precisa de dado manual recente ou permanece desconhecida.
- Exportacao com parte final ausente nao pode ser detectada apenas pelos nomes de arquivos; o usuario deve confirmar exportacao completa.

## Proxima tarefa
- Executar npm test e npm run check no CI.
- Validar node:sqlite no Termux.
- Corrigir problemas revelados pelos testes antes de qualquer promocao para 1.0.0.
