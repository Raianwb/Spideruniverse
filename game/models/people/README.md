# Modelos de personagens Spider-Verse

O jogo carrega personagens localmente pelo packer `scripts/pack.mjs`. Cada modelo deve ser salvo como `models/people/<id>.glb`.

Os sete IDs esperados pelo seletor:

- `spider-gwen`
- `miles-spiderverse`
- `spider-man-2099`
- `spider-punk`
- `spider-noir`
- `classic-spider`
- `spider-woman-atsv`

Miles Morales, Spider-Man e Spider-Woman já possuem arquivos GLB no repositório. Os outros quatro são obtidos no build pelo script `scripts/fetch-sketchfab-people.mjs`, utilizando o segredo privado `SKETCHFAB_ACCESS_TOKEN`.

O segredo é usado somente pelo GitHub Actions e não é gravado no repositório, não é incluído no APK e não é enviado ao aplicativo. O aplicativo final carrega os modelos do pacote offline, sem chamadas ao Sketchfab durante o jogo.

Os modelos precisam ter uma malha skinned, `JOINTS_0`, `WEIGHTS_0` e um único skin. O teste `source-integration.test.mjs` também verifica todas as juntas canônicas do rig Spideruniverse antes do APK ser montado. Se um modelo não corresponder ao rig, o build falha em vez de criar um cartão selecionável que não funciona.

Os créditos, autores e links de origem estão em `../ATTRIBUTION.md` e no próprio seletor.
