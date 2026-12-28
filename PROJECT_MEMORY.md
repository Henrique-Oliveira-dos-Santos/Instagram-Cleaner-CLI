# PROJECT MEMORY

## Estado atual
- Versao: 0.1.0 (desenvolvimento; nao e release estavel).
- Repositorio publico: https://github.com/Henrique-Oliveira-dos-Santos/Instagram-Cleaner-CLI
- Branch principal: main.
- Prioridade: precisao dos dados, protecao contra falsos positivos e processamento local.
- README, estrutura modular, parser, classificador, analisador, SQLite, CLI, relatorios e testes iniciais ja estao no repositorio.

## Decisoes arquiteturais
- Fonte primaria da reciprocidade: exportacao oficial JSON solicitada pelo titular da conta.
- Processamento local; sem senha, cookies ou tokens do Instagram.
- Sem login automatizado, Playwright para automacao de conta, scraping, endpoints privados ou unfollow.
- Node.js ES Modules e APIs nativas para reduzir dependencias e problemas de compilacao no Termux.
- SQLite via node:sqlite; o modulo exige runtime recente e a documentacao atual informa estado Release Candidate. Confirmar no Android do usuario.
- Node Test Runner para testes.
- Contagem de seguidores ausente/nula fica desconhecida e protegida.
- Limite inicial: 10.000; exatamente 10.000 e candidato quando a nao-reciprocidade esta confirmada.
- Perfil que segue de volta sempre recebe decisao keep.
- Lacuna detectavel na sequencia de arquivos followers_N torna a reciprocidade dos perfis ausentes inconclusiva; nao classificar esses perfis como candidatos.
- A ausencia de lacuna nao prova que o ultimo segmento da exportacao esteja presente.

## Pesquisa realizada em 28/12/2026
- MajorUnfazed/instagram-unfollowers-checker: README analisado. Ferramenta local de navegador baseada em exportacao oficial; documenta partes followers_N, comparacao historica e alerta de lacunas. Referencia: https://github.com/MajorUnfazed/instagram-unfollowers-checker
- vahidtakro/Instagram-Unfollowers-Checker: README analisado. Script Node.js simples para exportacao JSON e relatorio JSON/HTML. Referencia: https://github.com/vahidtakro/Instagram-Unfollowers-Checker
- Nenhum codigo desses projetos foi copiado.
- Pesquisa e decisoes registradas em docs/RESEARCH.md.

## Funcionalidades implementadas na base 0.1.0
- CLI com menu numerado para teclado Android.
- Importacao recursiva de JSON oficial: followers.json ou followers_N.json e exatamente um following.json.
- Deduplicacao e normalizacao dos usernames.
- Detecta lacunas da sequencia numerada, inclusive a ausencia da primeira parte quando existem partes posteriores.
- Comparacao de reciprocidade.
- Classificacao por limite configuravel, protecao manual e protecao de informacao incompleta.
- Complementacao manual de contagens pela CLI ou profile_counts.json; origem/data podem ser registradas.
- Reaproveitamento das contagens salvas no SQLite em analises seguintes.
- Persistencia SQLite com migration inicial, historico de analises e snapshots de relacoes.
- Comparacao entre duas exportacoes para observar mudancas de listas.
- Exportacao CSV com protecao contra formula injection.
- Diretoria local privada por padrao e permissao restrita no arquivo principal do banco quando suportada pelo sistema.
- Testes unitarios iniciais para normalizacao, parser, regras, comparacao, banco e CSV.

## Validacao realizada
- GitHub Actions executou um workflow CI no Node.js 24 e 26; os dois jobs passaram para o commit inicial de CI faf4180107b40f6c94785b4fc089bc3690f53fa8 (run 52327061448).
- Depois desse workflow foram aplicadas correcoes importantes de precisao (contagem nula, reciprocidade inconclusiva, deteccao de parte inicial ausente, contagem de perfis acima do limite e reutilizacao de contagens manuais). O workflow acima nao valida essas alteracoes mais recentes.
- O ambiente local de execucao usado nesta sessao tinha Node.js v22.16.0, abaixo do engines definido em package.json (>=24.15.0); por isso nao e considerado teste local valido da aplicacao.
- Compatibilidade real com Termux/Android ainda NAO foi confirmada.
- Nenhuma exportacao real do usuario foi fornecida para teste de integracao.

## Problemas e limitacoes conhecidas
- A exportacao de seguidores/seguindo normalmente nao inclui a quantidade de seguidores de cada perfil.
- Numero desconhecido fica protegido; complemento manual nao e prova independente e deve ser recente.
- A deteccao de lacunas nao consegue saber se o ultimo arquivo numerado foi omitido quando a sequencia restante esta contigua.
- Mudancas de username, contas desativadas e exportacoes parciais podem afetar comparacoes historicas; diferencas nao identificam causa.
- A UI e primeira versao funcional de desenvolvimento, ainda precisa de teste de teclado, carga e usabilidade em dispositivo Android.
- Nao ha automacao de unfollow. Revisao e acao final sao manuais.

## Pendencias e proxima tarefa
1. Executar novamente CI sobre o HEAD atual (Node 24/26).
2. Validar node:sqlite e npm start no Termux real.
3. Testar com uma exportacao de exemplo anonimizada e validar estruturas JSON reais.
4. Medir memoria/tempo com listas grandes.
5. Revisar historico multi-conta e controles de dados manuais.
6. Atualizar README/CHANGELOG/MEMORY com resultados reais.
7. Somente apos validacao considerar versao 1.0.0 e integrar ao portfolio e ao README do perfil, preservando os projetos existentes.
