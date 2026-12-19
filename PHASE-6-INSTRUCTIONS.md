# AI Bridge — Fase 6: Chat Unificado

## Novidades
- Nova página Chat Unificado com seleção OpenAI, Anthropic ou Google.
- Modelo editável (os nomes predefinidos são sugestões e podem mudar; confirma os modelos disponíveis na tua conta/API).
- Envio de mensagens pelas APIs oficiais através do processo principal Electron.
- Chaves API desencriptadas apenas no processo principal; não são expostas ao React.
- Opção para incluir o contexto do projeto atualmente selecionado.
- Mensagens e respostas aparecem na conversa durante a sessão atual.
- Limite de 30 000 caracteres por mensagem e timeout de 90 segundos.

## Instalação
1. Fecha a aplicação e faz uma cópia de segurança da pasta e dos dados locais.
2. Extrai este ZIP para uma pasta nova.
3. Abre a pasta no VS Code.
4. Executa `npm.cmd install`.
5. Executa `npm.cmd run typecheck`.
6. Executa `npm.cmd run build`.
7. Executa `npm.cmd run dev`.

## Teste seguro
- Primeiro testa a interface sem credenciais: o chat deve indicar que falta configurar o fornecedor.
- Só utiliza uma API key se a conta e a faturação forem geridas/autorizadas por um responsável legal. As APIs podem cobrar por utilização e são independentes das subscrições ChatGPT/Claude/Gemini.
- Não coloques chaves API no chat, no código, em capturas de ecrã ou nesta conversa.
- Não envies código privado, segredos, palavras-passe ou dados pessoais no contexto.
- As mensagens são enviadas para o fornecedor selecionado. O contexto do projeto só é incluído quando marcas explicitamente a opção.

## Limitações conhecidas desta fase
- O histórico do chat existe apenas na sessão atual; ainda não é guardado em SQLite.
- Não há streaming de tokens, anexos, seleção de modelos por descoberta automática, nem comparação de respostas. Estas são evoluções futuras.
- Os IDs predefinidos de modelos são sugestões editáveis; disponibilidade e nomes podem variar por conta e fornecedor.
- Erros devolvidos pelos fornecedores são mostrados na interface; não são feitas tentativas automáticas de repetir pedidos.
