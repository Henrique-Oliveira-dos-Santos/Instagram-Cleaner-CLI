# Instagram Cleaner CLI

<div align="center">

**HENRIQUE EDITION · FERRAMENTA LOCAL PARA TERMUX**

Uma CLI em JavaScript para comparar, analisar e acompanhar listas de seguidores e pessoas seguidas a partir dos arquivos JSON exportados pelo próprio Instagram.

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D24.15-43853D?logo=node.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=111)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-16A34A)
![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-orange)

</div>

---

## Sobre

O Instagram Cleaner CLI é um projeto independente de terminal, desenvolvido para funcionar no Node.js e priorizar o uso local dos dados. Ele compara a lista de contas que você segue com a lista de contas que seguem você, aplica regras configuráveis de classificação e mantém um histórico das análises.

**A versão inicial usa a exportação oficial de informações do Instagram.** Não solicita senha, não guarda cookies e não tenta automatizar login, coleta por endpoints privados ou ações de deixar de seguir.

> **Estado do projeto:** implementação inicial em desenvolvimento. Recursos, compatibilidade com Termux e resultados de CI serão marcados como validados somente depois dos respectivos testes.

## O que esta versão pretende oferecer

- Importação dos arquivos JSON oficiais de seguidores e seguindo, inclusive quando a lista de seguidores está dividida em partes.
- Comparação local por nome de usuário normalizado.
- Classificação determinística com limite padrão de 10.000 seguidores.
- Proteção de perfis com dados incompletos e de perfis que seguem a conta de volta.
- Banco SQLite local para análises, configurações e histórico.
- CLI compatível com navegação por teclado simples, sem depender de teclas de seta.
- Relatório CSV local e histórico de análises.

A quantidade de seguidores não costuma estar incluída na exportação das relações. Quando ela não estiver disponível, o programa classifica o perfil como **protegido / informação insuficiente**; nunca inventa nem consulta números por scraping. Você pode complementar os números pela opção 6 do menu ou com um arquivo `profile_counts.json`; consulte [o formato documentado](docs/PROFILE_COUNTS.md) e o [exemplo](examples/profile_counts.example.json).

## Regras de classificação

| Condição | Decisão |
|---|---|
| O perfil segue você de volta | **Manter** |
| Não segue de volta e tem mais de 10.000 seguidores | **Manter / protegido pelo limite** |
| Não segue de volta e tem até 10.000 seguidores | **Candidato à revisão** |
| Reciprocidade ou quantidade indisponível | **Proteger / revisar dados** |
| Perfil protegido manualmente | **Manter** |

O limite é configurável. A aplicação nunca executa unfollow. A decisão final e qualquer ação na plataforma permanecem sob controle do usuário.

## Exportar seus dados do Instagram

1. Abra a [Central de Contas da Meta](https://accountscenter.instagram.com/info_and_permissions/dyi/).
2. Solicite o download das informações da conta correta.
3. Selecione **Seguidores e seguindo**, intervalo **Todo o período** e formato **JSON**.
4. Baixe e extraia o ZIP quando estiver pronto.
5. Localize a pasta que contém `followers_1.json` (e possíveis partes adicionais) e `following.json`.

Mantenha o ZIP e os arquivos exportados privados. Eles podem conter informações pessoais e não devem ser enviados para Issues, Pull Requests ou repositórios públicos.

## Requisitos

- Node.js **24.15.0 ou superior** (usa o módulo nativo `node:sqlite`).
- Termux no Android, Linux, macOS ou Windows com terminal compatível.
- Git para clonar e atualizar o código.

O módulo `node:sqlite` está em nível *Release Candidate* nas versões atuais do Node.js. Consulte a [documentação oficial](https://nodejs.org/api/sqlite.html) e valide o runtime disponível no seu dispositivo antes de usar dados importantes.

## Instalação no Termux

```bash
pkg update
pkg install -y git nodejs
node --version
git clone https://github.com/Henrique-Oliveira-dos-Santos/Instagram-Cleaner-CLI.git
cd Instagram-Cleaner-CLI
npm start
```

Se o pacote `nodejs` do seu repositório Termux for inferior à versão mínima, atualize o Node.js por uma fonte confiável antes de continuar. Não execute comandos de instalação copiados de fontes desconhecidas.

## Executar

```bash
npm start
```

A interface mostra as opções disponíveis. Para sair, escolha `0`. A aplicação cria os dados locais no diretório `~/.instagram-cleaner/` (ou no caminho definido por `IG_CLEANER_DATA_DIR`).

## Testes

```bash
npm test
npm run check
```

Os testes automatizados cobrem parsing, normalização, classificação, comparação, persistência SQLite e exportação. O CI executa a suíte em versões de Node.js suportadas pelo projeto.

## Segurança e privacidade

- Não informe sua senha do Instagram ao programa.
- Não há login automatizado nem armazenamento de sessão do Instagram.
- Os arquivos de exportação são lidos localmente.
- Banco de dados, relatórios e arquivos importados ficam sob responsabilidade do usuário.
- Não faça commit de exportações, bancos locais, relatórios, tokens ou dados pessoais.
- O programa não contorna CAPTCHA, 2FA, limites, bloqueios ou proteções da plataforma.
- A ferramenta não executa operações de unfollow.

## Limitações conhecidas

- A comparação reflete o estado registrado na data da exportação; não é uma consulta em tempo real.
- Exportações incompletas podem gerar resultados incompletos. O importador informa lacunas detectáveis entre partes numeradas.
- A exportação de seguidores/seguindo não fornece necessariamente a quantidade de seguidores de cada perfil.
- Números de seguidores não disponíveis são tratados como desconhecidos e protegidos.
- Alterações de nome de usuário, contas desativadas ou indisponíveis podem dificultar comparações históricas.
- Nenhuma interface oficial documentada oferece acesso irrestrito às listas completas de seguidores de qualquer conta.

## Estrutura

```text
src/
  analyzer/       comparação de listas
  classifier/     regras de decisão
  cli/            menus e apresentação no terminal
  database/       acesso e persistência SQLite
  instagram/      leitura da exportação oficial
  profiles/       dados complementares de perfis
  utils/          normalização e utilitários
migrations/       schema versionado do SQLite
tests/            testes automatizados
docs/             pesquisa e decisões técnicas
.github/workflows/ci.yml
```

## Roadmap

- [x] Repositório e planejamento técnico inicial.
- [x] Base do importador JSON oficial e leitura de partes followers_N.
- [x] Motor inicial de comparação, classificação e proteção.
- [x] SQLite, migration inicial e histórico de análises.
- [x] CLI inicial, configuração do limite e exportação CSV.
- [x] Testes automatizados iniciais e workflow GitHub Actions.
- [ ] Validar o HEAD atual no CI e no Termux real.
- [ ] Testar com exportação real anonimizada e listas grandes.
- [ ] Completar revisão paginada e fluxo de aprovação/rejeição.
- [ ] Documentação final e versão estável 1.0.0.
- [ ] Integração ao portfólio e README do perfil após validação.

## Créditos

Desenvolvido por **Henrique Oliveira dos Santos**.

- GitHub: [Henrique-Oliveira-dos-Santos](https://github.com/Henrique-Oliveira-dos-Santos)
- Portfólio: [henrique-oliveira-dos-santos.github.io/portfolio](https://henrique-oliveira-dos-santos.github.io/portfolio/)

---

<div align="center">

**INSTAGRAM CLEANER · HENRIQUE EDITION**

*Precisão nos dados. Segurança na conta. Controle do usuário.*

</div>
