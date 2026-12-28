# Spideruniverse — jogo Android offline

Este diretório contém o código-fonte do jogo 3D. O perfil `android` do Vite gera todos os recursos web localmente para serem incluídos em `app/src/main/assets/game`. O aplicativo Android não recebe permissão de Internet e serve os recursos a partir do próprio APK.

## Requisitos para compilar o conteúdo do jogo

- Node.js 24 ou superior e npm;
- FFmpeg com codificação MP3 (libmp3lame);
- modelo principal `models/SpideruniversePlayer.glb`, incluído neste projeto.

O modelo Miles Morales substitui o antigo arquivo de personagem-base. O pipeline combina as seis malhas skinned, remapeia o rig Mixamo e mantém a textura PNG incorporada no GLB. A atribuição e a licença CC BY 4.0 estão em `models/ATTRIBUTION.md`.

Depois de instalar as dependências (`npm ci`), o workflow copia o modelo para `out/scans/SpideruniversePlayer.glb`, executa `npm run pack`, `npm run sound` e `npm run build -- --mode android`. O resultado fica em `out/android`.

O modo multiplayer, salas e consultas de presença foram removidos/desativados. Placar remoto e publicação de cursos também não são usados; o modo individual e registros locais permanecem.
