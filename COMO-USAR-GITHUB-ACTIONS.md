# Como funciona o versionamento e download automático via GitHub Actions

O projeto já está configurado com o workflow **`.github/workflows/release-windows.yml`** — **não precisa configurar nenhuma senha ou Secret**, pois ele usa as permissões nativas do próprio GitHub!

## O que acontece a cada atualização que você envia para o GitHub

1. **Validação automática**: o GitHub Actions verifica o código TypeScript (`npm run lint`) e executa todos os 16 testes unitários do jogo (`npm test`).
2. **Compilação nativa no Windows**: em um servidor Windows da própria Microsoft (`windows-latest`), ele gera automaticamente os dois executáveis já com o seu ícone (`electron/icon.ico`):
   - `Rio-dos-Mortos-v<versão>-Portable.exe` *(roda direto sem instalar)*
   - `Rio-dos-Mortos-v<versão>-Instalador.exe` *(instalador Windows com atalho na Área de Trabalho)*
3. **Publicação automática em Releases**: os dois `.exe` são publicados automaticamente na aba **Releases** do seu repositório no GitHub (com nome de versão tipo `v1.0.0-build.5` para builds de teste em cada push).

## Como mandar o jogo para outras pessoas jogarem

- Se o seu repositório estiver **Público**, basta enviar o link da aba **Releases** (`https://github.com/SEU_USUARIO/SEU_REPO/releases`) — qualquer pessoa consegue baixar o `.exe` direto sem precisar ter conta no GitHub!

## Como lançar uma versão oficial (ex: `v1.0.0`, `v1.1.0`, `v1.2.0`)

Você tem duas formas super simples (inclusive sem usar terminal):

- **Pelo site do GitHub (1 clique)**:
  1. Vá na aba **Actions** do seu repositório → clique em **Build & Release Rio dos Mortos**.
  2. Clique no botão **Run workflow**.
  3. Digite o número da versão (ex: `1.1.0`), deixe *Pre-release* desmarcado e clique em **Run workflow**.
  4. Em poucos minutos a versão oficial `v1.1.0` aparece como **Latest** em **Releases**!

- **Ou criando uma Tag no Git**:
  ```bash
  git tag v1.1.0
  git push origin v1.1.0
  ```

## Importante verificar 1 única vez no GitHub
Caso a etapa final de publicar a Release dê erro de permissão, vá no seu repositório em **Settings → Actions → General → Workflow permissions**, marque **Read and write permissions** e salve.
