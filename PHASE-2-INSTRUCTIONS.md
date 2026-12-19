# AI Bridge — Fase 2 (SQLite)

## O que mudou
- Os projetos passam a ser guardados numa base de dados SQLite local (`ai-bridge.sqlite`).
- A base de dados fica na pasta de dados da aplicação Electron (`app.getPath('userData')`), não dentro da pasta do código.
- Na primeira abertura, os projetos existentes em `localStorage` são importados para SQLite se a base de dados ainda estiver vazia.
- Os dados antigos em `localStorage` não são apagados durante a migração.
- A interface mantém as funcionalidades existentes de criação, eliminação, análise da pasta, memória e exportação Markdown.

## Instalação / atualização
Na pasta do projeto, executar:

```powershell
npm.cmd install
```

Este comando instala `sql.js` e atualiza `package-lock.json`. Nesta versão, usar `npm.cmd install` (e não `npm.cmd ci`) na primeira instalação/atualização, porque o ficheiro de lock incluído ainda precisa de ser sincronizado com a nova dependência.

Depois executar:

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

## Verificação da migração
1. Antes de começar, manter uma cópia da pasta antiga do AI Bridge.
2. Abrir a nova versão e confirmar que os projetos antigos aparecem.
3. Abrir alguns projetos e verificar descrição, tecnologias, pasta, análise e memória.
4. Criar um projeto de teste e guardar uma nota na memória.
5. Fechar completamente a aplicação e voltar a abrir.
6. Confirmar que o projeto de teste e a nota continuam presentes.

## Localização dos dados
A base de dados é criada na pasta de dados de utilizador gerida pelo Electron. O caminho exato depende do Windows/perfil. O ficheiro chama-se `ai-bridge.sqlite`.

Não apagar a base de dados durante os testes. A versão antiga dos dados em `localStorage` também é mantida como salvaguarda inicial.
