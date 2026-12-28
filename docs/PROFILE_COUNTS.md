# Complemento manual de contagem de seguidores

A exportacao oficial de relacoes nao fornece necessariamente a contagem de seguidores de cada perfil. O Cleaner nao consulta perfis automaticamente e nao tenta obter esses numeros por scraping.

Existem duas formas de complementar a informacao:

## Pela CLI
No menu, escolha **[6] Atualizar contagem de seguidores manualmente**, informe o usuario, a contagem que voce acabou de verificar e a origem/data. O valor fica no SQLite local e sera reaproveitado nas proximas analises.

## Por arquivo
Coloque um arquivo chamado profile_counts.json dentro da pasta escolhida para importar. O formato aceito e um objeto em que cada chave e um username e o valor e a contagem:

    {
      "creator_a": 12500,
      "artist_b": 10000,
      "friend_c": 850
    }

Tambem e aceito um array de objetos:

    [
      {
        "username": "creator_a",
        "followersCount": 12500,
        "source": "verificacao manual",
        "checkedAt": "2026-12-28T12:00:00-03:00"
      }
    ]

Informe apenas numeros inteiros nao negativos. Prefira contagens verificadas recentemente. A aplicacao registra origem e data quando disponiveis, mas nao consegue garantir que uma informacao manual esteja correta ou atualizada.

O valor e comparado ao limite configurado:
- acima do limite: protegido;
- igual ou abaixo do limite: candidato, desde que a nao-reciprocidade esteja confirmada;
- ausente: protegido.
