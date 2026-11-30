# Como conectar GitHub → GitLab CI (Versionamento + Releases automáticas do .exe)

O projeto já vem pronto com dois arquivos de automação:
- **`.github/workflows/sync-gitlab.yml`**: espelha cada atualização e tag do **GitHub** para o **GitLab** (funciona inclusive na conta **gratuita** do GitLab!).
- **`.gitlab-ci.yml`**: roda os testes, gera os dois executáveis do Windows (`Portable.exe` e `Instalador.exe`), salva no **Package Registry** com a versão correta e publica uma página de **Releases** pronta para enviar aos jogadores.

---

## Passo 1 — Criar o projeto e o token no GitLab

1. Crie um repositório vazio no GitLab (ex: `rio-dos-mortos`).
   - Se quiser que outras pessoas baixem os `.exe` sem precisar fazer login no GitLab, deixe o projeto como **Public** (ou convide os testadores como *Reporter* se preferir privado).
2. No projeto do GitLab, vá em **Settings → Access Tokens** (ou **User Settings → Access Tokens**) e crie um token:
   - **Nome**: `github-sync`
   - **Role**: `Maintainer`
   - **Permissão (Scope)**: marque **`write_repository`**
3. Copie o token gerado (você só verá uma vez).

---

## Passo 2 — Adicionar os 2 Secrets no GitHub

No seu repositório do **GitHub**, abra **Settings → Secrets and variables → Actions → New repository secret** e crie:

| Nome do Secret | Valor |
|---|---|
| `GITLAB_REPO_URL` | `gitlab.com/SEU_USUARIO/rio-dos-mortos.git` *(sem `https://`)* |
| `GITLAB_TOKEN` | Cole o token criado no Passo 1 |

Pronto! A partir de agora, **toda vez que você atualizar o repositório no GitHub**, o código sobe automaticamente para o GitLab e dispara o pipeline do GitLab CI.

---

## Passo 3 — Como publicar uma nova versão para os jogadores baixarem

### Atualizações do dia a dia (builds de teste)
- Sempre que você der `push` na branch `main` no GitHub, o GitLab CI gera uma versão de teste automática (ex: `1.0.0-build.12`) disponível em **Deploy → Package Registry** e nos artefatos do pipeline.

### Lançar uma versão oficial (`v1.0.0`, `v1.1.0`, `v1.2.0`...)
Quando quiser liberar uma versão oficial na aba **Releases** do GitLab com links permanentes:
1. Atualize o campo `"version"` no `package.json` (opcional, mas recomendado, ex: `"1.1.0"`).
2. Crie uma **Tag** no GitHub (ou no terminal):
   ```bash
   git tag v1.1.0
   git push origin v1.1.0
   ```
3. O GitHub sincroniza a tag para o GitLab, o GitLab CI compila e publica automaticamente em **Deploy → Releases**:
   - `Rio-dos-Mortos-v1.1.0-Portable.exe` (roda direto sem instalar)
   - `Rio-dos-Mortos-v1.1.0-Instalador.exe` (instalador Windows com atalho)

Aí é só mandar o link da página **Releases** do GitLab para as pessoas baixarem e jogarem!
