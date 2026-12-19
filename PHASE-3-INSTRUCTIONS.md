# AI Bridge — Fase 3: Memória e transferência de contexto

## Novidade desta fase
- Botão **Preparar contexto para outra IA** no detalhe de cada projeto.
- Escolha do destino: ChatGPT, Claude, Gemini ou Outra IA.
- Geração de um contexto Markdown com identificação do projeto, tecnologias, notas atuais, estrutura conhecida e dados da análise.
- Ações para copiar o contexto ou descarregar um ficheiro `.md`.
- Avisos explícitos sobre informação que não está disponível: o AI Bridge não lê o conteúdo dos ficheiros nem conversas privadas das plataformas de IA.
- O contexto é preparado localmente. Nada é enviado automaticamente para fornecedores externos.
- As notas ainda não guardadas no editor de memória são incluídas no contexto preparado.

## Instalação
1. Faz uma cópia de segurança da pasta atual do AI Bridge.
2. Extrai este ZIP para uma pasta nova.
3. Abre essa pasta no VS Code.
4. Executa `npm.cmd install`.
5. Executa `npm.cmd run typecheck`.
6. Executa `npm.cmd run build`.
7. Executa `npm.cmd run dev`.

## Teste da funcionalidade
1. Abre um projeto existente.
2. Escreve uma nota na memória (podes testar sem a guardar; o rascunho atual também é incluído).
3. Clica em **Preparar contexto para outra IA**.
4. Escolhe ChatGPT, Claude ou Gemini.
5. Confirma que o texto inclui o nome, descrição, tecnologias, memória e estrutura do projeto.
6. Testa **Copiar contexto** e cola-o num editor de texto local para confirmar.
7. Testa **Descarregar .md**.
8. Confirma que nenhuma informação foi enviada automaticamente para a Internet.

## Limitações conhecidas
- Isto prepara um pacote de contexto para transferência manual; ainda não liga diretamente às APIs de Claude, ChatGPT ou Gemini.
- A estrutura de ficheiros contém apenas nomes e caminhos da análise existente, não o conteúdo dos ficheiros.
- A memória é texto livre; a classificação automática em decisões, progresso, problemas e tarefas será desenvolvida numa etapa posterior.
