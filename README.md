# Swingverse para Android (APK wrapper)

Este projeto cria um aplicativo Android em tela cheia que abre o jogo oficial em `https://swingverse.app/` usando Android WebView com aceleração de hardware. Ele preserva o jogo original em Three.js, os controles de toque implementados pelo site e os serviços online do Swingverse.

## O que esta versão faz

- Instala como aplicativo Android (não é apenas um atalho do navegador).
- Abre diretamente no jogo oficial, em tela cheia e sem barras do navegador.
- Mantém WebGL habilitado por aceleração de hardware do WebView.
- Mantém cookies e armazenamento web para preferências e progresso local do site.
- Permite abrir links externos (por exemplo, Discord) fora do jogo.
- Mostra uma tela de nova tentativa quando a conexão falha.
- Trata o botão Voltar para navegar no histórico web quando existir.

## Limitações importantes

- **É necessário ter internet.** O código do jogo e os serviços continuam sendo carregados do domínio oficial. Esta entrega não contém uma cópia offline integral do jogo.
- O desempenho WebGL depende da versão do Android System WebView/Chrome e da GPU do aparelho. Não foi possível medir FPS ou estabilidade em um aparelho físico nesta sessão.
- Este é um empacotamento comunitário não oficial. Não é publicado nem endossado pelo autor do Swingverse.
- O projeto cria um APK `debug` instalável para teste. Não é uma versão assinada para publicação na Play Store.

## Como gerar o APK pelo GitHub Actions

1. Crie um repositório novo no GitHub, por exemplo `Swingverse-Android`.
2. Extraia este ZIP e envie **todo o conteúdo** para a raiz do repositório (inclusive a pasta `.github`).
3. Aguarde o workflow **Build Swingverse Android APK** terminar na aba **Actions**. Também é possível iniciá-lo em **Run workflow**.
4. Abra a execução concluída e baixe o artefato **Swingverse-Android-debug-APK**.
5. Extraia `app-debug.apk` e instale no Android. O Android pode pedir autorização para instalar aplicativos desta origem.

O workflow compila com JDK 17, Gradle 8.9 e Android Gradle Plugin 8.7.3.

## Compilar localmente

Com JDK 17 e Android SDK (plataforma 35) instalados:

```bash
gradle --no-daemon :app:assembleDebug
```

O APK de teste ficará em `app/build/outputs/apk/debug/app-debug.apk`.

## Origem e licença

O jogo Swingverse original é de `earthtojake/swingverse` e está publicado sob a licença MIT. Este wrapper não copia nem redistribui os arquivos internos do jogo; ele carrega o domínio oficial. A licença do código original pode ser consultada em:

https://github.com/earthtojake/swingverse/blob/main/LICENSE

Site oficial: https://swingverse.app/
Repositório original: https://github.com/earthtojake/swingverse
