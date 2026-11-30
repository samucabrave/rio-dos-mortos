# Como gerar o executável (.exe) do Rio dos Mortos no Windows

O projeto já está configurado com **Electron** + **Electron Builder** para gerar tanto uma versão **Portátil** (`Rio-dos-Mortos-Portable.exe`) quanto um **Instalador Windows** (`Rio-dos-Mortos-Instalador.exe`).

## 1. Como trocar o ícone (.ico) do jogo

O jogo já vem com um ícone padrão em **`electron/icon.ico`**. Para usar o seu próprio ícone:

1. Prepare um arquivo **`.ico`** (recomendado `256×256` pixels).
2. Substitua o arquivo **`electron/icon.ico`** mantendo exatamente o nome `icon.ico`.
3. Rode o `GERAR-EXE-WINDOWS.bat` novamente — o novo ícone aparecerá no arquivo `.exe`, no instalador, no atalho da Área de Trabalho e na janela/barra de tarefas quando o jogo estiver rodando.

## 2. Passo a passo para gerar o .exe

1. **Baixe o projeto** (ZIP) e extraia a pasta no seu PC Windows.
2. **Tenha o Node.js LTS instalado** ([https://nodejs.org](https://nodejs.org)).
3. **Dê dois cliques em `GERAR-EXE-WINDOWS.bat`**.
4. Escolha uma das opções na tela:
   - **`[1]` Portátil**: gera apenas `Rio-dos-Mortos-Portable.exe`.
   - **`[2]` Instalador Windows**: gera apenas `Rio-dos-Mortos-Instalador.exe`.
   - **`[3]` Os DOIS** (padrão): gera o Portátil e o Instalador juntos na pasta `dist-exe\`.

## 3. Como funciona a instalação (Portátil vs Instalador)

- **Portátil (`Rio-dos-Mortos-Portable.exe`)**: **não precisa instalar**! Ele já é o jogo completo em um único arquivo — basta dar dois cliques para jogar (e pode copiar em qualquer pasta ou pendrive).
- **Instalador (`Rio-dos-Mortos-Instalador.exe`)**: abre o assistente clássico do Windows (*Avançar → Escolher pasta → Instalar*), instala o jogo no computador, cria atalhos na **Área de Trabalho** e no **Menu Iniciar**, e adiciona desinstalador no Painel de Controle.

## Observações úteis
- **Saves, Troféus e Configurações**: seus 3 slots de save, troféus, colecionáveis, idioma e controle ficam salvos automaticamente no seu Windows (`%APPDATA%\Rio dos Mortos`).
- **Controle (Gamepad)**: controles de Xbox, PlayStation e USB/Bluetooth funcionam normalmente no executável.
- **Tela cheia**: aperte `F11` dentro do jogo para alternar tela cheia.
