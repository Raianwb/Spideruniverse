# Integração do código-fonte Spider-Man no Spideruniverse

Base: Spideruniverse V4.1 (commit de referência `0232515`).
Fonte recebida: `SpiderMan-maincorreto.zip`.

## Integrado nesta atualização

- Corrigida a ordem de atualização das matrizes mundiais antes de ler os sockets dos pulsos.
- Importados três modelos rigados do pacote recebido: Miles Morales Spider-Verse, Classic Spider-Man e Spider-Woman ATSV.
- Ampliado o mapeamento de juntas para os nomes de dedos e dedos dos pés usados pelo rig de Spider-Woman.
- O empacotador agora aceita personagens com múltiplas malhas e múltiplas texturas, desde que mantenham um único esqueleto e não tragam animações embutidas.
- Os três personagens são empacotados localmente e ficam disponíveis no seletor offline.
- O workflow Android copia os novos modelos, executa os testes, empacota os personagens e compila o APK.

## Limites confirmados do arquivo recebido

O arquivo `SpiderMan-maincorreto.zip` não contém um modelo 3D de Spider-Punk nem um modelo 3D de Spider-Gwen. Ele contém uma imagem de prévia chamada `spider-punk.jpg` e um modelo chamado `spider-woman-atsv.glb`. Spider-Woman não é Spider-Gwen; por isso o seletor a identifica corretamente como Spider-Woman. Não foram fabricados modelos nem rótulos falsos.

O jogo de origem possui um motor de travessia mais amplo, incluindo corridas, missões, chefes e várias cidades. A arquitetura de física dele não foi simplesmente copiada por cima do motor atual: os dois projetos têm autoridades de movimento, rigs e pipelines de assets diferentes. A atualização preserva o motor e a estética Spideruniverse, corrigindo o defeito de sincronização e integrando personagens compatíveis. Recursos adicionais do motor de origem exigem portabilidade e validação própria antes de serem ativados no jogo.

## Licenças e redistribuição

O ZIP recebido não inclui um arquivo `LICENSE` geral nem termos individuais para cada modelo 3D. Os modelos são tratados como conteúdo fornecido pelo usuário. Antes de redistribuir publicamente APKs que contenham esses modelos, confirme as licenças e atribuições dos respectivos autores. O código e os recursos originais do Spideruniverse permanecem preservados.
