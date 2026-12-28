# Seguranca e privacidade

O Instagram Cleaner CLI foi desenhado para funcionar localmente com arquivos exportados pelo proprio titular da conta.

## O que a ferramenta nao faz
- Nao pede senha ou codigo 2FA do Instagram.
- Nao salva cookies ou tokens de sessao.
- Nao usa endpoints privados, engenharia reversa ou Playwright para contornar controles.
- Nao tenta resolver CAPTCHA, limites, bloqueios ou protecoes anti-automacao.
- Nao executa unfollow ou operacoes em massa.

## Dados locais
A exportacao pode conter informacoes pessoais. Mantenha ZIPs, JSONs, banco SQLite e CSVs fora do repositorio e de pastas compartilhadas. O diretorio padrao de dados e ~/.instagram-cleaner.

## Reportar vulnerabilidade
Nao publique exportacoes, credenciais ou informacoes privadas em Issues. Para relatar um problema de seguranca, abra uma comunicacao privada pelo canal de seguranca do GitHub do repositorio.
